"use client";

import { use, useState, useTransition } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, Printer, Download } from "lucide-react";
import { MarkAsPaidDialog } from "@/components/invoices/mark-as-paid-dialog";
import { RefundDialog } from "@/components/invoices/refund-dialog";
import { CancelButton } from "@/components/invoices/cancel-button";
import { InvoiceWorkOrders } from "@/components/invoices/invoice-work-orders";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { InvoiceStateChips } from "@/components/invoices/invoice-state";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { getInvoiceTotal } from "@/lib/data";
import { useData } from "@/lib/data-context";
import { useOrgContext } from "@/lib/org-context";
import { sendInvoiceToCustomer } from "../actions";
import { InvoiceSharePanel } from "@/components/invoices/invoice-share-panel";

interface Props {
  params: Promise<{ id: string }>;
}

export default function InvoiceDetailPage({ params }: Props) {
  const { id } = use(params);
  const { loading, invoices, jobs, getCustomerById, refresh, properties } = useData();
  const { businessName } = useOrgContext();
  const invoice = invoices.find((i) => i.id === id);
  const [pending, startTransition] = useTransition();
  const [sendNote, setSendNote] = useState<{ ok: boolean; text: string } | null>(null);

  function handleSend() {
    setSendNote(null);
    startTransition(async () => {
      try {
        const res = await sendInvoiceToCustomer(id);
        setSendNote(
          res.emailedTo
            ? { ok: true, text: `Emailed to ${res.emailedTo}.` }
            : { ok: false, text: `Marked as sent, but not emailed: ${res.emailError}` },
        );
      } catch (err) {
        setSendNote({ ok: false, text: err instanceof Error ? err.message : "Could not send" });
      }
      await refresh();
    });
  }


  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!invoice) notFound();

  const customer = getCustomerById(invoice.customerId);
  const total = getInvoiceTotal(invoice);
  const inv = invoice as typeof invoice & { subtotal?: number | null; taxRate?: number; taxAmount?: number; description?: string | null };
  const itemsSum = invoice.lineItems.reduce((s, li) => s + li.quantity * li.unitPrice, 0);
  const invoiceTax = Number(inv.taxAmount ?? 0) > 0 ? Number(inv.taxAmount) : 0;
  const invoiceTaxRate = Number(inv.taxRate ?? 0) || 0;
  const invoiceSubtotal = Number(inv.subtotal ?? 0) > 0 ? Number(inv.subtotal) : invoiceTax > 0 ? total - invoiceTax : itemsSum || total;

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <PageHeader
        title={invoice.invoiceNumber}
        description={customer?.name}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/invoices" />}
            >
              <ArrowLeft className="size-3.5" data-icon="inline-start" />
              Back
            </Button>
            {invoice.status === "Draft" && (
              <Button size="sm" disabled={pending} onClick={handleSend}>
                <Send className="size-3.5" data-icon="inline-start" />
                {pending ? "Sending..." : "Send Invoice"}
              </Button>
            )}
            {(invoice.status === "Sent" || invoice.status === "Overdue") && (
              <Button size="sm" variant="outline" disabled={pending} onClick={handleSend}>
                <Send className="size-3.5" data-icon="inline-start" />
                {pending ? "Sending..." : "Email again"}
              </Button>
            )}
            {(invoice.status === "Sent" || invoice.status === "Overdue") && (
              <MarkAsPaidDialog
                invoiceId={invoice.id}
                customerId={invoice.customerId}
                total={total}
                onComplete={() => startTransition(async () => { await refresh(); })}
              />
            )}
            {!["Paid", "Cancelled"].includes(String(invoice.status)) && !(invoice.amountPaid > 0) && (
              <CancelButton kind="invoice" id={invoice.id} onDone={() => startTransition(async () => { await refresh(); })} />
            )}
            {invoice.amountPaid > 0 && (
              <RefundDialog invoiceId={invoice.id} onComplete={() => startTransition(async () => { await refresh(); })} />
            )}
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
          {sendNote && (
            <p
              className={`mb-3 rounded-md border px-3 py-2 text-sm ${
                sendNote.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {sendNote.text}
            </p>
          )}
          {!["Paid", "Cancelled"].includes(String(invoice.status)) && (
            <div className="mb-4">
              <InvoiceSharePanel invoiceId={invoice.id} onShared={() => startTransition(async () => { await refresh(); })} />
            </div>
          )}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
                      {(businessName || "RF").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-semibold text-sm">{businessName || "Your business"}</p>
                    </div>
                  </div>
                  <CardTitle className="text-xl font-bold">
                    {invoice.invoiceNumber}
                  </CardTitle>
                  {(() => {
                    const prop = properties.find((p) => p.id === (invoice as { propertyId?: string | null }).propertyId);
                    return prop ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">{prop.propertyName || "Property"}</span> ·{" "}
                        {[prop.address, prop.city, [prop.state, prop.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ")}
                      </p>
                    ) : null;
                  })()}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <InvoiceStateChips invoice={invoice} total={total} jobs={jobs.filter((j) => j.invoiceId === invoice.id)} />
                  {invoice.status !== "Draft" && (Number((invoice as any).viewCount ?? 0) > 0 || !invoice.invoiceNumber.startsWith("SQ-")) && (
                    <span className="text-right text-xs text-muted-foreground">
                      {Number((invoice as any).viewCount ?? 0) > 0
                        ? `Opened ${(invoice as any).viewCount === 1 ? "once" : `${(invoice as any).viewCount}×`} · last ${new Date((invoice as any).lastViewedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                        : "Not opened yet"}
                    </span>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Bill to + dates */}
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                    Bill To
                  </p>
                  <p className="text-sm font-medium">{customer?.name}</p>
                  <p className="text-xs text-muted-foreground">{customer?.email}</p>
                  <p className="text-xs text-muted-foreground">{customer?.phone}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                    Issued
                  </p>
                  <p className="text-sm">
                    {new Date(invoice.issuedDate).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                    Due Date
                  </p>
                  <p className="text-sm">
                    {new Date(invoice.dueDate).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <Separator />

              {inv.description && (
                <p className="whitespace-pre-line text-sm text-muted-foreground">{inv.description}</p>
              )}

              {/* Line items */}
              <div>
                <div className="grid grid-cols-12 text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 px-1">
                  <span className="col-span-6">Description</span>
                  <span className="col-span-2 text-right">Qty</span>
                  <span className="col-span-2 text-right">Unit Price</span>
                  <span className="col-span-2 text-right">Total</span>
                </div>
                <div className="flex flex-col divide-y divide-border border rounded-lg overflow-hidden">
                  {invoice.lineItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 text-sm px-3 py-2.5 bg-card"
                    >
                      <span className="col-span-6 whitespace-pre-line text-foreground">
                        {item.description}
                      </span>
                      <span className="col-span-2 text-right text-muted-foreground">
                        {item.quantity}
                      </span>
                      <span className="col-span-2 text-right text-muted-foreground">
                        ${item.unitPrice.toFixed(2)}
                      </span>
                      <span className="col-span-2 text-right font-medium">
                        ${(item.quantity * item.unitPrice).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-end">
                <div className="w-56">
                  <div className="flex justify-between text-sm py-1.5">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">${(invoiceSubtotal).toFixed(2)}</span>
                  </div>
                  {invoiceTax > 0 && (
                    <div className="flex justify-between text-sm py-1.5">
                      <span className="text-muted-foreground">Tax{invoiceTaxRate ? ` (${invoiceTaxRate}%)` : ""}</span>
                      <span className="font-medium">${invoiceTax.toFixed(2)}</span>
                    </div>
                  )}
                  <Separator className="my-2" />
                  <div className="flex justify-between text-base font-bold py-1">
                    <span>Total</span>
                    <span className={invoice.amountPaid > 0 ? "" : "text-primary"}>${total.toFixed(2)}</span>
                  </div>
                  {invoice.amountPaid > 0 && (
                    <>
                      <div className="flex justify-between text-sm py-1.5 text-emerald-700 dark:text-emerald-400">
                        <span>{invoice.amountPaid >= total - 0.005 ? "Paid" : "Deposit paid"}</span>
                        <span className="font-medium">−${invoice.amountPaid.toFixed(2)}</span>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex justify-between text-base font-bold py-1">
                        <span>Balance due</span>
                        <span className="text-primary">${Math.max(0, total - invoice.amountPaid).toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {invoice.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                      Notes
                    </p>
                    <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                  </div>
                </>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2">
                <Button variant="outline" size="sm">
                  <Printer className="size-3.5" data-icon="inline-start" />
                  Print
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="size-3.5" data-icon="inline-start" />
                  Download PDF
                </Button>
              </div>
            </CardContent>
          </Card>
          <InvoiceWorkOrders
            invoiceId={invoice.id}
            jobs={jobs.filter((j) => j.invoiceId === invoice.id)}
            onChanged={() => startTransition(async () => { await refresh(); })}
          />
        </div>
      </div>
    </div>
  );
}
