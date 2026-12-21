"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { useCart } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { useUI } from "@/lib/ui-store";
import { useHasHydrated } from "@/components/store-hydration";
import { money } from "@/lib/money";

export interface ContinueCta {
  href?: string;
  onClick?: () => void;
  label?: string;
}

export function MobileBottomBar({ cont }: { cont?: ContinueCta }) {
  const hydrated = useHasHydrated();
  const rooms = useCart((s) => s.rooms);
  const currency = useCart((s) => s.currency);
  const bd = useCart((s) => s.getBreakdown)();
  const openModal = useUI((s) => s.openModal);
  const t = useT();
  const count = rooms.length;

  if (!hydrated || count === 0) {
    return (
      <div className="bottom-bar">
        <button type="button" className="bb-modify" onClick={() => openModal("modify")}>
          <Icon name="edit" /> {t("Modify Your Booking")}
        </button>
      </div>
    );
  }

  const label = t(cont?.label ?? "Continue");
  return (
    <div className="bottom-bar">
      <div className="bb-total">
        <div className="bb-label">
          {t("Total")} ({count} {t(count > 1 ? "rooms" : "room")})
        </div>
        <div className="bb-amt">{money(bd.total, currency)}</div>
      </div>
      {cont?.href ? (
        <Link className="btn" href={cont.href}>
          {label} <Icon name="chevRight" />
        </Link>
      ) : (
        <button type="button" className="btn" onClick={cont?.onClick}>
          {label} <Icon name="chevRight" />
        </button>
      )}
    </div>
  );
}
