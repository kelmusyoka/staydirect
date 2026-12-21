"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import {
  property,
  bookings,
  roomTypes,
  ratePlans,
  extras as extrasCatalogue,
  isClosedNight,
  minNightsFor,
  minStayLabelFor,
  isRoomAvailableForStay,
} from "@/data";
import { useUI } from "@/lib/ui-store";
import { useCart, roomNightly, nightsBetween } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { money } from "@/lib/money";
import { fmtDate, fmtDateLong } from "@/lib/format-date";
import { toast } from "@/lib/toast";
import type { Booking, ExistingBooking } from "@/types";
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
  const t = useT();
  return (
    <div className="modal" onClick={stop}>
      <div className="modal-head-pink">
        <div>
          <h3>{t(title)}</h3>
        </div>
        <button type="button" className="modal-close" onClick={closeModal}>
          <Icon name="x" />
        </button>
      </div>
      <div className="modal-body">
        <p className="meta" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
          {t(body)}
        </p>
      </div>
    </div>
  );
}

/* ---- Modify Booking: multi-step flow ------------------------------------ */

type ModifyView = "search" | "dates" | "guest" | "rooms" | "cancel";

type DoneInfo = {
  title: string;
  heading: string;
  message: string;
  note?: React.ReactNode;
  danger?: boolean;
  statusPill?: string;
  cta: string;
};

const SERVICE = 500;
const VAT_PCT = 16;
const kes = (n: number) => money(n, "KES");

function toISODate(d: Date) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
function addDaysISO(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return toISODate(d);
}
function ratePlanFor(b: ExistingBooking) {
  return ratePlans.find((rp) => rp.roomTypeId === b.roomTypeId && rp.mealPlan === b.mealPlan) ?? null;
}
function nightlyFor(b: ExistingBooking) {
  const rp = ratePlanFor(b);
  return rp ? rp.nonResidentPrice : 0;
}
function stayTotal(nightlyKes: number, nights: number, rooms = 1) {
  const sub = nightlyKes * nights * rooms;
  const vat = Math.round((VAT_PCT / 100) * (sub + SERVICE));
  return sub + SERVICE + vat;
}
function roomName(id?: string) {
  return roomTypes.find((r) => r.id === id)?.name ?? "Room";
}
type TFn = (k: string, v?: Record<string, string | number>) => string;

function diffFragment(t: TFn, diff: number, total: number) {
  if (diff === 0)
    return (
      <>
        {t("No change to your total — it stays")} <strong>{kes(total)}</strong>.
      </>
    );
  if (diff > 0)
    return (
      <>
        {t("Additional")} <strong>{kes(diff)}</strong>{" "}
        {t("charged · new total {total}.", { total: kes(total) })}
      </>
    );
  return (
    <>
      <strong>{kes(-diff)}</strong>{" "}
      {t("will be refunded · new total {total}.", { total: kes(total) })}
    </>
  );
}

