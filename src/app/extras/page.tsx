"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { extras as extrasCatalogue } from "@/data";
import { useCart } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { useHasHydrated } from "@/components/store-hydration";
import { money } from "@/lib/money";
import { toast } from "@/lib/toast";
import { BookingShell } from "@/components/booking/booking-shell";
import { ReservationSummary } from "@/components/booking/reservation-summary";
import { Stepper } from "@/components/booking/stepper";

export default function ExtrasPage() {
  const hydrated = useHasHydrated();
  const router = useRouter();
  const rooms = useCart((s) => s.rooms);
  const extras = useCart((s) => s.extras);
  const currency = useCart((s) => s.currency);
  const setExtraQty = useCart((s) => s.setExtraQty);
  const t = useT();

  useEffect(() => {
    if (hydrated && rooms.length === 0) {
      toast(t("Add a room first"));
      router.replace("/rooms");
    }
  }, [hydrated, rooms.length, router]);

  if (!hydrated || rooms.length === 0) return null;

  const qtyOf = (id: string) => extras.find((e) => e.extraId === id)?.qty ?? 0;

  return (
    <BookingShell cont={{ href: "/checkout", label: "Continue" }}>
      <div className="banner">
        <span className="banner-icon">
          <Icon name="bell" />
        </span>
        <div>
          <h2>{t("ENHANCE YOUR STAY")}</h2>
          <p>
            {t(
              "We're happy to offer a few extra perks to help enhance your stay. These items can be added to your reservation during the booking process."
            )}
          </p>
        </div>
        <button type="button" className="btn" onClick={() => router.push("/checkout")}>
          {t("SKIP THIS STEP")} <Icon name="skip" />
        </button>
      </div>

      <div className="layout">
        <div className="main">
          {extrasCatalogue.map((ex) => {
            const qty = qtyOf(ex.id);
            return (
              <div className="card extra-card" key={ex.id}>
                <Image
                  src={ex.image}
                  alt={t(ex.name)}
                  width={160}
                  height={120}
                  style={{ width: 160, height: 120, objectFit: "cover", borderRadius: 12 }}
                />
                <div className="extra-body">
                  {ex.popular && <span className="pill pill-soft chip">{t("★ POPULAR")}</span>}
                  <h3 style={{ fontSize: 18, margin: "6px 0 4px" }}>{t(ex.name)}</h3>
                  <p className="meta" style={{ fontSize: 13 }}>
                    {t(ex.description)}
                  </p>
                  <div className="meta" style={{ fontWeight: 700, marginTop: 6 }}>
                    {t(ex.sublabel)}
                  </div>
                  <div className="extra-foot">
                    <div>
                      <strong>{money(ex.unitPrice, currency)}</strong>{" "}
                      <span className="price-unit">{t("/ inclusive of all govt taxes")}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <Stepper
                        val={qty}
                        min={0}
                        max={ex.maxQty}
                        onDec={() => setExtraQty(ex.id, qty - 1)}
                        onInc={() => setExtraQty(ex.id, qty + 1)}
                      />
                      <strong style={{ minWidth: 96, textAlign: "right" }}>
                        {money(ex.unitPrice * qty, currency)}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <aside className="sidebar">
          <ReservationSummary book={{ href: "/checkout", label: "Book Now" }} />
        </aside>
      </div>
    </BookingShell>
  );
}
