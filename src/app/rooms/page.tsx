"use client";

import { Icon } from "@/components/icon";
import { roomTypes } from "@/data";
import { useCart } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { BookingShell } from "@/components/booking/booking-shell";
import { ReservationSummary } from "@/components/booking/reservation-summary";
import { OfferCard } from "@/components/booking/offer-card";
import { RoomCard } from "@/components/booking/room-card";

export default function RoomsPage() {
  const residency = useCart((s) => s.residency);
  const setResidency = useCart((s) => s.setResidency);
  const t = useT();

  return (
    <BookingShell cont={{ href: "/extras", label: "Continue" }}>
      <div className="layout">
        <div className="main">
          <div className="residency">
            <div className="residency-toggle">
              <button
                type="button"
                className={`res-btn ${residency === "resident" ? "active" : ""}`}
                onClick={() => setResidency("resident")}
              >
                {t("Resident")}
              </button>
              <button
                type="button"
                className={`res-btn ${residency === "non_resident" ? "active" : ""}`}
                onClick={() => setResidency("non_resident")}
              >
                {t("Non-Resident")}
              </button>
            </div>
            <div className="residency-note">
              <Icon name="info" /> {t("Proof of residency will be required upon check-in.")}
            </div>
          </div>

          {roomTypes.map((rt) => (
            <RoomCard key={rt.id} rt={rt} />
          ))}
        </div>

        <aside className="sidebar">
          <ReservationSummary book={{ href: "/extras", label: "Book Now" }} />
          <OfferCard />
        </aside>
      </div>
    </BookingShell>
  );
}
