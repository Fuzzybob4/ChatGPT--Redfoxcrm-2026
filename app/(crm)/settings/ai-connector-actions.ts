"use server";

import { createHash, randomBytes } from "crypto";
import { getCurrentOrg } from "@/lib/org";
import { createAdminClient } from "@/lib/supabase/admin";
import { appBaseUrl } from "@/lib/email/transactional";

export interface AiConnection {
  id: string;
  name: string;
  hint: string;
  createdAt: string;
  lastUsedAt: string | null;
  lastTool: string | null;
  useCount: number;
}

async function requireAdmin() {
  const org = await getCurrentOrg();
  if (!org) throw new Error("Not signed in.");
  if (!["owner", "admin"].includes(String(org.role ?? "").toLowerCase())) {
    throw new Error("Only owners and admins can manage AI connections.");
  }
  return org;
}

export async function listAiConnections(): Promise<{ connections: AiConnection[]; canManage: boolean }> {
  const org = await getCurrentOrg();
  if (!org) return { connections: [], canManage: false };
  const canManage = ["owner", "admin"].includes(String(org.role ?? "").toLowerCase());
  if (!canManage) return { connections: [], canManage };
  const { data } = await createAdminClient()
    .from("ai_connections")
    .select("id, name, token_hint, created_at, last_used_at, last_tool, use_count")
    .eq("org_id", org.orgId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });
  return {
    canManage,
    connections: (data ?? []).map((c: any) => ({
      id: c.id,
      name: c.name,
      hint: c.token_hint,
      createdAt: c.created_at,
      lastUsedAt: c.last_used_at,
      lastTool: c.last_tool,
      useCount: c.use_count ?? 0,
    })),
  };
}

/** Makes a new connection link. The full link is returned once and never stored. */
export async function createAiConnection(name: string): Promise<{ url: string } | { error: string }> {
  try {
    const org = await requireAdmin();
    const db = createAdminClient();
    const { count } = await db
      .from("ai_connections")
      .select("id", { count: "exact", head: true })
      .eq("org_id", org.orgId)
      .is("revoked_at", null);
    if ((count ?? 0) >= 10) return { error: "You already have 10 AI connections. Turn one off first." };
    const key = `rfx_${randomBytes(30).toString("base64url")}`;
    const { error } = await db.from("ai_connections").insert({
      org_id: org.orgId,
      name: String(name ?? "").trim().slice(0, 60) || "AI assistant",
      token_hash: createHash("sha256").update(key).digest("hex"),
      token_hint: key.slice(-4),
      created_by: org.userId,
    });
    if (error) return { error: "Couldn't create the connection. Please try again." };
    return { url: `${appBaseUrl()}/api/mcp/${key}` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't create the connection." };
  }
}

export async function revokeAiConnection(id: string): Promise<{ ok: true } | { error: string }> {
  try {
    const org = await requireAdmin();
    await createAdminClient()
      .from("ai_connections")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", id)
      .eq("org_id", org.orgId);
    return { ok: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't turn it off." };
  }
}
