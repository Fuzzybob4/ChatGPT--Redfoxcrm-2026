"use server";

import { getCurrentOrg } from "@/lib/org";
import { getStorageUsage } from "@/lib/storage-usage";

export async function getMyStorageUsage() {
  const org = await getCurrentOrg();
  if (!org) return null;
  return getStorageUsage(org.orgId);
}
