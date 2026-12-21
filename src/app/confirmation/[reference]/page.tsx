"use client";

import { useParams, useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { property } from "@/data";
import { useCart } from "@/lib/store";
import { useHasHydrated } from "@/components/store-hydration";
import { money } from "@/lib/money";
import { fmtDateLong } from "@/lib/format-date";
import { BookingShell } from "@/components/booking/booking-shell";

export default function ConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const ref = String(params.reference);
  const hydrated = useHasHydrated();
  const b = useCart((s) => s.lastBooking);
  const currency = useCart((s) => s.currency);

  if (!hydrated) return null;

  if (!b || (ref && b.reference !== ref)) {
    return (
      <BookingShell hideBottom>
        <div className="empty-state">
          <h2>No booking found</h2>
          <p>Start a new reservation.</p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 12 }}
            onClick={() => router.push("/rooms")}
          >
            Browse rooms
          </button>
        </div>
      </BookingShell>
    );
  }

  const a = b.amounts;
  const m = (n: number) => money(n, currency);

  return (
    <BookingShell hideBottom>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <div className="confirm-logo">
          <div className="wordmark">
            Enashipai<small>Resort &amp; Spa</small>
          </div>
        </div>

        <div className="success-panel">
          <div className="success-badge">
            <Icon name="confetti" />
          </div>
          <h2>Thank you for your booking!</h2>
          <p className="meta" style={{ fontSize: 14 }}>
            Your reservation has been confirmed and we look forward to hosting you.
          </p>
          <div className="booking-meta-card">
            <div className="bm-cell">
              <span className="icon-circle">
                <Icon name="fileText" />
              </span>
              <div>
                <div className="bm-label">Booking Number</div>
                <div className="bm-value">{b.reference}</div>
              </div>
            </div>
            <div className="bm-cell">
              <span className="icon-circle">
                <Icon name="calendar" />
              </span>
              <div>
                <div className="bm-label">Booking Dates</div>
                <div className="bm-value">
                  {fmtDateLong(b.checkIn)} – {fmtDateLong(b.checkOut)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card card-pad" style={{ marginTop: 22 }}>
          <div className="section-title">
            <Icon name="fileText" cls="text-brand" /> BOOKING SUMMARY
          </div>
          <table className="receipt-table">
            <thead>
              <tr>
                <th>Room Details</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {b.rooms.map((r, i) => (
                <tr key={`r${i}`}>
                  <td>
                    <div className="ic-cell">
                      <Icon name="bed" cls="text-brand" /> {r.name} × {r.nights} Night
                      {r.nights > 1 ? "s" : ""} / {r.meal}
                    </div>
                  </td>
                  <td>{m(r.amount)}</td>
                </tr>
              ))}
              <tr>
                <td>
                  <div className="ic-cell">
                    <Icon name="users" cls="text-brand" /> Guests
                  </div>
                </td>
                <td>
                  {b.guests} Guest{b.guests > 1 ? "s" : ""}
                </td>
              </tr>
              {b.extras.map((e, i) => (
                <tr key={`e${i}`}>
                  <td>
                    <div className="ic-cell">
                      <Icon name="sparkles" cls="text-brand" /> {e.name} × {e.qty}
                    </div>
                  </td>
                  <td>{m(e.amount)}</td>
                </tr>
              ))}
              <tr>
                <td>Sub Total</td>
                <td>{m(a.subtotal)}</td>
              </tr>
              <tr>
                <td>Service Charge</td>
                <td>{m(a.serviceCharge)}</td>
              </tr>
              <tr>
                <td>Total VAT ({property.taxes.vatPercent}%)</td>
                <td>{m(a.vat)}</td>
              </tr>
              <tr className="total-row">
                <td>Total</td>
                <td>{m(a.total)}</td>
              </tr>
              <tr>
                <td>Status</td>
                <td>
                  {b.paymentOption === "deposit_50" ? (
                    <>
                      <span className="pill pill-success">Deposit paid</span>{" "}
                      <span className="pill pill-danger">Balance due {m(a.balance)}</span>
                    </>
                  ) : (
                    <span className="pill pill-success">
                      <Icon name="check" /> Paid
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td>Mode Of Payment</td>
                <td>{b.paymentMethod === "mpesa" ? "M-Pesa" : "Card"}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="action-bar no-print">
          <button type="button" className="btn btn-outline" onClick={() => router.push("/rooms")}>
            <Icon name="chevLeft" /> Return to site
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Icon name="printer" /> Print this receipt
          </button>
        </div>

        <div className="share-panel no-print">
          <strong>Share this with friends</strong>
          <div className="meta">Let your friends know you made a booking online</div>
          <div className="share-icons">
            <a title="Share on X">
              <Icon name="xSocial" />
            </a>
            <a title="Share on Instagram">
              <Icon name="instagram" />
            </a>
            <a title="Share on Facebook">
              <Icon name="facebook" />
            </a>
          </div>
        </div>

        <div className="confirm-footer">
          <div>
            <Icon name="heart" cls="text-brand" /> We look forward to welcoming you to {property.name}.
          </div>
          <div className="script-line">Thank you for choosing us!</div>
        </div>
      </div>
    </BookingShell>
  );
}
