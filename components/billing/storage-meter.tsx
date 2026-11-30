"use client";

import { useEffect, useState } from "react";
import { HardDrive } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getMyStorageUsage } from "@/app/(crm)/billing/storage-actions";
import { STORAGE_ADDON, formatCents } from "@/lib/pricing";

const GB = 1024 ** 3;
const fmt = (n: number) => (n >= GB ? `${(n / GB).toFixed(n >= 10 * GB ? 0 : 1)} GB` : `${Math.max(0, Math.round(n / 1024 ** 2))} MB`);

/** "12.4 GB of 50 GB used" for photos and videos, with a way to get more. */
export function StorageMeter() {
  const [u, setU] = useState<Awaited<ReturnType<typeof getMyStorageUsage>>>(null);
  useEffect(() => {
    getMyStorageUsage().then(setU).catch(() => setU(null));
  }, []);
  if (!u) return null;
  const pct = Math.min(100, Math.round(u.ratio * 100));
  const tone = pct >= 100 ? "bg-destructive" : pct >= 90 ? "bg-amber-500" : "bg-primary";
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><HardDrive className="size-4 text-muted-foreground" /> Photo &amp; video storage</CardTitle>
        <CardDescription>
          {u.unlimited ? `${fmt(u.usedBytes)} used · your account has unlimited storage` : `${fmt(u.usedBytes)} of ${fmt(u.limitBytes)} used`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {!u.unlimited && (
          <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-full ${tone}`} style={{ width: `${Math.max(pct, 1)}%` }} />
          </div>
        )}
        <p className="text-sm text-muted-foreground">Photos {fmt(u.photosBytes)} · Videos {fmt(u.videosBytes)}</p>
        {!u.unlimited && pct >= 90 && (
          <p className={`text-sm font-medium ${pct >= 100 ? "text-destructive" : "text-amber-700 dark:text-amber-400"}`}>
            {pct >= 100 ? "Storage is full. New photos and videos can't be uploaded." : "You're almost out of storage."}
          </p>
        )}
        {!u.unlimited && (
          <a href={`mailto:redfoxcrm1@gmail.com?subject=${encodeURIComponent("Add storage to my RedFox account")}`}
            className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm font-medium hover:bg-muted">
            Add {STORAGE_ADDON.gb} GB for {formatCents(STORAGE_ADDON.monthlyCents)}/mo
          </a>
        )}
      </CardContent>
    </Card>
  );
}