function ModalHead({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) {
  return (
    <div className="modal-head-pink">
      <div>
        <h3>{title}</h3>
        {sub && <div className="mh-sub">{sub}</div>}
      </div>
      <button type="button" className="modal-close" onClick={onClose}>
        <Icon name="x" />
      </button>
    </div>
  );
}

function ModifyModal() {
  const closeModal = useUI((s) => s.closeModal);
  const modifyResult = useUI((s) => s.modifyResult);
  const setModifyResult = useUI((s) => s.setModifyResult);
  const t = useT();
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");
  const [view, setView] = useState<ModifyView>("search");
  const [done, setDone] = useState<DoneInfo | null>(null);

  const search = () => {
    const r =
      bookings.find(
        (b) =>
          b.reference.toLowerCase() === ref.trim().toLowerCase() &&
          b.email.toLowerCase() === email.trim().toLowerCase()
      ) ?? null;
    setModifyResult(r ? { ...r } : null);
    setView("search");
  };

  const backToBooking = () => {
    setDone(null);
    setView("search");
  };

  if (done) return <DoneView info={done} onBack={backToBooking} onClose={closeModal} />;

  if (view !== "search" && modifyResult) {
    const common = { booking: modifyResult, onBack: () => setView("search"), onClose: closeModal };
    if (view === "dates")
      return (
        <ChangeDatesView
          {...common}
          onConfirm={(ci, co, diff, total) => {
            setModifyResult({ ...modifyResult, checkIn: ci, checkOut: co });
            setDone({
              title: t("Dates updated"),
              heading: t("Your stay is now {range}", {
                range: `${fmtDateLong(ci)} – ${fmtDateLong(co)}`,
              }),
              message: t("An updated confirmation has been sent to your email."),
              note: diffFragment(t, diff, total),
              cta: "Back to booking",
            });
          }}
        />
      );
    if (view === "guest")
      return (
        <EditGuestView
          {...common}
          onSave={(patch) => {
            setModifyResult({ ...modifyResult, ...patch });
            setDone({
              title: t("Details updated"),
              heading: t("Guest details saved"),
              message: t("Your contact details for booking {ref} have been updated.", {
                ref: modifyResult.reference,
              }),
              cta: "Back to booking",
            });
          }}
        />
      );
    if (view === "rooms")
      return (
        <ChangeRoomsView
          {...common}
          onConfirm={(summary, patch, diff, total) => {
            setModifyResult({ ...modifyResult, ...patch, roomSummary: summary });
            setDone({
              title: t("Room updated"),
              heading: t("Now booked: {summary}", { summary }),
              message: t("An updated confirmation has been sent to your email."),
              note: diffFragment(t, diff, total),
              cta: "Back to booking",
            });
          }}
        />
      );
    if (view === "cancel")
      return (
        <CancelView
          {...common}
          onConfirm={(refund) => {
            setModifyResult({ ...modifyResult, status: "Cancelled" });
            setDone({
              title: t("Booking cancelled"),
              heading: t("Booking {ref} cancelled", { ref: modifyResult.reference }),
              message: t("We're sorry to see this one go."),
              note:
                refund > 0 ? (
                  <>
                    <strong>{kes(refund)}</strong>{" "}
                    {t("will be refunded to your original payment method within 5–7 business days.")}
                  </>
                ) : (
                  <>{t("This was a non-refundable rate, so no refund is due.")}</>
                ),
              danger: true,
              statusPill: "Cancelled",
              cta: "Return to site",
            });
          }}
        />
      );
  }

  const b = modifyResult;
  const cancelled = b?.status === "Cancelled";
  return (
    <div className="modal modal-wide" onClick={stop}>
      <ModalHead title={t("Modify Your Existing Booking")} sub={t("No registration required")} onClose={closeModal} />
      <div className="modal-body">
        <p style={{ fontSize: 13.5 }}>
          {t("Search for your booking using your")} <strong>{t("booking reference")}</strong> {t("and")}{" "}
          <strong>{t("email address.")}</strong>
        </p>
        <div className="field">
          <label>{t("Booking Reference")}</label>
          <div className="input-wrap">
            <Icon name="fileText" />
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g 3554-999687" />
          </div>
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>{t("Your Email Address")}</label>
          <div className="input-wrap">
            <Icon name="mail" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
        </div>
        <div className="info-note">
          <span className="note-ic">
            <Icon name="info" />
          </span>
          <span>{t("You can change dates, edit guest details, change rooms, or cancel your booking.")}</span>
        </div>
        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={search}>
          <Icon name="search" /> {t("Search Booking")}
        </button>

        {b === null && (
          <div className="info-note" style={{ background: "#fbeae7", borderColor: "#f3c6bf" }}>
            <span className="note-ic" style={{ color: "var(--danger)" }}>
              <Icon name="info" />
            </span>
            <span>
              {t("We couldn't find a booking with those details. Check your reference and email, then try again.")}
            </span>
          </div>
        )}
        {b && (
          <div className="found-booking">
            <strong>{b.guestName}</strong>{" "}
            <span className={`pill ${cancelled ? "pill-danger" : "pill-success"} chip`}>{t(b.status)}</span>
            <div className="meta" style={{ marginTop: 6 }}>{t("Ref {ref}", { ref: b.reference })}</div>
            <div style={{ marginTop: 8, fontSize: 13.5 }}>{t(b.roomSummary)}</div>
            <div className="meta">
              {fmtDateLong(b.checkIn)} – {fmtDateLong(b.checkOut)}
            </div>
            {cancelled ? (
              <div className="info-note" style={{ marginTop: 12 }}>
                <span className="note-ic">
                  <Icon name="info" />
                </span>
                <span>{t("This booking has been cancelled. Start a new reservation to book again.")}</span>
              </div>
            ) : (
              <div className="found-actions">
                <button type="button" className="btn btn-outline" onClick={() => setView("dates")}>
                  <Icon name="calendar" /> {t("Change dates")}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setView("guest")}>
                  <Icon name="user" /> {t("Edit guest details")}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setView("rooms")}>
                  <Icon name="bed" /> {t("Change rooms")}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setView("cancel")}>
                  <Icon name="x" /> {t("Cancel booking")}
                </button>
              </div>
            )}
          </div>
        )}
        <div className="meta" style={{ marginTop: 10 }}>
          {t("Demo booking:")} <strong>3554-999687</strong> / <strong>guest@example.com</strong>
        </div>
      </div>
    </div>
  );
}

