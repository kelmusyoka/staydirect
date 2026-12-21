"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { roomTypes, ratePlans } from "@/data";
import type { RoomType } from "@/types";
import { useCart, roomNightly } from "@/lib/store";
import { useUI } from "@/lib/ui-store";
import { money } from "@/lib/money";
import { fmtDate } from "@/lib/format-date";
import { toast } from "@/lib/toast";
import { BookingShell } from "@/components/booking/booking-shell";
import { ReservationSummary } from "@/components/booking/reservation-summary";

export default function RoomDetailPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = String(params.roomId);
  const rt = roomTypes.find((r) => r.id === roomId);
  const [checked, setChecked] = useState(false);
  const openModal = useUI((s) => s.openModal);

  useEffect(() => {
    if (!rt) router.replace("/rooms");
  }, [rt, router]);
  if (!rt) return null;

  const gallery = rt.images.concat(rt.images).slice(0, 6);
  const paragraphs = rt.description.split("\n\n");

  return (
    <BookingShell cont={{ href: "/extras", label: "Continue" }}>
      <div className="detail-top">
        <button
          type="button"
          className="round-back"
          onClick={() => router.push("/rooms")}
          aria-label="Back to rooms"
        >
          <Icon name="arrowLeft" />
        </button>
        <h2 style={{ fontSize: 22 }}>{rt.name}</h2>
      </div>

      <div className="gallery">
        {gallery.map((src, i) => (
          <Image
            key={i}
            src={src}
            alt={`${rt.name} photo ${i + 1}`}
            width={360}
            height={260}
            style={{ height: 260, width: 360, objectFit: "cover", borderRadius: 16, cursor: "zoom-in" }}
            onClick={() => openModal("lightbox", src)}
          />
        ))}
      </div>

      <div className="layout" style={{ marginTop: 20 }}>
        <div className="main">
          <h2 style={{ fontSize: 26, marginBottom: 12 }}>{rt.name}</h2>
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}

          <div className="amenities-grid">
            {rt.amenities.map((g) => (
              <div className="card amenity-card" key={g.group}>
                <span className="icon-circle">
                  <Icon name={g.icon} />
                </span>
                <h4>{g.group}</h4>
                <div className="div" />
                <ul className="amenity-list">
                  {g.items.map((it) => (
                    <li key={it}>
                      <Icon name="check" /> {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="card footer-links">
            <div className="footer-link">
              <div className="fl-title">Cancellation Policy</div>
              <button type="button" className="fl-action" style={{ border: "none", background: "none" }} onClick={() => openModal("policy")}>
                View Policy <Icon name="chevRight" />
              </button>
            </div>
            <div className="footer-link">
              <div className="fl-title">Terms &amp; Conditions</div>
              <button type="button" className="fl-action" style={{ border: "none", background: "none" }} onClick={() => openModal("terms")}>
                View terms <Icon name="chevRight" />
              </button>
            </div>
            <div className="footer-link">
              <div className="fl-title">All Rooms</div>
              <button type="button" className="fl-action" style={{ border: "none", background: "none" }} onClick={() => router.push("/rooms")}>
                View all rooms <Icon name="chevRight" />
              </button>
            </div>
          </div>
        </div>

        <aside className="sidebar">
          {checked ? (
            <ReservationSummary book={{ href: "/extras", label: "Book Now" }} />
          ) : (
            <MiniWidget rt={rt} onCheck={() => { setChecked(true); toast("Rates loaded"); }} />
          )}
          {!checked && <RateList rt={rt} />}
        </aside>
      </div>
    </BookingShell>
  );
}

function MiniWidget({ rt, onCheck }: { rt: RoomType; onCheck: () => void }) {
  const checkIn = useCart((s) => s.checkIn);
  const checkOut = useCart((s) => s.checkOut);
  const firstRoom = useCart((s) => s.search.rooms[0]);
  const openModal = useUI((s) => s.openModal);
  const plans = ratePlans.filter((rp) => rp.roomTypeId === rt.id);

  return (
    <div className="card card-pad mini-widget">
      <h4 style={{ marginBottom: 14 }}>Check availability</h4>
      <div className="mw-field">
        <Icon name="calendar" cls="text-brand" />
        <span style={{ flex: 1 }}>
          <span className="sf-label">Check-In</span>
          <br />
          <span className="sf-value">{fmtDate(checkIn)}</span>
        </span>
      </div>
      <div className="mw-field">
        <Icon name="calendar" cls="text-brand" />
        <span style={{ flex: 1 }}>
          <span className="sf-label">Check-Out</span>
          <br />
          <span className="sf-value">{fmtDate(checkOut)}</span>
        </span>
      </div>
      <div className="mw-field">
        <Icon name="users" cls="text-brand" />
        <span style={{ flex: 1 }}>
          <span className="sf-label">Occupancy</span>
          <br />
          <span className="sf-value">
            1 room | {firstRoom.adults} guest{firstRoom.adults > 1 ? "s" : ""}
          </span>
        </span>
      </div>
      <div className="mw-field">
        <Icon name="utensils" cls="text-brand" />
        <select defaultValue="">
          <option value="">Select Meal Plan</option>
          {plans.map((rp) => (
            <option key={rp.id} value={rp.id}>
              {rp.mealPlanLabel}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        className="btn pill-soft btn-block"
        style={{ border: "none", marginBottom: 10 }}
        onClick={() => openModal("msearch")}
      >
        <Icon name="tag" /> Have a promotion code?
      </button>
      <button type="button" className="btn btn-outline btn-block" onClick={onCheck}>
        Check Availability
      </button>
    </div>
  );
}

function RateList({ rt }: { rt: RoomType }) {
  const residency = useCart((s) => s.residency);
  const currency = useCart((s) => s.currency);
  const addRoom = useCart((s) => s.addRoom);
  const remainingInventory = useCart((s) => s.remainingInventory);
  const plans = ratePlans.filter((rp) => rp.roomTypeId === rt.id);

  return (
    <div className="card card-pad" style={{ marginTop: 16 }}>
      <div className="meta" style={{ marginBottom: 8 }}>
        AVAILABLE RATES
      </div>
      {plans.map((rp) => {
        const soldOut = remainingInventory(rt.id) <= 0;
        return (
          <div
            key={rp.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              padding: "10px 0",
              borderBottom: "1px dashed var(--border)",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>{rp.mealPlanLabel}</div>
              <div className="price-unit">{money(roomNightly(rp.id, residency), currency)} / night</div>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: "8px 12px" }}
              disabled={soldOut}
              onClick={() => {
                addRoom(rt.id, rp.id);
                toast(rt.name + " added");
              }}
            >
              Add
            </button>
          </div>
        );
      })}
    </div>
  );
}
