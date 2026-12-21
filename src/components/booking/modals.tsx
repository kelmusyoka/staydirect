"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { property, bookings, roomTypes, ratePlans, extras as extrasCatalogue } from "@/data";
import { useUI } from "@/lib/ui-store";
import { useCart, roomNightly, nightsBetween } from "@/lib/store";
import { money } from "@/lib/money";
import { fmtDate, fmtDateLong } from "@/lib/format-date";
import { toast } from "@/lib/toast";
import type { Booking } from "@/types";
import { CalendarGrid } from "./calendar-grid";
import { GuestsEditor } from "./guests-editor";
import { PromoBox } from "./promo-box";

export function ModalLayer() {
  const modal = useUI((s) => s.modal);
  const closeModal = useUI((s) => s.closeModal);
  const lightboxSrc = useUI((s) => s.lightboxSrc);
  if (!modal) return null;

  let inner: React.ReactNode = null;
  if (modal === "modify") inner = <ModifyModal />;
  else if (modal === "policy")
    inner = <TextModal title="Cancellation Policy" body={property.policies.cancellation} />;
  else if (modal === "terms")
    inner = <TextModal title="Terms & Conditions" body={property.policies.terms} />;
  else if (modal === "msearch") inner = <MobileSearchModal />;
  else if (modal === "payment") inner = <PaymentModal />;
  else if (modal === "lightbox")
    // eslint-disable-next-line @next/next/no-img-element
    inner = <img className="lightbox-img" src={lightboxSrc ?? ""} alt="Room photo" />;

  return (
    <div className="overlay open" onClick={closeModal}>
      {inner}
    </div>
  );
}

const stop = (e: React.MouseEvent) => e.stopPropagation();

function TextModal({ title, body }: { title: string; body: string }) {
  const closeModal = useUI((s) => s.closeModal);
  return (
    <div className="modal" onClick={stop}>
      <div className="modal-head-pink">
        <div>
          <h3>{title}</h3>
        </div>
        <button type="button" className="modal-close" onClick={closeModal}>
          <Icon name="x" />
        </button>
      </div>
      <div className="modal-body">
        <p className="meta" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
          {body}
        </p>
      </div>
    </div>
  );
}

function ModifyModal() {
  const closeModal = useUI((s) => s.closeModal);
  const modifyResult = useUI((s) => s.modifyResult);
  const setModifyResult = useUI((s) => s.setModifyResult);
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");

  const search = () => {
    const r =
      bookings.find(
        (b) =>
          b.reference.toLowerCase() === ref.trim().toLowerCase() &&
          b.email.toLowerCase() === email.trim().toLowerCase()
      ) ?? null;
    setModifyResult(r);
  };

  return (
    <div className="modal modal-wide" onClick={stop}>
      <div className="modal-head-pink">
        <div>
          <h3>Modify Your Existing Booking</h3>
          <div className="mh-sub">No registration required</div>
        </div>
        <button type="button" className="modal-close" onClick={closeModal}>
          <Icon name="x" />
        </button>
      </div>
      <div className="modal-body">
        <p style={{ fontSize: 13.5 }}>
          Search for your booking using your <strong>booking reference</strong> and{" "}
          <strong>email address.</strong>
        </p>
        <div className="field">
          <label>Booking Reference</label>
          <div className="input-wrap">
            <Icon name="fileText" />
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g 3554-999687" />
          </div>
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>Your Email Address</label>
          <div className="input-wrap">
            <Icon name="mail" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
        </div>
        <div className="info-note">
          <span className="note-ic">
            <Icon name="info" />
          </span>
          <span>You can change dates, edit guest details, change rooms, or cancel your booking.</span>
        </div>
        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={search}>
          <Icon name="search" /> Search Booking
        </button>

        {modifyResult === null && (
          <div className="info-note" style={{ background: "var(--danger-bg)", borderColor: "#f3c6bf" }}>
            <span className="note-ic text-danger">
              <Icon name="info" />
            </span>
            <span>
              We couldn&apos;t find a booking with those details. Check your reference and email, then try
              again.
            </span>
          </div>
        )}
        {modifyResult && (
          <div className="found-booking">
            <strong>{modifyResult.guestName}</strong>{" "}
            <span className="pill pill-success chip">{modifyResult.status}</span>
            <div className="meta" style={{ marginTop: 6 }}>
              Ref {modifyResult.reference}
            </div>
            <div style={{ marginTop: 8, fontSize: 13.5 }}>{modifyResult.roomSummary}</div>
            <div className="meta">
              {fmtDateLong(modifyResult.checkIn)} – {fmtDateLong(modifyResult.checkOut)}
            </div>
            <div className="found-actions">
              <button type="button" className="btn btn-outline" onClick={() => toast("Opening dates editor… (prototype)")}>
                <Icon name="calendar" /> Change dates
              </button>
              <button type="button" className="btn btn-outline" onClick={() => toast("Opening guest editor… (prototype)")}>
                <Icon name="user" /> Edit guest details
              </button>
              <button type="button" className="btn btn-outline" onClick={() => toast("Opening rooms editor… (prototype)")}>
                <Icon name="bed" /> Change rooms
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => toast("This flexible booking can be cancelled free of charge.")}>
                <Icon name="x" /> Cancel booking
              </button>
            </div>
          </div>
        )}
        <div className="meta" style={{ marginTop: 10 }}>
          Demo booking: <strong>3554-999687</strong> / <strong>guest@example.com</strong>
        </div>
      </div>
    </div>
  );
}

