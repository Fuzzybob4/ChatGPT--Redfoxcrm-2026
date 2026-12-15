import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { getHubspotAccessToken } from "@/lib/integrations/hubspot";

/**
 * RedFox → HubSpot: customers created in RedFox (by hand, from Square, the
 * booking page, an estimate…) are added to the business's HubSpot as
 * contacts, so marketing emails reach them. Matches an existing HubSpot
 * contact by email (then phone) before creating one, and stores the HubSpot
 * id on the customer so it's never pushed twice.
 *
 * Needs the crm.objects.contacts.write scope on the business's HubSpot
 * connection; without it this does nothing.
 */

const API = "https://api.hubapi.com";
export const HUBSPOT_WRITE_SCOPE = "crm.objects.contacts.write";

type Db = ReturnType<typeof createAdminClient>;

export interface HubspotPushSummary {
  pushed: number;
  linkedExisting: number;
  failed: number;
  skipped?: "no_write_scope" | "not_connected";
}

async function hasWriteScope(db: Db, orgId: string): Promise<boolean | null> {
  const { data } = await db
    .from("org_integrations")
    .select("scopes")
    .eq("org_id", orgId)
    .eq("provider", "hubspot")
    .maybeSingle();
  if (!data) return null;
  return ((data.scopes ?? []) as string[]).includes(HUBSPOT_WRITE_SCOPE);
}

function splitName(c: any): { firstname: string; lastname: string } {
  const first = String(c.first_name ?? "").trim();
  const last = String(c.last_name ?? "").trim();
  if (first || last) return { firstname: first, lastname: last };
  const parts = String(c.full_name ?? "").trim().split(/\s+/);
  return { firstname: parts[0] ?? "", lastname: parts.slice(1).join(" ") };
}

async function hs(token: string, path: string, body: unknown) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as any;
  return { ok: res.ok, status: res.status, json };
}

async function findExisting(token: string, email: string | null, phone: string | null): Promise<string | null> {
  const filters: { propertyName: string; operator: string; value: string }[][] = [];
  if (email) filters.push([{ propertyName: "email", operator: "EQ", value: email }]);
  const digits = String(phone ?? "").replace(/\D/g, "").slice(-10);
  if (digits.length === 10) {
    filters.push([{ propertyName: "phone", operator: "CONTAINS_TOKEN", value: `*${digits}` }]);
    filters.push([{ propertyName: "mobilephone", operator: "CONTAINS_TOKEN", value: `*${digits}` }]);
  }
  if (!filters.length) return null;
  const r = await hs(token, "/crm/v3/objects/contacts/search", {
    filterGroups: filters.map((f) => ({ filters: f })),
    properties: ["email"],
    limit: 1,
  });
  return r.ok && r.json?.results?.[0]?.id ? String(r.json.results[0].id) : null;
}

/** Push RedFox customers that aren't linked to HubSpot yet. Best-effort and time-boxed. */
export async function pushUnlinkedCustomersToHubspot(
  orgId: string,
  opts: { customerIds?: string[]; limit?: number; budgetMs?: number } = {},
): Promise<HubspotPushSummary> {
  const db = createAdminClient();
  const scope = await hasWriteScope(db, orgId);
  if (scope === null) return { pushed: 0, linkedExisting: 0, failed: 0, skipped: "not_connected" };
  if (!scope) return { pushed: 0, linkedExisting: 0, failed: 0, skipped: "no_write_scope" };

  let q = db
    .from("customers")
    .select("id, full_name, first_name, last_name, email, phone, address, city, state, zip_code")
    .eq("org_id", orgId)
    .is("hubspot_contact_id", null)
    .order("created_at", { ascending: false })
    .limit(opts.limit ?? 40);
  if (opts.customerIds?.length) q = q.in("id", opts.customerIds);
  const { data: customers } = await q;
  if (!customers?.length) return { pushed: 0, linkedExisting: 0, failed: 0 };

  const token = await getHubspotAccessToken(orgId);
  const started = Date.now();
  const summary: HubspotPushSummary = { pushed: 0, linkedExisting: 0, failed: 0 };

  for (const c of customers as any[]) {
    if (opts.budgetMs && Date.now() - started > opts.budgetMs) break;
    const email = String(c.email ?? "").trim().toLowerCase() || null;
    const phone = String(c.phone ?? "").trim() || null;
    // A contact with neither can't be matched or emailed: leave it in RedFox only.
    if (!email && !phone) continue;
    try {
      let id = await findExisting(token, email, phone);
      let created = false;
      if (!id) {
        const { firstname, lastname } = splitName(c);
        const properties: Record<string, string> = {};
        if (firstname) properties.firstname = firstname;
        if (lastname) properties.lastname = lastname;
        if (email) properties.email = email;
        if (phone) properties.phone = phone;
        if (c.address) properties.address = String(c.address);
        if (c.city) properties.city = String(c.city);
        if (c.state) properties.state = String(c.state);
        if (c.zip_code) properties.zip = String(c.zip_code);
        const r = await hs(token, "/crm/v3/objects/contacts", { properties });
        if (r.ok && r.json?.id) {
          id = String(r.json.id);
          created = true;
        } else if (r.status === 409) {
          // "Contact already exists. Existing ID: 123"
          const m = String(r.json?.message ?? "").match(/Existing ID:\s*(\d+)/i);
          if (m) id = m[1];
        }
        if (!id) {
          console.error("[hubspot-push] create failed", orgId, c.id, r.status, r.json?.message);
          summary.failed++;
          continue;
        }
      }
      await db.from("customers").update({ hubspot_contact_id: id }).eq("id", c.id).eq("org_id", orgId);
      if (created) summary.pushed++;
      else summary.linkedExisting++;
    } catch (err) {
      console.error("[hubspot-push] failed", orgId, c.id, err);
      summary.failed++;
    }
  }
  return summary;
}
