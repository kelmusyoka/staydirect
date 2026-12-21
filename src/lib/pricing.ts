/* ============================================================================
   Staydirect — pricing / tax / currency engine
   Pure, dependency-free functions. This is the money math; it is unit-tested in
   pricing.test.ts and owned centrally so screen code never re-implements it.

   Model (from the spec; the sample receipt numbers don't reconcile, so we
   compute, not transcribe):
     roomsSubtotal = sum(nightlyRate * nights) per room
     promoDiscount = round(roomsSubtotal * promoPercent / 100)
     subtotal      = roomsSubtotal - promoDiscount + extrasSubtotal
     serviceCharge = flat (config) when there are rooms, else 0
     vat           = round(vatPercent/100 * (subtotal + serviceCharge))
     total         = subtotal + serviceCharge + vat
     deposit       = round(total / 2)
   ============================================================================ */

import type {
  Cart,
  CurrencyCode,
  PriceBreakdown,
  Property,
  RatePlan,
  Residency,
  Extra,
} from "@/types";

/* ---- dates (timezone-safe; all dates are local calendar days) ----------- */

export function parseISODate(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = parseISODate(checkIn);
  const b = parseISODate(checkOut);
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86_400_000));
}

export function addDays(iso: string, n: number): string {
  return toISODate(new Date(parseISODate(iso).getTime() + n * 86_400_000));
}

/* ---- rates & currency --------------------------------------------------- */

export function ratePrice(rp: RatePlan, residency: Residency): number {
  return residency === "resident" ? rp.residentPrice : rp.nonResidentPrice;
}

/** Format an amount held in the property's base currency (KES) for display. */
export function formatMoney(
  amountKes: number,
  currency: CurrencyCode,
  fx: Record<CurrencyCode, number>,
): string {
  const value = amountKes * (fx[currency] ?? 1);
  const num = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return `${currency} ${num}`;
}

/* ---- the engine --------------------------------------------------------- */

export interface PricingInputs {
  nights: number;
  /** nightly rate per cart room, already resolved for residency */
  roomNightlyRates: number[];
  /** line total per extra (unitPrice * qty) */
  extraLineTotals: number[];
  /** 0..100, applied to the rooms subtotal only */
  promoPercent: number;
  vatPercent: number;
  /** flat charge applied once when there are rooms */
  serviceCharge: number;
}

export function computeBreakdown(i: PricingInputs): PriceBreakdown {
  const nights = Math.max(1, i.nights);
  const roomsSubtotal = i.roomNightlyRates.reduce((s, r) => s + r * nights, 0);
  const extrasSubtotal = i.extraLineTotals.reduce((s, e) => s + e, 0);
  const promoDiscount = Math.round((roomsSubtotal * clampPct(i.promoPercent)) / 100);
  const subtotal = roomsSubtotal - promoDiscount + extrasSubtotal;
  const hasRooms = i.roomNightlyRates.length > 0;
  const serviceCharge = hasRooms ? i.serviceCharge : 0;
  const vat = Math.round((clampPct(i.vatPercent) / 100) * (subtotal + serviceCharge));
  const total = subtotal + serviceCharge + vat;
  return {
    nights,
    roomsSubtotal,
    extrasSubtotal,
    promoDiscount,
    subtotal,
    serviceCharge,
    vat,
    total,
    deposit: Math.round(total / 2),
  };
}

function clampPct(p: number): number {
  if (!Number.isFinite(p) || p < 0) return 0;
  return p > 100 ? 100 : p;
}

/* ---- convenience: price a whole cart ------------------------------------ */

export interface CartPricingData {
  ratePlans: RatePlan[];
  extras: Extra[];
}

/**
 * Resolve a cart into a full price breakdown using property tax config and the
 * catalogue of rate plans / extras. Screen code calls this (via the store), not
 * computeBreakdown directly.
 */
export function priceCart(
  cart: Cart,
  property: Property,
  data: CartPricingData,
): PriceBreakdown {
  const nights = nightsBetween(cart.checkIn, cart.checkOut);
  const rateById = new Map(data.ratePlans.map((r) => [r.id, r]));
  const extraById = new Map(data.extras.map((e) => [e.id, e]));

  const roomNightlyRates = cart.rooms.map((room) => {
    const rp = rateById.get(room.ratePlanId);
    return rp ? ratePrice(rp, cart.residency) : 0;
  });

  const extraLineTotals = cart.extras
    .filter((e) => e.qty > 0)
    .map((e) => {
      const ex = extraById.get(e.extraId);
      return ex ? ex.unitPrice * e.qty : 0;
    });

  return computeBreakdown({
    nights,
    roomNightlyRates,
    extraLineTotals,
    promoPercent: cart.promo ? cart.promo.percent : 0,
    vatPercent: property.taxes.vatPercent,
    serviceCharge: property.taxes.serviceCharge,
  });
}
