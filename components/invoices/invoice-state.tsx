"use client";

import { CalendarCheck } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";

type Inv = { status: string; amountPaid: number };
type JobLite = { scheduledDate: string; status: string };

/** Deposit paid (balance still owed), not cancelled. */
export function isDepositPaid(inv: Inv, total: number) {
  return String(inv.status) !== "Cancelled" && inv.amountPaid > 0 && inv.amountPaid < total - 0.005;
}

/** Next open install for this invoice, if one is booked. */
export function nextJobDate(jobs: JobLite[]) {
  const open = jobs
    .filter((j) => !["Completed", "Cancelled", "completed", "cancelled"].includes(String(j.status)))
    .map((j) => j.scheduledDate)
    .filter(Boolean)
    .sort();
  return open[0] ?? null;
}

const day = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** Status chip that says "Deposit paid" instead of "Sent", plus "Scheduled Dec 4" when booked. */
export function InvoiceStateChips({
  invoice,
  total,
  jobs = [],
  align = "end",
  className = "",
}: {
  invoice: Inv;
  total: number;
  jobs?: JobLite[];
  align?: "start" | "end";
  className?: string;
}) {
  const deposit = isDepositPaid(invoice, total);
  const when = nextJobDate(jobs);
  return (
    <span className={`flex flex-wrap items-center gap-1 ${align === "end" ? "justify-end" : ""} ${className}`}>
      {deposit ? (
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          Deposit paid
        </span>
      ) : (
        <StatusBadge status={invoice.status as any} />
      )}
      {when && String(invoice.status) !== "Cancelled" && (
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300">
          <CalendarCheck className="size-3" /> Scheduled {day(when)}
        </span>
      )}
    </span>
  );
}
