import { parseISODate } from "@/lib/pricing";

/** "Sat 26 Dec" (optionally with year). */
export const fmtDate = (iso: string, withYear = false) =>
  parseISODate(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });

/** "26 Dec" */
export const fmtDateShort = (iso: string) =>
  parseISODate(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

/** "26 December 2026" */
export const fmtDateLong = (iso: string) =>
  parseISODate(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