function MiniCalendar({
  checkIn,
  checkOut,
  onPick,
}: {
  checkIn: string;
  checkOut: string;
  onPick: (iso: string) => void;
}) {
  const t = useT();
  const [month, setMonth] = useState(() => new Date(checkIn + "T00:00:00"));
  const y = month.getFullYear();
  const mo = month.getMonth();
  const startDow = (new Date(y, mo, 1).getDay() + 6) % 7;
  const daysIn = new Date(y, mo + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const ci = new Date(checkIn + "T00:00:00");
  const co = new Date(checkOut + "T00:00:00");
  const cells: React.ReactNode[] = [];
  ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach((d) =>
    cells.push(
      <div key={"h" + d} className="meta" style={{ textAlign: "center", fontWeight: 700 }}>
        {d}
      </div>
    )
  );
  for (let i = 0; i < startDow; i++) cells.push(<div key={"e" + i} />);
  for (let day = 1; day <= daysIn; day++) {
    const d = new Date(y, mo, day);
    const iso = toISODate(d);
    const closed = isClosedNight(iso);
    const past = d < today;
    const disabled = past || closed;
    const isCi = +d === +ci;
    const isCo = +d === +co;
    const between = d > ci && d < co;
    let bg = "transparent";
    let color = disabled ? "#ccc" : "var(--text)";
    if (isCi || isCo) {
      bg = "var(--brand)";
      color = "#fff";
    } else if (between) {
      bg = "var(--brand-soft)";
      color = "var(--brand)";
    }
    cells.push(
      <button
        key={iso}
        type="button"
        disabled={disabled}
        title={closed ? t("Resort closed") : undefined}
        onClick={() => !disabled && onPick(iso)}
        style={{
          border: "none",
          borderRadius: 8,
          padding: "8px 0",
          font: "inherit",
          fontWeight: 600,
          fontSize: 13,
          background: bg,
          color,
          textDecoration: closed ? "line-through" : "none",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        {day}
      </button>
    );
  }
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <button type="button" className="round-back" onClick={() => setMonth(new Date(y, mo - 1, 1))} aria-label={t("Previous month")}>
          <Icon name="chevLeft" />
        </button>
        <strong>{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>
        <button type="button" className="round-back" onClick={() => setMonth(new Date(y, mo + 1, 1))} aria-label={t("Next month")}>
          <Icon name="chevRight" />
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3 }}>{cells}</div>
    </div>
  );
}

type FlowProps = { booking: ExistingBooking; onBack: () => void; onClose: () => void };

function datePill(label: string, value: string) {
  return (
    <div className="pill-soft" style={{ flex: 1, textAlign: "center", padding: 10, borderRadius: 10 }}>
      <small
        style={{
          display: "block",
          color: "var(--muted)",
          fontWeight: 600,
          fontSize: 10.5,
          textTransform: "uppercase",
          letterSpacing: ".4px",
          marginBottom: 3,
        }}
      >
        {label}
      </small>
      {value}
    </div>
  );
}

function ChangeDatesView({
  booking,
  onBack,
  onClose,
  onConfirm,
}: FlowProps & { onConfirm: (ci: string, co: string, diff: number, total: number) => void }) {
  const t = useT();
  const [ci, setCi] = useState(booking.checkIn);
  const [co, setCo] = useState(booking.checkOut);
  const [picking, setPicking] = useState(false);
  const nightly = nightlyFor(booking);
  const rooms = booking.rooms ?? 1;
  const oldNights = nightsBetween(booking.checkIn, booking.checkOut);
  const newNights = nightsBetween(ci, co);
  const diff = stayTotal(nightly, newNights, rooms) - stayTotal(nightly, oldNights, rooms);
  const newTotal = stayTotal(nightly, newNights, rooms);

  const pick = (iso: string) => {
    if (!picking || iso <= ci) {
      setCi(iso);
      setCo(addDaysISO(iso, minNightsFor(iso)));
      setPicking(true);
    } else {
      const minCo = addDaysISO(ci, minNightsFor(ci));
      setCo(iso < minCo ? minCo : iso);
      setPicking(false);
    }
  };

  return (
    <div className="modal modal-wide" onClick={stop}>
      <ModalHead
        title={t("Change your dates")}
        sub={booking.policy === "flexible" ? t("Flexible rate · free to change") : t("Date change may incur charges")}
        onClose={onClose}
      />
      <div className="modal-body">
        <div className="info-note">
          <span className="note-ic">
            <Icon name="info" />
          </span>
          <span>
            {t("Current stay:")} <strong>{fmtDateLong(booking.checkIn)} – {fmtDateLong(booking.checkOut)}</strong> ·{" "}
            {oldNights} {t(oldNights > 1 ? "nights" : "night")}. {t("Pick a new check-in, then check-out.")}
          </span>
        </div>
        <div style={{ marginTop: 12 }}>
          <MiniCalendar checkIn={ci} checkOut={co} onPick={pick} />
        </div>
        {minStayLabelFor(ci) && (
          <div className="meta" style={{ marginTop: 8, color: "var(--brand)", fontWeight: 600 }}>
            {t(minStayLabelFor(ci) as string)}.
          </div>
        )}
        <div style={{ display: "flex", gap: 10, margin: "14px 0" }}>
          {datePill(t("New check-in"), fmtDate(ci))}
          {datePill(t("New check-out"), fmtDate(co))}
        </div>
        <div className="info-note">
          <span className="note-ic">
            <Icon name="tag" />
          </span>
          <span>
            {newNights} {t(newNights > 1 ? "nights" : "night")} · {t("new total")} <strong>{kes(newTotal)}</strong>
            {diff !== 0 && (
              <>
                {" "}
                ·{" "}
                <span style={{ color: diff > 0 ? "var(--danger)" : "var(--success)", fontWeight: 700 }}>
                  {diff > 0 ? "+" : "−"}
                  {kes(Math.abs(diff))}
                </span>{" "}
                {t("vs current")}
              </>
            )}
            .
          </span>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onBack}>
            <Icon name="chevLeft" /> {t("Back")}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 2 }}
            disabled={newNights < 1}
            onClick={() => onConfirm(ci, co, diff, newTotal)}
          >
            <Icon name="check" /> {t("Confirm new dates")}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditGuestView({
  booking,
  onBack,
  onClose,
  onSave,
}: FlowProps & { onSave: (patch: Partial<ExistingBooking>) => void }) {
  const t = useT();
  const [name, setName] = useState(booking.guestName);
  const [email, setEmail] = useState(booking.email);
  const [phone, setPhone] = useState(booking.phone ?? "");
  const [special, setSpecial] = useState(booking.specialRequests ?? "");
  const valid = name.trim() !== "" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  return (
    <div className="modal" onClick={stop}>
      <ModalHead title={t("Edit guest details")} sub={t("Lead guest contact")} onClose={onClose} />
      <div className="modal-body">
        <div className="field">
          <label>{t("Full name")}</label>
          <div className="input-wrap">
            <Icon name="user" />
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>{t("Email address")}</label>
          <div className="input-wrap">
            <Icon name="mail" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>{t("Phone number")}</label>
          <div className="input-wrap">
            <Icon name="phone" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>{t("Special requests")}</label>
          <div className="input-wrap">
            <Icon name="edit" />
            <textarea
              value={special}
              onChange={(e) => setSpecial(e.target.value)}
              placeholder={t("e.g. early check-in, dietary needs")}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onBack}>
            <Icon name="chevLeft" /> {t("Back")}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 2 }}
            disabled={!valid}
            onClick={() =>
              onSave({
                guestName: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                specialRequests: special.trim(),
              })
            }
          >
            <Icon name="check" /> {t("Save changes")}
          </button>
        </div>
      </div>
    </div>
  );
}

