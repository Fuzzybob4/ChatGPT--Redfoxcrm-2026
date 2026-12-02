export function formatClock(time: string | null | undefined): string {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h)) return "";
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m ?? 0).padStart(2, "0")} ${suffix}`;
}

export function formatDay(date: string): string {
  if (!date) return "";
  const [y, mo, d] = date.split("-").map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function localToday(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function jobTypeLabel(jobType: string): string {
  const t = jobType.toLowerCase();
  if (t.includes("remov") || t.includes("takedown")) return "Removal";
  if (t.includes("service") || t.includes("repair")) return "Service";
  return "Install";
}

export const STATUS_LABEL: Record<string, string> = {
  scheduled: "Scheduled",
  en_route: "On the way",
  in_progress: "In progress",
  needs_return: "Needs return visit",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function directionsUrl(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

/** The work order's title, unless it only repeats the job type and customer name. */
export function meaningfulTitle(title: string, customerName: string): string {
  // The "[PAST - PULL TOTE]" style tag shows as a badge instead.
  const t = (title ?? "").replace(/^\s*\[(past[^\]]*|new[^\]]*|customer lights?[^\]]*)\]\s*/i, "").trim();
  const bare = t.replace(/^(install|removal|service|job)\s*[–-]\s*/i, "").trim().toLowerCase();
  if (!t || bare === (customerName ?? "").trim().toLowerCase() || /^(work order|job)$/i.test(t)) return "";
  return t;
}

/** Why a crew stopped a job and has to come back. */
export const RETURN_REASONS = {
  materials: "Ran out of materials",
  equipment: "Need different equipment (ladder, lift…)",
  weather: "Weather",
  customer: "Customer asked us to stop / not home",
  time: "Ran out of time today",
  other: "Other",
} as const;
export type ReturnReason = keyof typeof RETURN_REASONS;


/**
 * The job-type chip: red "Return visit" for trips back, orange "Install" until
 * it's done, then green "Installed". Removal and service keep neutral colors.
 */
export function jobTypeChip(job: { jobType: string; title: string; notes?: string | null; status: string }): { label: string; className: string } {
  const isReturn = /^\s*\[\s*return\b[^\]]*\]/i.test(job.title ?? "") || /\breturn visit\b/i.test(job.notes ?? "");
  const done = job.status === "completed";
  if (isReturn) {
    return done
      ? { label: "Return · fixed", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" }
      : { label: "Return visit", className: "bg-red-600 text-white" };
  }
  const t = jobTypeLabel(job.jobType);
  if (t === "Install") {
    return done
      ? { label: "Installed", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" }
      : { label: "Install", className: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300" };
  }
  return { label: t, className: "bg-muted text-muted-foreground" };
}

/**
 * A return-visit fix that doesn't say *which* items ("Install missed items",
 * "Finish install"). The crew gets the original install list under it so
 * they can find what isn't up yet.
 */
export function isVagueFix(step: string): boolean {
  return /\b(missed|missing|finish(ing)? (the )?install|rest of (the )?(install|items|lights)|remaining|left ?over items)\b/i.test(step);
}
