import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { loadBusinessRules } from "@/lib/schedule-server";
import { addDays, todayIn } from "@/lib/schedule";
import { appBaseUrl } from "@/lib/email/transactional";

/**
 * Tools a business's own AI assistant (Claude, ChatGPT, …) can call through
 * the RedFox AI connector. Every query is scoped to ONE org_id, which comes
 * from the connection key, never from the AI's arguments.
 *
 * v1 is read-only. Keys are made by owners/admins (office level), so prices
 * and balances are included; crew-level keys can come later.
 */

type Db = ReturnType<typeof createAdminClient>;
export interface ToolCtx {
  db: Db;
  orgId: string;
  timezone: string;
}

type Json = Record<string, unknown>;
export interface ToolDef {
  name: string;
  title: string;
  description: string;
  inputSchema: Json;
  run: (ctx: ToolCtx, args: Json) => Promise<unknown>;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export class ToolInputError extends Error {}

function str(v: unknown, max = 200): string {
  return String(v ?? "").trim().slice(0, max);
}
function num(v: unknown, def: number, min: number, max: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, Math.floor(n)));
}
function uuid(v: unknown, label: string): string {
  const s = str(v, 60);
  if (!UUID_RE.test(s)) throw new ToolInputError(`${label} must be an ID returned by another RedFox tool.`);
  return s;
}
function date(v: unknown, def: string, label: string): string {
  const s = str(v, 20);
  if (!s) return def;
  if (!DATE_RE.test(s)) throw new ToolInputError(`${label} must look like 2026-12-24.`);
  return s;
}
/** Escape PostgREST "or" filter characters in a search term. */
function like(term: string): string {
  return `%${term.replace(/[%_,()*\\]/g, " ").trim()}%`;
}
function customerName(c: any): string {
  return (
    String(c?.full_name ?? "").trim() ||
    [c?.first_name, c?.last_name].filter(Boolean).join(" ").trim() ||
    "Unnamed customer"
  );
}
function address(r: any): string | null {
  return [r?.address, r?.city, r?.state, r?.zip_code].filter(Boolean).join(", ") || null;
}
function money(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}
function invoiceOut(i: any, names?: Map<string, string>) {
  const total = money(i.total_amount);
  const paid = money(i.amount_paid);
  const balance = i.balance_due != null ? money(i.balance_due) : Math.max(0, money(total - paid));
  return {
    invoice_id: i.id,
    invoice_number: i.invoice_number,
    customer_id: i.customer_id,
    ...(names ? { customer_name: names.get(i.customer_id) ?? null } : {}),
    title: i.title ?? null,
    status: i.status,
    payment_state: i.payment_state ?? null,
    total,
    amount_paid: paid,
    balance_due: balance,
    deposit_amount: i.deposit_amount != null ? money(i.deposit_amount) : null,
    due_date: i.due_date ?? null,
    service_date: i.service_date ?? null,
    sent_at: i.sent_at ?? null,
    paid_at: i.paid_at ?? i.paid_date ?? null,
  };
}
function jobOut(j: any, names: Map<string, string>) {
  return {
    job_id: j.id,
    date: j.scheduled_date,
    start_time: j.start_time ?? null,
    end_time: j.end_time ?? null,
    type: j.job_type ?? null,
    title: j.title ?? null,
    status: j.status,
    customer_id: j.customer_id ?? null,
    customer_name: j.customer_id ? names.get(j.customer_id) ?? null : null,
    address: address(j),
    crew: j.crew_name ?? null,
  };
}
async function nameMap(db: Db, orgId: string, ids: (string | null | undefined)[]) {
  const unique = [...new Set(ids.filter(Boolean))] as string[];
  const out = new Map<string, string>();
  for (let i = 0; i < unique.length; i += 300) {
    const { data } = await db
      .from("customers")
      .select("id, full_name, first_name, last_name")
      .eq("org_id", orgId)
      .in("id", unique.slice(i, i + 300));
    for (const c of data ?? []) out.set(c.id, customerName(c));
  }
  return out;
}

const JOB_COLS =
  "id, title, job_type, status, scheduled_date, start_time, end_time, address, city, state, zip_code, customer_id, crew_name";
