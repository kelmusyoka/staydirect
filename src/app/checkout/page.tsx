"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";
import { useCart } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { useUI } from "@/lib/ui-store";
import { useHasHydrated } from "@/components/store-hydration";
import { money } from "@/lib/money";
import { toast } from "@/lib/toast";
import type { GuestDetails } from "@/types";
import { BookingShell } from "@/components/booking/booking-shell";
import { ReservationSummary } from "@/components/booking/reservation-summary";

const NATIONALITIES = [
  "Kenya",
  "Uganda",
  "Tanzania",
  "Rwanda",
  "United Kingdom",
  "United States",
  "Germany",
  "India",
  "South Africa",
  "Other",
];

type Opt = { v: string; t: string };
type FieldOpts = {
  icon?: IconName;
  required?: boolean;
  type?: string;
  ph?: string;
  err?: string;
  full?: boolean;
  options?: Opt[];
};

export default function CheckoutPage() {
  const hydrated = useHasHydrated();
  const router = useRouter();
  const rooms = useCart((s) => s.rooms);
  const guest = useCart((s) => s.guest);
  const setGuest = useCart((s) => s.setGuest);
  const bookedFor = useCart((s) => s.bookedFor);
  const setBookedFor = useCart((s) => s.setBookedFor);
  const paymentOption = useCart((s) => s.paymentOption);
  const setPaymentOption = useCart((s) => s.setPaymentOption);
  const currency = useCart((s) => s.currency);
  const bd = useCart((s) => s.getBreakdown)();
  const openModal = useUI((s) => s.openModal);
  const t = useT();

  const [invalid, setInvalid] = useState<Set<string>>(new Set());
  const [termsErr, setTermsErr] = useState(false);
  const [accOpen, setAccOpen] = useState(false);

  useEffect(() => {
    if (hydrated && rooms.length === 0) {
      toast(t("Add a room first"));
      router.replace("/rooms");
    }
  }, [hydrated, rooms.length, router]);

  if (!hydrated || rooms.length === 0) return null;

  const g = guest as Record<string, string | boolean | undefined>;
  const val = (name: string) => (g[name] as string) ?? "";
  const setField = (name: string, value: string) =>
    setGuest({ [name]: value } as unknown as Partial<GuestDetails>);
  const bf = bookedFor ?? { name: "", email: "", phone: "" };

  const submit = () => {
    const cur = useCart.getState().guest as Record<string, string | boolean | undefined>;
    const bad = new Set<string>();
    ["firstName", "lastName", "email", "confirmEmail", "nationality", "phone", "residencyProof", "gender", "arrivalTime"].forEach(
      (n) => {
        if (!((cur[n] as string) || "").toString().trim()) bad.add(n);
      }
    );
    const email = (cur.email as string) || "";
    const confirmEmail = (cur.confirmEmail as string) || "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.add("email");
    if (email !== confirmEmail || !confirmEmail) bad.add("confirmEmail");
    if (!cur.purpose) bad.add("purpose");
    const noTerms = !cur.terms;
    setInvalid(bad);
    setTermsErr(noTerms);
    if (bad.size > 0 || noTerms) {
      toast(t("Please complete the highlighted fields"));
      return;
    }
    openModal("payment");
  };

  const field = (name: string, label: string, opts: FieldOpts = {}) => {
    let control: React.ReactNode;
    if (opts.type === "select") {
      control = (
        <select value={val(name)} onChange={(e) => setField(name, e.target.value)}>
          {(opts.options ?? []).map((o) => (
            <option key={o.v} value={o.v}>
              {t(o.t)}
            </option>
          ))}
        </select>
      );
    } else if (opts.type === "textarea") {
      control = (
        <textarea value={val(name)} onChange={(e) => setField(name, e.target.value)} placeholder={opts.ph ? t(opts.ph) : ""} />
      );
    } else {
      control = (
        <input
          type={opts.type ?? "text"}
          value={val(name)}
          onChange={(e) => setField(name, e.target.value)}
          placeholder={opts.ph ? t(opts.ph) : ""}
        />
      );
    }
    return (
      <div className={`field ${opts.full ? "full" : ""} ${invalid.has(name) ? "invalid" : ""}`}>
        <label>
          {t(label)} {opts.required && <span className="req">*</span>}
        </label>
        <div className="input-wrap">
          <Icon name={opts.icon ?? "user"} />
          {control}
        </div>
        <div className="err-msg">{t(opts.err ?? "This field is required")}</div>
      </div>
    );
  };

  const purpose = g.purpose;

  return (
    <BookingShell cont={{ onClick: submit, label: "Confirm Booking" }}>
      <div className="banner">
        <span className="banner-icon">
          <Icon name="fileText" />
        </span>
        <div>
          <h2>{t("BOOKING DETAILS")}</h2>
          <p>
            {t(
              'We need your personal details to complete the booking. Kindly fill in the form below and confirm your room, guests and dates are correct, then click "Confirm Booking".'
            )}
          </p>
        </div>
      </div>

      <div className="layout">
        <div className="main">
          <form
            className="card card-pad"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <div className="section-title">
              <Icon name="user" cls="text-brand" /> {t("PERSONAL INFORMATION")}
            </div>
            <div className="form-grid">
              {field("firstName", "First Name", { icon: "user", required: true, ph: "First name" })}
              {field("lastName", "Last Name", { icon: "user", required: true, ph: "Last name" })}
              {field("email", "Email Address", {
                icon: "mail",
                required: true,
                type: "email",
                ph: "you@example.com",
                err: "Enter a valid email",
              })}
              {field("confirmEmail", "Confirm Email", {
                icon: "mail",
                required: true,
                type: "email",
                ph: "Re-enter email",
                err: "Emails must match",
              })}
              {field("nationality", "Nationality", {
                icon: "flag",
                required: true,
                type: "select",
                options: [{ v: "", t: "Select nationality" }, ...NATIONALITIES.map((c) => ({ v: c, t: c }))],
              })}
              {field("phone", "Phone Number", {
                icon: "phone",
                required: true,
                ph: "e.g +254 723 ***",
                err: "Enter a valid phone",
              })}
              {field("residencyProof", "Proof of residency", {
                icon: "shield",
                required: true,
                ph: "Passport number or ID number",
              })}
              {field("gender", "Gender", {
                icon: "user",
                required: true,
                type: "select",
                options: [
                  { v: "", t: "Select gender" },
                  { v: "Female", t: "Female" },
                  { v: "Male", t: "Male" },
                  { v: "Other", t: "Prefer not to say" },
                ],
              })}
              {field("arrivalTime", "Arrival Time", { icon: "clock", required: true, type: "time" })}
              {field("special", "Special Requests", {
                icon: "edit",
                type: "textarea",
                ph: "e.g Early arrival, Baby Cot, Twin room, dietary requirements, etc.",
              })}

              <div className={`field full ${invalid.has("purpose") ? "invalid" : ""}`}>
                <label>
                  {t("Purpose of Visit")} <span className="req">*</span>
                </label>
                <div className="radio-row">
                  <label className={`radio-card ${purpose === "Leisure" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="purpose"
                      value="Leisure"
                      checked={purpose === "Leisure"}
                      onChange={() => setGuest({ purpose: "Leisure" })}
                    />{" "}
                    {t("Leisure")}
                  </label>
                  <label className={`radio-card ${purpose === "Business" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="purpose"
                      value="Business"
                      checked={purpose === "Business"}
                      onChange={() => setGuest({ purpose: "Business" })}
                    />{" "}
                    {t("Business")}
                  </label>
                </div>
                <div className="err-msg">{t("Please select a purpose")}</div>
              </div>
            </div>

            <div className={`accordion ${accOpen ? "open" : ""}`}>
              <button type="button" className="accordion-head" onClick={() => setAccOpen((v) => !v)}>
                {t("BOOKING FOR SOMEONE ELSE?")}{" "}
                <span className="acc-chev">
                  <Icon name="chevDown" />
                </span>
              </button>
              <div className="accordion-body">
                <div className="form-grid">
                  <div className="field">
                    <label>{t("Guest Name")}</label>
                    <div className="input-wrap">
                      <Icon name="user" />
                      <input
                        value={bf.name}
                        onChange={(e) => setBookedFor({ ...bf, name: e.target.value })}
                        placeholder={t("Guest full name")}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label>{t("Guest Email")}</label>
                    <div className="input-wrap">
                      <Icon name="mail" />
                      <input
                        value={bf.email}
                        onChange={(e) => setBookedFor({ ...bf, email: e.target.value })}
                        placeholder="guest@example.com"
                      />
                    </div>
                  </div>
                  <div className="field full">
                    <label>{t("Guest Phone")}</label>
                    <div className="input-wrap">
                      <Icon name="phone" />
                      <input
                        value={bf.phone}
                        onChange={(e) => setBookedFor({ ...bf, phone: e.target.value })}
                        placeholder="e.g +254 ..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="section-title" style={{ marginTop: 8 }}>
              <Icon name="card" cls="text-brand" /> {t("PAYMENT OPTION")}
            </div>
            <label className={`pay-option ${paymentOption === "deposit_50" ? "selected" : ""}`}>
              <span className="po-left">
                <input
                  type="radio"
                  name="payopt"
                  value="deposit_50"
                  checked={paymentOption === "deposit_50"}
                  onChange={() => setPaymentOption("deposit_50")}
                />
                <span>
                  <strong>{t("50% Deposit")}</strong>
                  <div className="pay-sub">{t("Pay half now, balance on arrival")}</div>
                </span>
              </span>
              <span className="po-amt">{money(bd.deposit, currency)}</span>
            </label>
            <label className={`pay-option ${paymentOption === "full" ? "selected" : ""}`}>
              <span className="po-left">
                <input
                  type="radio"
                  name="payopt"
                  value="full"
                  checked={paymentOption === "full"}
                  onChange={() => setPaymentOption("full")}
                />
                <span>
                  <strong>{t("Pay full amount now to secure your reservation")}</strong>
                  <div className="pay-sub">{t("Pay securely using Visa, Master Card, AMEX or Mobile Money")}</div>
                </span>
              </span>
              <span className="po-amt">{money(bd.total, currency)}</span>
            </label>

            <label className="terms-check">
              <input
                type="checkbox"
                checked={!!g.terms}
                onChange={(e) => setGuest({ terms: e.target.checked })}
              />
              <span>
                {t("I accept the")}{" "}
                <span className="link-inline" onClick={(e) => { e.preventDefault(); openModal("terms"); }}>
                  {t("Terms and Conditions")}
                </span>
              </span>
            </label>
            {termsErr && (
              <div className="err-msg" style={{ color: "var(--danger)", fontSize: 11.5 }}>
                {t("You must accept the terms to continue")}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 14 }}>
              <Icon name="lock" /> {t("CONFIRM BOOKING")}
            </button>
          </form>
        </div>

        <aside className="sidebar">
          <ReservationSummary hideBook />
        </aside>
      </div>
    </BookingShell>
  );
}
