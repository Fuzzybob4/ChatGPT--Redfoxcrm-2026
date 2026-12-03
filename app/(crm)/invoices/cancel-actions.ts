"use server";

import { revalidatePath } from "next/cache";
import { getCurrentOrg } from "@/lib/org";
import { createAdminClient } from "@/lib/supabase/admin";
import { OFFICE_ROLES } from "@/lib/field";

type Result = { ok: true; note?: string } | { ok: false; error: string };

async function officeCtx() {
  const org = await getCurrentOrg();
  if (!org) throw new Error("Not signed in.");
  if (!OFFICE_ROLES.includes(String(org.role ?? "").toLowerCase())) {
    throw new Error("Only owners, admins and managers can cancel estimates and invoices.");
  }
  return { org, db: createAdminClient() };
}

function cleanReason(reason: string | null | undefined) {
  return String(reason ?? "").trim().slice(0, 300) || null;
}

/**
 * Cancel an unpaid invoice: it drops off "owed" totals, reminders stop, and the
 * customer can no longer pay it. An invoice with money on it must be refunded
 * first (Refund button), so payment history stays correct.
 */
export async function cancelInvoice(invoiceId: string, reason?: string): Promise<Result> {
  try {
    const { org, db } = await officeCtx();
    const { data: inv } = await db
      .from("invoices")
      .select("id, status, amount_paid, square_invoice_id")
      .eq("id", invoiceId)
      .eq("org_id", org.orgId)
      .maybeSingle();
    if (!inv) return { ok: false, error: "Invoice not found." };
    if (inv.status === "cancelled") return { ok: true };
    if (inv.status === "paid" || Number(inv.amount_paid ?? 0) > 0) {
      return { ok: false, error: "This invoice has a payment on it. Refund the payment first, then cancel." };
    }
    const now = new Date().toISOString();
    const { error } = await db
      .from("invoices")
      .update({ status: "cancelled", balance_due: 0, cancelled_at: now, cancel_reason: cleanReason(reason), updated_at: now })
      .eq("id", inv.id)
      .eq("org_id", org.orgId);
    if (error) return { ok: false, error: "Couldn't cancel the invoice. Please try again." };

    // An approved estimate behind this invoice is cancelled with it.
    await db
      .from("estimates")
      .update({ status: "cancelled", cancelled_at: now, cancel_reason: cleanReason(reason), updated_at: now })
      .eq("org_id", org.orgId)
      .eq("invoice_id", inv.id)
      .neq("status", "cancelled");

    revalidatePath("/invoices");
    revalidatePath("/estimates");
    return {
      ok: true,
      note: inv.square_invoice_id ? "Cancelled in RedFox. Also cancel it in Square so the customer's Square link stops working." : undefined,
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Couldn't cancel the invoice." };
  }
}

/**
 * Cancel an estimate, including an approved one (e.g. the customer chose a
 * different option on site). Its unpaid invoice is cancelled too.
 */
export async function cancelEstimate(estimateId: string, reason?: string): Promise<Result> {
  try {
    const { org, db } = await officeCtx();
    const { data: est } = await db
      .from("estimates")
      .select("id, status, invoice_id")
      .eq("id", estimateId)
      .eq("org_id", org.orgId)
      .maybeSingle();
    if (!est) return { ok: false, error: "Estimate not found." };
    if (est.status === "cancelled") return { ok: true };

    if (est.invoice_id) {
      const { data: inv } = await db
        .from("invoices")
        .select("id, status, amount_paid")
        .eq("id", est.invoice_id)
        .eq("org_id", org.orgId)
        .maybeSingle();
      if (inv && inv.status !== "cancelled") {
        if (inv.status === "paid" || Number(inv.amount_paid ?? 0) > 0) {
          return { ok: false, error: "The invoice from this estimate has a payment on it. Refund it from the invoice first, then cancel." };
        }
        const res = await cancelInvoice(inv.id, reason);
        if (!res.ok) return res;
      }
    }

    const now = new Date().toISOString();
    const { error } = await db
      .from("estimates")
      .update({ status: "cancelled", cancelled_at: now, cancel_reason: cleanReason(reason), updated_at: now })
      .eq("id", est.id)
      .eq("org_id", org.orgId);
    if (error) return { ok: false, error: "Couldn't cancel the estimate. Please try again." };
    revalidatePath("/estimates");
    revalidatePath("/invoices");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Couldn't cancel the estimate." };
  }
}
