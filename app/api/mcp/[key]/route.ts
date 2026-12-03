import { createHash } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { TOOLS, ToolInputError, toolContext } from "@/lib/mcp/tools";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * RedFox AI connector: an MCP server (Streamable HTTP, JSON responses) at
 *   https://www.redfoxcrm.com/api/mcp/<connection key>
 * A business pastes that URL into Claude ("Add custom connector") or ChatGPT
 * (developer-mode connector). The key in the URL is the only credential; it is
 * stored hashed, tied to one org, and can be turned off in Settings.
 */

const SERVER_INFO = { name: "redfox-crm", title: "RedFox CRM", version: "1.0.0" };
const SUPPORTED = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const INSTRUCTIONS =
  "RedFox CRM for a holiday-lighting business. Call business_overview first to learn today's date and time zone. " +
  "Use search_customers to find a customer ID, then get_customer. list_jobs is the schedule; list_invoices with unpaid_only shows who owes money. " +
  "All data is this one business's own. This connector is read-only: to change anything, tell the user to open RedFox.";

type RpcId = string | number | null;
interface RpcRequest {
  jsonrpc?: string;
  id?: RpcId;
  method?: string;
  params?: any;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, accept, mcp-session-id, mcp-protocol-version, authorization",
  "Access-Control-Expose-Headers": "mcp-session-id",
};

function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS, ...extra },
  });
}
const ok = (id: RpcId, result: unknown) => ({ jsonrpc: "2.0", id, result });
const fail = (id: RpcId, code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });

async function connectionFor(key: string) {
  if (!/^rfx_[A-Za-z0-9_-]{30,}$/.test(key)) return null;
  const hash = createHash("sha256").update(key).digest("hex");
  const db = createAdminClient();
  const { data } = await db
    .from("ai_connections")
    .select("id, org_id, revoked_at, use_count")
    .eq("token_hash", hash)
    .maybeSingle();
  if (!data || data.revoked_at) return null;
  return data as { id: string; org_id: string; use_count: number };
}

async function handle(msg: RpcRequest, conn: { id: string; org_id: string; use_count: number }): Promise<unknown | null> {
  const id = msg.id ?? null;
  const isNotification = msg.id === undefined;
  if (msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return isNotification ? null : fail(id, -32600, "Invalid request");
  }
  switch (msg.method) {
    case "initialize": {
      const asked = String(msg.params?.protocolVersion ?? "");
      return ok(id, {
        protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return isNotification ? null : ok(id, {});
    case "tools/list":
      return ok(id, {
        tools: TOOLS.map((t) => ({
          name: t.name,
          title: t.title,
          description: t.description,
          inputSchema: t.inputSchema,
          annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, openWorldHint: false },
        })),
      });
    case "tools/call": {
      const name = String(msg.params?.name ?? "");
      const tool = TOOLS.find((t) => t.name === name);
      if (!tool) return fail(id, -32602, `Unknown tool: ${name}`);
      const args = msg.params?.arguments && typeof msg.params.arguments === "object" ? msg.params.arguments : {};
      try {
        const ctx = await toolContext(conn.org_id);
        const result = await tool.run(ctx, args);
        // Usage stamp; failures here never block the answer.
        await ctx.db
          .from("ai_connections")
          .update({ last_used_at: new Date().toISOString(), last_tool: name, use_count: (conn.use_count ?? 0) + 1 })
          .eq("id", conn.id)
          .then(() => undefined, () => undefined);
        return ok(id, {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
          structuredContent: result as Record<string, unknown>,
          isError: false,
        });
      } catch (e) {
        const message = e instanceof ToolInputError ? e.message : "RedFox couldn't load that right now. Try again in a moment.";
        if (!(e instanceof ToolInputError)) console.error("[mcp] tool failed", name, e);
        return ok(id, { content: [{ type: "text", text: message }], isError: true });
      }
    }
    default:
      if (isNotification) return null; // notifications/initialized, cancelled, …
      return fail(id, -32601, `Method not found: ${msg.method}`);
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const conn = await connectionFor(decodeURIComponent(key ?? ""));
  if (!conn) return json(fail(null, -32001, "This RedFox connection link is invalid or was turned off. Make a new one in RedFox → Settings → Integrations."), 404);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(fail(null, -32700, "Parse error"), 400);
  }
  const batch = Array.isArray(body);
  const msgs = (batch ? body : [body]) as RpcRequest[];
  if (!msgs.length || msgs.length > 20) return json(fail(null, -32600, "Invalid request"), 400);

  const replies = (await Promise.all(msgs.map((m) => handle(m ?? {}, conn)))).filter((r) => r !== null);
  if (!replies.length) return new Response(null, { status: 202, headers: CORS });
  return json(batch ? replies : replies[0]);
}

// No server-initiated stream: GET is not offered (spec-allowed 405).
export async function GET() {
  return new Response("RedFox AI connector: use POST (MCP Streamable HTTP).", { status: 405, headers: { allow: "POST", ...CORS } });
}

export async function DELETE() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