function ChangeRoomsView({
  booking,
  onBack,
  onClose,
  onConfirm,
}: FlowProps & {
  onConfirm: (summary: string, patch: Partial<ExistingBooking>, diff: number, total: number) => void;
}) {
  const t = useT();
  const rooms = booking.rooms ?? 1;
  const adults = booking.adults ?? 2;
  const nights = nightsBetween(booking.checkIn, booking.checkOut);
  const curNightly = nightlyFor(booking);
  const curTotal = stayTotal(curNightly, nights, rooms);
  const current = ratePlanFor(booking);
  const alternatives = ratePlans.filter(
    (rp) => !(rp.roomTypeId === booking.roomTypeId && rp.mealPlan === booking.mealPlan)
  );
  const [selId, setSelId] = useState(alternatives[0]?.id ?? "");
  const sel = ratePlans.find((rp) => rp.id === selId) ?? null;
  const newTotal = sel ? stayTotal(sel.nonResidentPrice, nights, rooms) : curTotal;
  const diff = newTotal - curTotal;

  return (
    <div className="modal modal-wide" onClick={stop}>
      <ModalHead
        title={t("Change your room")}
        sub={`${rooms} ${t(rooms > 1 ? "rooms" : "room")} · ${adults} ${t(adults > 1 ? "guests" : "guest")} · ${nights} ${t(nights > 1 ? "nights" : "night")}`}
        onClose={onClose}
      />
      <div className="modal-body">
        <div className="info-note">
          <span className="note-ic">
            <Icon name="bed" />
          </span>
          <span>
            {t("Currently booked:")}{" "}
            <strong>{t(roomName(booking.roomTypeId))} · {t(current?.mealPlanLabel ?? "")}</strong> —{" "}
            {t("{amount} / night", { amount: kes(curNightly) })}.
          </span>
        </div>
        <div className="meta" style={{ margin: "14px 0 8px", fontWeight: 700 }}>
          {t("AVAILABLE ALTERNATIVES")}
        </div>
        <div className="radio-row" style={{ flexDirection: "column", gap: 10 }}>
          {alternatives.map((rp) => {
            const dpn = rp.nonResidentPrice - curNightly;
            return (
              <label
                key={rp.id}
                className={`radio-card ${selId === rp.id ? "selected" : ""}`}
                style={{ justifyContent: "space-between" }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="radio"
                    name="newroom"
                    checked={selId === rp.id}
                    onChange={() => setSelId(rp.id)}
                  />
                  <span>
                    <strong>{t(roomName(rp.roomTypeId))}</strong>
                    <div className="meta">{t(rp.mealPlanLabel)}</div>
                  </span>
                </span>
                <span style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <b style={{ display: "block" }}>{kes(rp.nonResidentPrice)}</b>
                  <span
                    style={{
                      color: dpn > 0 ? "var(--danger)" : dpn < 0 ? "var(--success)" : "var(--muted)",
                      fontWeight: 700,
                      fontSize: 12,
                    }}
                  >
                    {dpn === 0
                      ? t("Same price")
                      : `${dpn > 0 ? "+" : "−"}${t("{amount} / night", { amount: kes(Math.abs(dpn)) })}`}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        {sel && (
          <div className="info-note" style={{ marginTop: 12 }}>
            <span className="note-ic">
              <Icon name="tag" />
            </span>
            <span>
              {t(roomName(sel.roomTypeId))} {t("over")} {nights} {t(nights > 1 ? "nights" : "night")}:{" "}
              <strong>{kes(newTotal)}</strong>
              {diff !== 0 && (
                <>
                  {" "}
                  ·{" "}
                  <span style={{ color: diff > 0 ? "var(--danger)" : "var(--success)", fontWeight: 700 }}>
                    {diff > 0 ? "+" : "−"}
                    {kes(Math.abs(diff))}
                  </span>{" "}
                  {t("vs current")}
                </>
              )}
              .
            </span>
          </div>
        )}
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onBack}>
            <Icon name="chevLeft" /> {t("Back")}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 2 }}
            disabled={!sel}
            onClick={() => {
              if (!sel) return;
              const summary = `${t(roomName(sel.roomTypeId))} × ${rooms} · ${t(sel.mealPlanLabel)}`;
              onConfirm(summary, { roomTypeId: sel.roomTypeId, mealPlan: sel.mealPlan }, diff, newTotal);
            }}
          >
            <Icon name="check" /> {t("Confirm change")}
          </button>
        </div>
      </div>
    </div>
  );
}

function CancelView({
  booking,
  onBack,
  onClose,
  onConfirm,
}: FlowProps & { onConfirm: (refund: number) => void }) {
  const t = useT();
  const rooms = booking.rooms ?? 1;
  const nights = nightsBetween(booking.checkIn, booking.checkOut);
  const total = stayTotal(nightlyFor(booking), nights, rooms);
  const flexible = booking.policy === "flexible";
  const refund = flexible ? total : 0;
  const [reason, setReason] = useState("Change of plans");
  return (
    <div className="modal" onClick={stop}>
      <ModalHead title={t("Cancel your booking")} sub={t("Ref {ref}", { ref: booking.reference })} onClose={onClose} />
      <div className="modal-body">
        {flexible ? (
          <div className="info-note" style={{ background: "#eaf7ef", borderColor: "#bfe6cd" }}>
            <span className="note-ic" style={{ color: "var(--success)" }}>
              <Icon name="checkCircle" />
            </span>
            <span>
              {t("This is a")} <strong>{t("Flexible")}</strong>{" "}
              {t("rate — free cancellation. You'll be refunded in full:")} <strong>{kes(refund)}</strong>.
            </span>
          </div>
        ) : (
          <div className="info-note" style={{ background: "#fbeae7", borderColor: "#f3c6bf" }}>
            <span className="note-ic" style={{ color: "var(--danger)" }}>
              <Icon name="info" />
            </span>
            <span>
              {t("This is a")} <strong>{t("Non-refundable")}</strong>{" "}
              {t("rate. Cancelling will not refund the amount paid.")}
            </span>
          </div>
        )}
        <div className="field" style={{ marginTop: 14 }}>
          <label>{t("Reason (optional)")}</label>
          <div className="input-wrap">
            <Icon name="edit" />
            <select value={reason} onChange={(e) => setReason(e.target.value)}>
              <option value="Change of plans">{t("Change of plans")}</option>
              <option value="Found a better option">{t("Found a better option")}</option>
              <option value="Travel dates changed">{t("Travel dates changed")}</option>
              <option value="Other">{t("Other")}</option>
            </select>
          </div>
        </div>
        <div className="info-note" style={{ background: "#fbeae7", borderColor: "#f3c6bf", marginTop: 12 }}>
          <span className="note-ic" style={{ color: "var(--danger)" }}>
            <Icon name="info" />
          </span>
          <span>{t("This can't be undone. Your room will be released and the reservation closed.")}</span>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 2 }} onClick={onBack}>
            <Icon name="chevLeft" /> {t("Keep booking")}
          </button>
          <button
            type="button"
            className="btn"
            style={{ flex: 1, background: "var(--danger)", color: "#fff", border: "none" }}
            onClick={() => onConfirm(refund)}
          >
            <Icon name="x" /> {t("Cancel booking")}
          </button>
        </div>
      </div>
    </div>
  );
}