function MobileSearchModal() {
  const closeModal = useUI((s) => s.closeModal);
  const checkIn = useCart((s) => s.checkIn);
  const checkOut = useCart((s) => s.checkOut);
  return (
    <div className="modal" onClick={stop}>
      <div className="modal-head-pink">
        <div>
          <h3>Search availability</h3>
        </div>
        <button type="button" className="modal-close" onClick={closeModal}>
          <Icon name="x" />
        </button>
      </div>
      <div className="modal-body">
        <div className="field">
          <label>Destination</label>
          <div className="input-wrap">
            <Icon name="pin" />
            <input value={property.name} readOnly />
          </div>
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>Dates</label>
          <div className="input-wrap" style={{ padding: "10px 12px" }}>
            <Icon name="calendar" />
            <span style={{ fontWeight: 700 }}>
              {fmtDate(checkIn)} – {fmtDate(checkOut)}
            </span>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <CalendarGrid />
        </div>
        <div className="field" style={{ marginTop: 14 }}>
          <label>Rooms &amp; Guests</label>
        </div>
        <GuestsEditor />
        <div style={{ margin: "14px 0" }}>
          <PromoBox />
        </div>
        <button
          type="button"
          className="btn btn-primary btn-lg btn-block"
          onClick={() => {
            closeModal();
            toast("Availability updated");
          }}
        >
          <Icon name="search" /> Check Availability
        </button>
      </div>
    </div>
  );
}

