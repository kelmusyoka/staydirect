/* ============================================================================
   Staydirect — availability & date rules (mock)
   Swap this for a real channel-manager / PMS availability feed behind lib/api.ts.
   Dates are ISO (YYYY-MM-DD); ranges are inclusive of both ends, by night.
   ============================================================================ */

export type DateRange = { from: string; to: string };
export type StayRule = { from: string; to: string; minNights: number; label: string };

/** Nights the whole resort is closed (maintenance, private events) — unselectable. */
export const closedRanges: DateRange[] = [
  { from: "2027-03-05", to: "2027-03-08" }, // seasonal maintenance
];

/** Minimum-stay rules by check-in date. When several apply, the longest wins. */
export const stayRules: StayRule[] = [
  {
    from: "2027-12-20",
    to: "2028-01-03",
    minNights: 3,
    label: "Minimum 3 nights over the festive season",
  },
];

/** Per-room sold-out nights. A stay is unavailable if any of its nights fall in a range. */
export const roomUnavailable: Record<string, DateRange[]> = {
  standard: [{ from: "2027-02-13", to: "2027-02-16" }],
  superior: [{ from: "2027-04-10", to: "2027-04-12" }],
};

const inRange = (iso: string, r: DateRange) => iso >= r.from && iso <= r.to;

function addDayISO(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + 1);
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

/** True if the resort is closed that night (so it can't be selected in a calendar). */
export function isClosedNight(iso: string): boolean {
  return closedRanges.some((r) => inRange(iso, r));
}

/** Minimum nights required for a stay that starts on this check-in date. */
export function minNightsFor(checkIn: string): number {
  const ns = stayRules.filter((r) => inRange(checkIn, r)).map((r) => r.minNights);
  return ns.length ? Math.max(...ns) : 1;
}

/** Human label for the applicable minimum-stay rule (only when it's more than 1 night). */
export function minStayLabelFor(checkIn: string): string | null {
  const rule = stayRules.find((r) => inRange(checkIn, r) && r.minNights > 1);
  return rule ? rule.label : null;
}

/** True when every night of the stay is available for this room (and none are closed). */
export function isRoomAvailableForStay(
  roomTypeId: string,
  checkIn: string,
  checkOut: string
): boolean {
  const ranges = roomUnavailable[roomTypeId] ?? [];
  let d = checkIn;
  while (d < checkOut) {
    if (isClosedNight(d)) return false;
    if (ranges.some((r) => inRange(d, r))) return false;
    d = addDayISO(d);
  }
  return true;
}