function DoneView({ info, onBack, onClose }: { info: DoneInfo; onBack: () => void; onClose: () => void }) {
  const t = useT();
  return (
    <div className="modal" onClick={stop}>
      <ModalHead title={info.title} onClose={onClose} />
      <div className="modal-body" style={{ textAlign: "center" }}>
        <span
          className="icon-circle"
          style={{
            width: 54,
            height: 54,
            margin: "2px auto 12px",
            color: info.danger ? "var(--danger)" : "var(--brand)",
            background: info.danger ? "#fbeae7" : "var(--brand-soft)",
          }}
        >
          <Icon name={info.danger ? "check" : "checkCircle"} />
        </span>
        <h3 style={{ marginBottom: 6 }}>
          {info.heading}
          {info.statusPill && (
            <>
              {" "}
              <span className="pill pill-danger chip">{t(info.statusPill)}</span>
            </>
          )}
        </h3>
        <p className="meta" style={{ fontSize: 13 }}>
          {info.message}
        </p>
        {info.note && (
          <div className="info-note" style={{ textAlign: "left", marginTop: 12 }}>
            <span className="note-ic" style={{ color: "var(--success)" }}>
              <Icon name="tag" />
            </span>
            <span>{info.note}</span>
          </div>
        )}
        <button
          type="button"
          className="btn btn-primary btn-block"
          style={{ marginTop: 12 }}
          onClick={info.cta === "Return to site" ? onClose : onBack}
        >
          <Icon name="chevLeft" /> {t(info.cta)}
        </button>
      </div>
    </div>
  );
}

