"use server";

import { getCurrentOrg } from "@/lib/org";
import { getCustomerVideos } from "@/lib/field";

export async function listCustomerVideos(customerId: string) {
  const org = await getCurrentOrg();
  if (!org) return [];
  return getCustomerVideos(org.orgId, customerId);
}
