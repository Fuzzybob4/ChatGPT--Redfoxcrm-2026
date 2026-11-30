import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPlanStorageGb } from "@/lib/pricing";

/**
 * Longest single video, in bytes. Supabase's free plan caps files at 50 MB
 * (about a minute of phone video). Raise this (and the "videos" bucket's
 * file_size_limit) after upgrading Supabase to Pro.
 */
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

const GB = 1024 ** 3;

export interface StorageUsage {
  usedBytes: number;
  limitBytes: number;
  photosBytes: number;
  videosBytes: number;
  /** 0–1+ */
  ratio: number;
  /** Free-for-life and internal accounts aren't capped. */
  unlimited: boolean;
}

async function sumColumn(table: "customer_photos" | "property_photos" | "customer_videos", orgId: string) {
  const db = createAdminClient();
  let total = 0;
  for (let from = 0; ; from += 1000) {
    const { data } = await db.from(table).select("file_size").eq("org_id", orgId).range(from, from + 999);
    for (const r of data ?? []) total += Number((r as any).file_size ?? 0);
    if (!data || data.length < 1000) return total;
  }
}

export async function getStorageUsage(orgId: string): Promise<StorageUsage> {
  const db = createAdminClient();
  const [{ data: org }, a, b, v] = await Promise.all([
    db.from("organizations").select("plan, storage_extra_gb, lifetime_access, is_internal").eq("id", orgId).maybeSingle(),
    sumColumn("customer_photos", orgId),
    sumColumn("property_photos", orgId),
    sumColumn("customer_videos", orgId),
  ]);
  const limitBytes = (getPlanStorageGb(org?.plan) + Number(org?.storage_extra_gb ?? 0)) * GB;
  const usedBytes = a + b + v;
  return {
    usedBytes,
    limitBytes,
    photosBytes: a + b,
    videosBytes: v,
    ratio: limitBytes ? usedBytes / limitBytes : 0,
    unlimited: Boolean(org?.lifetime_access || org?.is_internal),
  };
}

/** Null when there's room; otherwise the message to show. */
export async function storageBlocked(orgId: string, addBytes: number): Promise<string | null> {
  const u = await getStorageUsage(orgId);
  if (u.unlimited) return null;
  if (u.usedBytes + addBytes > u.limitBytes) {
    return `Your account's photo and video storage is full (${formatBytes(u.usedBytes)} of ${formatBytes(u.limitBytes)}). The owner can add more storage in Settings → Billing.`;
  }
  return null;
}

export function formatBytes(n: number): string {
  if (n >= GB) return `${(n / GB).toFixed(n >= 10 * GB ? 0 : 1)} GB`;
  if (n >= 1024 ** 2) return `${Math.round(n / 1024 ** 2)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}