function PaymentModal() {
  const closeModal = useUI((s) => s.closeModal);
  const router = useRouter();
  const paymentMethod = useCart((s) => s.paymentMethod);
  const setPaymentMethod = useCart((s) => s.setPaymentMethod);
  const paymentOption = useCart((s) => s.paymentOption);
  const currency = useCart((s) => s.currency);
  const guestPhone = useCart((s) => s.guest.phone);
  const t = useCart((s) => s.getBreakdown)();
  const amt = paymentOption === "deposit_50" ? t.deposit : t.total;

  const pay = () => {
    const s = useCart.getState();
    const nights = nightsBetween(s.checkIn, s.checkOut);
    const bd = s.getBreakdown();
    const ref = `${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(100000 + Math.random() * 899999)}`;
    const paid = s.paymentOption === "deposit_50" ? bd.deposit : bd.total;
    const booking: Booking = {
      reference: ref,
      checkIn: s.checkIn,
      checkOut: s.checkOut,
      guests: s.rooms.reduce((a, r) => a + r.adults + r.children, 0),
      rooms: s.rooms.map((r) => {
        const rt = roomTypes.find((x) => x.id === r.roomTypeId);
        const rp = ratePlans.find((x) => x.id === r.ratePlanId);
        return {
          name: rt?.name ?? "Room",
          meal: rp?.mealPlanLabel ?? "",
          nights,
          amount: roomNightly(r.ratePlanId, s.residency) * nights,
        };
      }),
      extras: s.extras
        .filter((e) => e.qty > 0)
        .map((e) => {
          const ex = extrasCatalogue.find((x) => x.id === e.extraId);
          return { name: ex?.name ?? "Extra", qty: e.qty, amount: (ex?.unitPrice ?? 0) * e.qty };
        }),
      amounts: {
        subtotal: bd.subtotal,
        serviceCharge: bd.serviceCharge,
        vat: bd.vat,
        total: bd.total,
        paid,
        balance: bd.total - paid,
      },
      paymentOption: s.paymentOption,
      paymentMethod: s.paymentMethod,
      status: s.paymentOption === "deposit_50" ? "Deposit paid" : "Paid",
    };
    s.setLastBooking(booking);
    closeModal();
    toast("Payment successful — confirmation sent");
    router.push("/confirmation/" + ref);
  };

  return (
    <div className="modal" onClick={stop}>
      <div className="modal-head-pink">
        <div>
          <h3>Secure Payment</h3>
          <div className="mh-sub">
            Amount due: <strong>{money(amt, currency)}</strong>
          </div>
        </div>
        <button type="button" className="modal-close" onClick={closeModal}>
          <Icon name="x" />
        </button>
      </div>
      <div className="modal-body">
        <div className="radio-row" style={{ marginBottom: 16 }}>
          <label className={`radio-card ${paymentMethod === "mpesa" ? "selected" : ""}`}>
            <input
              type="radio"
              name="paymethod"
              value="mpesa"
              checked={paymentMethod === "mpesa"}
              onChange={() => setPaymentMethod("mpesa")}
            />{" "}
            <Icon name="smartphone" /> M-Pesa
          </label>
          <label className={`radio-card ${paymentMethod === "card" ? "selected" : ""}`}>
            <input
              type="radio"
              name="paymethod"
              value="card"
              checked={paymentMethod === "card"}
              onChange={() => setPaymentMethod("card")}
            />{" "}
            <Icon name="card" /> Card
          </label>
        </div>
        {paymentMethod === "mpesa" ? (
          <>
            <div className="field">
              <label>M-Pesa phone number</label>
              <div className="input-wrap">
                <Icon name="smartphone" />
                <input placeholder="e.g 0712 345 678" defaultValue={guestPhone ?? ""} />
              </div>
            </div>
            <div className="info-note">
              <span className="note-ic">
                <Icon name="info" />
              </span>
              <span>
                An STK push will be sent to your phone. Enter your M-Pesa PIN to authorise the payment.{" "}
                <em>(Prototype — no real charge.)</em>
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="field">
              <label>Cardholder name</label>
              <div className="input-wrap">
                <Icon name="user" />
                <input placeholder="Name on card" />
              </div>
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>Card number</label>
              <div className="input-wrap">
                <Icon name="card" />
                <input placeholder="4111 1111 1111 1111" inputMode="numeric" />
              </div>
            </div>
            <div className="form-grid" style={{ marginTop: 10 }}>
              <div className="field">
                <label>Expiry</label>
                <div className="input-wrap">
                  <Icon name="calendar" />
                  <input placeholder="MM/YY" />
                </div>
              </div>
              <div className="field">
                <label>CVC</label>
                <div className="input-wrap">
                  <Icon name="lock" />
                  <input placeholder="123" inputMode="numeric" />
                </div>
              </div>
            </div>
            <div className="info-note">
              <span className="note-ic">
                <Icon name="info" />
              </span>
              <span>
                Visa, Mastercard &amp; AMEX accepted. <em>(Prototype — no real charge.)</em>
              </span>
            </div>
          </>
        )}
        <button
          type="button"
          className="btn btn-primary btn-lg btn-block"
          style={{ marginTop: 8 }}
          onClick={pay}
        >
          <Icon name="lock" /> Pay {money(amt, currency)}
        </button>
      </div>
    </div>
  );
}