const INVOICE_COLS =
  "id, invoice_number, customer_id, title, status, payment_state, total_amount, amount_paid, balance_due, deposit_amount, due_date, service_date, sent_at, paid_at, paid_date";

export const TOOLS: ToolDef[] = [
  {
    name: "business_overview",
    title: "Business overview",
    description:
      "Start here. Today's date in the business's time zone, the business name, crews, how many customers there are, jobs today/tomorrow/next 7 days, and open invoice balances.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    async run({ db, orgId, timezone }) {
      const today = todayIn(timezone);
      const [{ data: profile }, { data: org }, { count: customers }, { data: crews }, { data: jobs }, { data: open }] =
        await Promise.all([
          db.from("business_profiles").select("business_name").eq("org_id", orgId).maybeSingle(),
          db.from("organizations").select("name").eq("id", orgId).maybeSingle(),
          db.from("customers").select("id", { count: "exact", head: true }).eq("org_id", orgId),
          db.from("crews").select("name").eq("org_id", orgId).eq("active", true).order("sort_order"),
          db
            .from("scheduled_jobs")
            .select("scheduled_date, status")
            .eq("org_id", orgId)
            .is("archived_at", null)
            .gte("scheduled_date", today)
            .lte("scheduled_date", addDays(today, 6))
            .neq("status", "cancelled")
            .limit(2000),
          db
            .from("invoices")
            .select("total_amount, amount_paid, balance_due, status")
            .eq("org_id", orgId)
            .eq("archived", false)
            .not("status", "in", "(paid,void,cancelled,draft)")
            .limit(5000),
        ]);
      const tomorrow = addDays(today, 1);
      const list = jobs ?? [];
      const balance = (open ?? []).reduce(
        (s: number, i: any) => s + (i.balance_due != null ? money(i.balance_due) : Math.max(0, money(i.total_amount) - money(i.amount_paid))),
        0,
      );
      return {
        business: profile?.business_name || org?.name || null,
        today,
        timezone,
        crews: (crews ?? []).map((c: any) => c.name),
        customers: customers ?? 0,
        jobs: {
          today: list.filter((j: any) => j.scheduled_date === today).length,
          tomorrow: list.filter((j: any) => j.scheduled_date === tomorrow).length,
          next_7_days: list.length,
          next_7_days_completed: list.filter((j: any) => j.status === "completed").length,
        },
        open_invoices: { count: (open ?? []).length, balance_due: money(balance) },
        app_url: appBaseUrl(),
      };
    },
  },
  {
    name: "search_customers",
    title: "Search customers",
    description:
      "Find customers by name, phone, email or street address. Returns up to 25 matches with their IDs; use get_customer for the full record.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Part of a name, phone number, email or address." },
        limit: { type: "integer", minimum: 1, maximum: 25, default: 10 },
      },
      required: ["query"],
      additionalProperties: false,
    },
    async run({ db, orgId }, args) {
      const q = str(args.query, 80);
      if (q.length < 2) throw new ToolInputError("query needs at least 2 characters.");
      const limit = num(args.limit, 10, 1, 25);
      const term = like(q);
      const digits = q.replace(/\D/g, "");
      const ors = [
        `full_name.ilike.${term}`,
        `first_name.ilike.${term}`,
        `last_name.ilike.${term}`,
        `email.ilike.${term}`,
        `address.ilike.${term}`,
        `city.ilike.${term}`,
        `phone.ilike.${term}`,
      ];
      if (digits.length >= 4) ors.push(`phone.ilike.%${digits.slice(-7)}%`);
      // "First Last" also matches first_name + last_name split across columns.
      const parts = q.split(/\s+/).filter(Boolean);
      let { data } = await db
        .from("customers")
        .select("id, full_name, first_name, last_name, phone, email, address, city, state, zip_code, status, tags")
        .eq("org_id", orgId)
        .or(ors.join(","))
        .order("updated_at", { ascending: false })
        .limit(limit);
      if (!data?.length && parts.length >= 2) {
        ({ data } = await db
          .from("customers")
          .select("id, full_name, first_name, last_name, phone, email, address, city, state, zip_code, status, tags")
          .eq("org_id", orgId)
          .ilike("first_name", like(parts[0]))
          .ilike("last_name", like(parts[parts.length - 1]))
          .limit(limit));
      }
      return {
        count: (data ?? []).length,
        customers: (data ?? []).map((c: any) => ({
          customer_id: c.id,
          name: customerName(c),
          phone: c.phone ?? null,
          email: c.email ?? null,
          address: address(c),
          status: c.status ?? null,
          tags: c.tags ?? [],
        })),
      };
    },
  },
  {
    name: "get_customer",
    title: "Get customer",
    description:
      "Everything about one customer: contact info, notes, this season's install items, their jobs (past and upcoming) and their invoices with balances.",
    inputSchema: {
      type: "object",
      properties: { customer_id: { type: "string", description: "From search_customers or list_jobs." } },
      required: ["customer_id"],
      additionalProperties: false,
    },
    async run({ db, orgId }, args) {
      const id = uuid(args.customer_id, "customer_id");
      const { data: c } = await db
        .from("customers")
        .select(
          "id, full_name, first_name, last_name, phone, email, address, city, state, zip_code, notes, status, tags, created_at, install_items, install_items_season, do_not_contact, marketing_opt_in",
        )
        .eq("org_id", orgId)
        .eq("id", id)
        .maybeSingle();
      if (!c) throw new ToolInputError("No customer with that ID in this business.");
      const [{ data: jobs }, { data: invoices }] = await Promise.all([
        db
          .from("scheduled_jobs")
          .select(JOB_COLS)
          .eq("org_id", orgId)
          .eq("customer_id", id)
          .is("archived_at", null)
          .order("scheduled_date", { ascending: false })
          .limit(25),
        db
          .from("invoices")
          .select(INVOICE_COLS)
          .eq("org_id", orgId)
          .eq("customer_id", id)
          .eq("archived", false)
          .order("created_at", { ascending: false })
          .limit(25),
      ]);
      const names = new Map([[c.id, customerName(c)]]);
      return {
        customer_id: c.id,
        name: customerName(c),
        phone: c.phone ?? null,
        email: c.email ?? null,
        address: address(c),
        status: c.status ?? null,
        tags: c.tags ?? [],
        notes: c.notes ?? null,
        do_not_contact: Boolean(c.do_not_contact),
        customer_since: c.created_at,
        install_items: Array.isArray(c.install_items)
          ? (c.install_items as any[]).map((i) => ({ description: i?.description ?? "", quantity: i?.quantity ?? null }))
          : [],
        jobs: (jobs ?? []).map((j: any) => jobOut(j, names)),
        invoices: (invoices ?? []).map((i: any) => invoiceOut(i)),
        open_in_redfox: `${appBaseUrl()}/customers/${c.id}`,
      };
    },
  },
  {
    name: "list_jobs",
    title: "List jobs / schedule",
    description:
      "The schedule: jobs between two dates (inclusive), oldest first. Defaults to today through the next 7 days. Filter by status (scheduled, en_route, in_progress, completed, cancelled) or crew name.",
    inputSchema: {
      type: "object",
      properties: {
        from: { type: "string", description: "Start date, YYYY-MM-DD. Default: today." },
        to: { type: "string", description: "End date, YYYY-MM-DD. Default: from + 7 days. At most 62 days after from." },
        status: { type: "string", enum: ["scheduled", "en_route", "in_progress", "completed", "cancelled", "open"], description: "'open' = anything not completed or cancelled." },
        crew: { type: "string", description: "Crew name, e.g. 'Crew A'." },
        limit: { type: "integer", minimum: 1, maximum: 300, default: 150 },
      },
      additionalProperties: false,
    },
    async run({ db, orgId, timezone }, args) {
      const today = todayIn(timezone);
      const from = date(args.from, today, "from");
      let to = date(args.to, addDays(from, 7), "to");
      if (to < from) throw new ToolInputError("to must be on or after from.");
      if (to > addDays(from, 62)) to = addDays(from, 62);
      const status = str(args.status, 20);
      const crew = str(args.crew, 60);
      let q = db
        .from("scheduled_jobs")
        .select(JOB_COLS)
        .eq("org_id", orgId)
        .is("archived_at", null)
        .gte("scheduled_date", from)
        .lte("scheduled_date", to)
        .order("scheduled_date")
        .order("start_time", { ascending: true, nullsFirst: false })
        .limit(num(args.limit, 150, 1, 300));
      if (status === "open") q = q.not("status", "in", "(completed,cancelled)");
      else if (status) q = q.eq("status", status);
      else q = q.neq("status", "cancelled");
      if (crew) q = q.ilike("crew_name", like(crew));
      const { data } = await q;
      const names = await nameMap(db, orgId, (data ?? []).map((j: any) => j.customer_id));
      return { from, to, count: (data ?? []).length, jobs: (data ?? []).map((j: any) => jobOut(j, names)) };
    },
  },
  {
    name: "get_job",
    title: "Get job",
    description: "One job / work order in full: customer, address, crew, times, notes, and when it was started and finished.",
    inputSchema: {
      type: "object",
      properties: { job_id: { type: "string", description: "From list_jobs or get_customer." } },
      required: ["job_id"],
      additionalProperties: false,
    },
    async run({ db, orgId }, args) {
      const id = uuid(args.job_id, "job_id");
      const { data: j } = await db
        .from("scheduled_jobs")
        .select(`${JOB_COLS}, notes, description, started_at, completed_at, return_reason`)
        .eq("org_id", orgId)
        .eq("id", id)
        .maybeSingle();
      if (!j) throw new ToolInputError("No job with that ID in this business.");
      const names = await nameMap(db, orgId, [j.customer_id]);
      let phone: string | null = null;
      if (j.customer_id) {
        const { data: c } = await db.from("customers").select("phone").eq("org_id", orgId).eq("id", j.customer_id).maybeSingle();
        phone = c?.phone ?? null;
      }
      return {
        ...jobOut(j, names),
        customer_phone: phone,
        notes: j.notes ?? null,
        description: j.description ?? null,
        return_reason: j.return_reason ?? null,
        started_at: j.started_at ?? null,
        completed_at: j.completed_at ?? null,
        open_in_redfox: `${appBaseUrl()}/field/jobs/${j.id}`,
      };
    },
  },
  {
    name: "list_invoices",
    title: "List invoices",
    description:
      "Invoices, newest first. Use unpaid_only to see who still owes money (balance_due > 0). Filter by status (draft, sent, paid, overdue…) or customer_id.",
    inputSchema: {
      type: "object",
      properties: {
        unpaid_only: { type: "boolean", default: false },
        status: { type: "string" },
        customer_id: { type: "string" },
        limit: { type: "integer", minimum: 1, maximum: 200, default: 50 },
      },
      additionalProperties: false,
    },
    async run({ db, orgId }, args) {
      let q = db
        .from("invoices")
        .select(INVOICE_COLS)
        .eq("org_id", orgId)
        .eq("archived", false)
        .order("created_at", { ascending: false })
        .limit(num(args.limit, 50, 1, 200));
      if (args.customer_id) q = q.eq("customer_id", uuid(args.customer_id, "customer_id"));
      const status = str(args.status, 30);
      if (status) q = q.eq("status", status);
      if (args.unpaid_only === true) q = q.not("status", "in", "(paid,void,cancelled,draft)");
      const { data } = await q;
      const names = await nameMap(db, orgId, (data ?? []).map((i: any) => i.customer_id));
      let out = (data ?? []).map((i: any) => invoiceOut(i, names));
      if (args.unpaid_only === true) out = out.filter((i) => i.balance_due > 0);
      return {
        count: out.length,
        total_balance_due: money(out.reduce((s, i) => s + i.balance_due, 0)),
        invoices: out,
      };
    },
  },
];

export async function toolContext(orgId: string): Promise<ToolCtx> {
  const db = createAdminClient();
  const rules = await loadBusinessRules(db, orgId);
  return { db, orgId, timezone: rules.timezone || "America/Chicago" };
}
