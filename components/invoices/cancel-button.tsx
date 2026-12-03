"use client";

import { useState } from "react";
import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cancelEstimate, cancelInvoice } from "@/app/(crm)/invoices/cancel-actions";

/** "Cancel" for an estimate or invoice, with an optional reason. */
export function CancelButton({
  kind,
  id,
  hasLinkedInvoice = false,
  onDone,
}: {
  kind: "estimate" | "invoice";
  id: string;
  /** Estimate only: it was approved and has an invoice that will be cancelled too. */
  hasLinkedInvoice?: boolean;
  onDone: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    const res = kind === "estimate" ? await cancelEstimate(id, reason) : await cancelInvoice(id, reason);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setOpen(false);
    if (res.note) setNote(res.note);
    await onDone();
  }

  return (
    <>
      <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => setOpen(true)}>
        <Ban className="size-3.5 mr-1.5" />
        Cancel {kind}
      </Button>
      {note && <span className="text-xs text-amber-700">{note}</span>}

      <AlertDialog open={open} onOpenChange={(o) => !o && !busy && setOpen(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this {kind}?</AlertDialogTitle>
            <AlertDialogDescription>
              {kind === "estimate"
                ? hasLinkedInvoice
                  ? "The estimate and the unpaid invoice made from it will be cancelled. The customer won't be able to pay it, and it won't count as money owed."
                  : "The customer won't be able to approve it anymore."
                : "The customer won't be able to pay it, reminders stop, and it won't count as money owed. Nothing is deleted."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={300}
            placeholder="Reason (optional), e.g. went with the smaller package"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep it</AlertDialogCancel>
            <Button variant="destructive" disabled={busy} onClick={() => void run()}>
              {busy ? "Cancelling…" : `Cancel ${kind}`}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