type MSearchSection = "dates" | "guests" | "promo";

function MobileSearchModal() {
  const closeModal = useUI((s) => s.closeModal);
  const checkIn = useCart((s) => s.checkIn);
  const checkOut = useCart((s) => s.checkOut);
  const searchRooms = useCart((s) => s.search.rooms);
  const promo = useCart((s) => s.promo);
  const t = useT();
  const [open, setOpen] = useState<MSearchSection | null>(null);

  const roomsN = searchRooms.length;
  const guestsN = searchRooms.reduce((a, r) => a + r.adults + r.children, 0);
  const toggle = (k: MSearchSection) => setOpen((cur) => (cur === k ? null : k));

  const rowStyle = (k: MSearchSection) => ({
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 10,
    textAlign: "left" as const,
    marginTop: 12,
    background: "#fff",
    border: `1px solid ${open === k ? "var(--brand)" : "var(--border)"}`,
    borderRadius: "var(--radius-input)",
    padding: "10px 12px",
    font: "inherit",
    cursor: "pointer",
  });

  const chevStyle = (k: MSearchSection) => ({
    display: "inline-flex",
    transition: "transform .15s",
    transform: open === k ? "rotate(180deg)" : "none",
    color: open === k ? "var(--brand)" : "var(--muted)",
  });

  return (
    <div className="modal" onClick={stop}>
      <div className="modal-head-pink">
        <div>
          <h3>{t("Search availability")}</h3>
        </div>
        <button type="button" className="modal-close" onClick={closeModal}>
          <Icon name="x" />
        </button>
      </div>
      <div className="modal-body">
        <div className="field">
          <label>{t("Destination")}</label>
          <div className="input-wrap">
            <Icon name="pin" />
            <input value={property.name} readOnly />
          </div>
        </div>

        <button
          type="button"
          style={rowStyle("dates")}
          aria-expanded={open === "dates"}
          onClick={() => toggle("dates")}
        >
          <Icon name="calendar" />
          <span style={{ flex: 1 }}>
            <span className="meta" style={{ display: "block" }}>
              {t("Check-in – Check-out")}
            </span>
            <strong>
              {fmtDate(checkIn)} – {fmtDate(checkOut)}
            </strong>
          </span>
          <span style={chevStyle("dates")}>
            <Icon name="chevDown" />
          </span>
        </button>
        {open === "dates" && (
          <div style={{ marginTop: 10 }}>
            <CalendarGrid />
          </div>
        )}

        <button
          type="button"
          style={rowStyle("guests")}
          aria-expanded={open === "guests"}
          onClick={() => toggle("guests")}
        >
          <Icon name="users" />
          <span style={{ flex: 1 }}>
            <span className="meta" style={{ display: "block" }}>
              {t("Rooms & Guests")}
            </span>
            <strong>
              {roomsN} {t(roomsN > 1 ? "rooms" : "room")}, {guestsN} {t(guestsN > 1 ? "guests" : "guest")}
            </strong>
          </span>
          <span style={chevStyle("guests")}>
            <Icon name="chevDown" />
          </span>
        </button>
        {open === "guests" && (
          <div style={{ marginTop: 10 }}>
            <GuestsEditor />
          </div>
        )}

        <button
          type="button"
          style={rowStyle("promo")}
          aria-expanded={open === "promo"}
          onClick={() => toggle("promo")}
        >
          <Icon name="tag" />
          <span style={{ flex: 1 }}>
            <span className="meta" style={{ display: "block" }}>
              {t("Promotion")}
            </span>
            <strong>{promo ? t("Promo: {code}", { code: promo.code }) : t("Have a promotion code?")}</strong>
          </span>
          <span style={chevStyle("promo")}>
            <Icon name="chevDown" />
          </span>
        </button>
        {open === "promo" && (
          <div style={{ marginTop: 10 }}>
            <PromoBox />
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary btn-lg btn-block"
          style={{ marginTop: 16 }}
          onClick={() => {
            const avail = roomTypes.filter((rt) =>
              isRoomAvailableForStay(rt.id, checkIn, checkOut)
            ).length;
            closeModal();
            toast(
              avail === 0
                ? t("No room types available for these dates")
                : t("{n} of {total} room types available for {dates}", {
                    n: avail,
                    total: roomTypes.length,
                    dates: `${fmtDate(checkIn)} – ${fmtDate(checkOut)}`,
                  })
            );
          }}
        >
          <Icon name="search" /> {t("Check Availability")}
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
  const brk = useCart((s) => s.getBreakdown)();
  const t = useT();
  const amt = paymentOption === "deposit_50" ? brk.deposit : brk.total;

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
    toast(t("Payment successful — confirmation sent"));
    router.push("/confirmation/" + ref);
  };

  return (
    <div className="modal" onClick={stop}>
      <div className="modal-head-pink">
        <div>
          <h3>{t("Secure Payment")}</h3>
          <div className="mh-sub">
            {t("Amount due:")} <strong>{money(amt, currency)}</strong>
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
            <Icon name="card" /> {t("Card")}
          </label>
        </div>
        {paymentMethod === "mpesa" ? (
          <>
            <div className="field">
              <label>{t("M-Pesa phone number")}</label>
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
                {t("An STK push will be sent to your phone. Enter your M-Pesa PIN to authorise the payment.")}{" "}
                <em>{t("(Prototype — no real charge.)")}</em>
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="field">
              <label>{t("Cardholder name")}</label>
              <div className="input-wrap">
                <Icon name="user" />
                <input placeholder={t("Name on card")} />
              </div>
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>{t("Card number")}</label>
              <div className="input-wrap">
                <Icon name="card" />
                <input placeholder="4111 1111 1111 1111" inputMode="numeric" />
              </div>
            </div>
            <div className="form-grid" style={{ marginTop: 10 }}>
              <div className="field">
                <label>{t("Expiry")}</label>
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
                {t("Visa, Mastercard & AMEX accepted.")} <em>{t("(Prototype — no real charge.)")}</em>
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
          <Icon name="lock" /> {t("Pay {amount}", { amount: money(amt, currency) })}
        </button>
      </div>
    </div>
  );
}
