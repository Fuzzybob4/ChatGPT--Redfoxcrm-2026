"use client";

import { useEffect, useState, useTransition } from "react";
import { Bot, Check, Copy, Loader2, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createAiConnection,
  listAiConnections,
  revokeAiConnection,
  type AiConnection,
} from "@/app/(crm)/settings/ai-connector-actions";

const TOOL_LABELS: Record<string, string> = {
  business_overview: "business overview",
  search_customers: "customer search",
  get_customer: "customer details",
  list_jobs: "schedule",
  get_job: "job details",
  list_invoices: "invoices",
};

function ago(iso: string | null) {
  if (!iso) return "never used";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "used just now";
  if (mins < 60) return `used ${mins} min ago`;
  if (mins < 1440) return `used ${Math.round(mins / 60)} h ago`;
  return `used ${new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

/**
 * Settings → Integrations → "Connect your AI". Owners/admins make a private
 * link to paste into Claude or ChatGPT; that AI can then read this business's
 * customers, schedule and invoices (read-only).
 */
export function AiConnectorSettings() {
  const [list, setList] = useState<AiConnection[] | null>(null);
  const [canManage, setCanManage] = useState(true);
  const [name, setName] = useState("");
  const [newUrl, setNewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const refresh = () =>
    listAiConnections()
      .then((r) => {
        setList(r.connections);
        setCanManage(r.canManage);
      })
      .catch(() => setList([]));

  useEffect(() => {
    refresh();
  }, []);

  function create() {
    setError(null);
    start(async () => {
      const r = await createAiConnection(name || "Claude");
      if ("error" in r) return setError(r.error);
      setNewUrl(r.url);
      setCopied(false);
      setName("");
      await refresh();
    });
  }

  function revoke(id: string) {
    if (!confirm("Turn off this AI connection? The AI using it will lose access right away.")) return;
    start(async () => {
      const r = await revokeAiConnection(id);
      if ("error" in r) return setError(r.error);
      await refresh();
    });
  }

  async function copy() {
    if (!newUrl) return;
    try {
      await navigator.clipboard.writeText(newUrl);
      setCopied(true);
    } catch {
      setError("Couldn't copy. Press and hold the link to copy it.");
    }
  }

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Bot className="size-4 text-primary" />
          Connect your AI
          <Badge variant="secondary" className="text-[10px]">New</Badge>
        </CardTitle>
        <CardDescription className="text-xs">
          Let Claude, ChatGPT, Gemini or another AI assistant read your RedFox customers, schedule and invoices, so you can ask
          things like &ldquo;What&apos;s on tomorrow?&rdquo; or &ldquo;Who still owes a balance?&rdquo;. It can only see your
          business, and it can&apos;t change anything.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        {!canManage ? (
          <p className="text-muted-foreground">Ask an owner or admin to set this up.</p>
        ) : (
          <>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                placeholder="Name it, e.g. Christian's Claude"
                className="sm:max-w-xs"
              />
              <Button onClick={create} disabled={busy} className="gap-1.5">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                Create connection link
              </Button>
            </div>

            {newUrl && (
              <div className="flex flex-col gap-2 rounded-lg border border-primary/40 bg-primary/5 p-3">
                <p className="font-semibold">Your private connection link</p>
                <p className="text-xs text-muted-foreground">
                  Copy it now: it won&apos;t be shown again. Anyone with this link can read your RedFox data, so only paste it
                  into your own AI app.
                </p>
                <div className="flex gap-2">
                  <code className="min-w-0 flex-1 break-all rounded bg-background px-2 py-1.5 text-xs">{newUrl}</code>
                  <Button size="sm" variant="outline" onClick={copy} className="shrink-0 gap-1">
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
                <div className="grid gap-2 text-xs sm:grid-cols-3">
                  <div className="rounded bg-background p-2">
                    <p className="font-semibold">Claude</p>
                    <p className="text-muted-foreground">
                      Settings → Connectors → Add custom connector. Name it RedFox, paste the link, then Add.
                    </p>
                  </div>
                  <div className="rounded bg-background p-2">
                    <p className="font-semibold">ChatGPT (paid plans)</p>
                    <p className="text-muted-foreground">
                      On chatgpt.com, add a custom MCP server (in Apps/Plugins). Paste the link and choose No authentication.
                      On Business plans an admin may need to allow it first.
                    </p>
                  </div>
                  <div className="rounded bg-background p-2">
                    <p className="font-semibold">Gemini</p>
                    <p className="text-muted-foreground">
                      On gemini.google.com (personal Google account), add a custom app and paste the link. It then works in the
                      Gemini phone app too.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {error && <p className="text-xs text-destructive">{error}</p>}

            <div className="flex flex-col divide-y divide-border rounded-lg border border-border">
              {list === null ? (
                <p className="p-3 text-muted-foreground">Loading…</p>
              ) : list.length === 0 ? (
                <p className="p-3 text-muted-foreground">No AI connections yet.</p>
              ) : (
                list.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Link ending …{c.hint} · {ago(c.lastUsedAt)}
                        {c.lastTool ? ` (${TOOL_LABELS[c.lastTool] ?? c.lastTool})` : ""}
                        {c.useCount ? ` · ${c.useCount} lookups` : ""}
                      </p>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => revoke(c.id)} disabled={busy} className="shrink-0 gap-1 text-destructive">
                      <Trash2 className="size-4" /> Turn off
                    </Button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
