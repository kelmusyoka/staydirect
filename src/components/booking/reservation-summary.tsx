"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { property, roomTypes, ratePlans, extras as extrasCatalogue } from "@/data";
import { useCart, roomNightly, nightsBetween } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { money } from "@/lib/money";
import { fmtDate } from "@/lib/format-date";

export function ReservationSummary({
  book,
  hideBook,
}: {
  book?: { href: string; label?: string };
  hideBook?: boolean;
}) {
  const rooms = useCart((s) => s.rooms);
  const extras = useCart((s) => s.extras);
  const currency = useCart((s) => s.currency);
  const residency = useCart((s) => s.residency);
  const checkIn = useCart((s) => s.checkIn);
  const checkOut = useCart((s) => s.checkOut);
  const promo = useCart((s) => s.promo);
  const bd = useCart((s) => s.getBreakdown)();
  const t = useT();
  const nights = nightsBetween(checkIn, checkOut);

  const head = (
    <div className="summary-head">
      <div className="summary-hotel">{property.name}</div>
      <div className="summary-sub">{t("Reservation Summary")}</div>
    </div>
  );

  if (rooms.length === 0) {
    return (
      <div className="card card-pad">
        {head}
        <div className="summary-empty">
          <span className="icon-circle lg">
            <Icon name="bed" />
          </span>
          <div style={{ fontWeight: 700 }}>{t("No room Selected")}</div>
          <div className="meta" style={{ marginTop: 4 }}>
            {t("Add a room to see your summary.")}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card card-pad">
      {head}

      <div className="date-strip">
        <div>
          <div className="ds-label">{t("Check-in")}</div>
          <div className="ds-date">{fmtDate(checkIn)}</div>
        </div>
        <div className="ds-nights">
          <Icon name="moon" />
          <span>
            {nights} {t(nights > 1 ? "Nights" : "Night")}
          </span>
        </div>
        <div>
          <div className="ds-label">{t("Check-out")}</div>
          <div className="ds-date">{fmtDate(checkOut)}</div>
        </div>
      </div>

      {rooms.map((r) => {
        const rt = roomTypes.find((x) => x.id === r.roomTypeId);
        const rp = ratePlans.find((x) => x.id === r.ratePlanId);
        return (
          <div className="sum-line" key={r.uid}>
            <div>
              <div className="sl-main">{t(rt?.name ?? "")} × 1</div>
              <div className="sl-meta">
                {t(rp?.mealPlanLabel ?? "")} · {r.adults} ad{r.children ? ", " + r.children + " ch" : ""}
              </div>
            </div>
            <div>{money(roomNightly(r.ratePlanId, residency) * nights, currency)}</div>
          </div>
        );
      })}

      {extras
        .filter((e) => e.qty > 0)
        .map((e) => {
          const ex = extrasCatalogue.find((x) => x.id === e.extraId);
          if (!ex) return null;
          return (
            <div className="sum-line" key={e.extraId}>
              <div>
                <div className="sl-main">
                  {t(ex.name)} × {e.qty}
                </div>
              </div>
              <div>{money(ex.unitPrice * e.qty, currency)}</div>
            </div>
          );
        })}

      {promo && (
        <div className="sum-line text-success">
          <div className="sl-main">
            <Icon name="tag" /> {promo.code}
          </div>
          <div>− {money(bd.promoDiscount, currency)}</div>
        </div>
      )}

      <div className="sum-divider" />
      <div className="sum-total">
        <span>{t("Total")}</span>
        <span>{money(bd.total, currency)}</span>
      </div>
      <div className="sum-total-note">{t("* Price inclusive of all govt taxes")}</div>

      {!hideBook && book && (
        <Link
          href={book.href}
          className="btn btn-outline btn-block"
          style={{ marginTop: 14 }}
        >
          {t(book.label ?? "Book Now")}
        </Link>
      )}
    </div>
  );
}
