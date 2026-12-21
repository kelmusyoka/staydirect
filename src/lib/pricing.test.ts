import { describe, it, expect } from "vitest";
import {
  nightsBetween,
  toISODate,
  parseISODate,
  addDays,
  ratePrice,
  formatMoney,
  computeBreakdown,
  priceCart,
} from "./pricing";
import type { Cart, Property, RatePlan, Extra } from "@/types";

describe("date helpers", () => {
  it("counts whole nights", () => {
    expect(nightsBetween("2026-12-26", "2026-12-27")).toBe(1);
    expect(nightsBetween("2026-12-26", "2026-12-30")).toBe(4);
  });

  it("never returns less than 1 night", () => {
    expect(nightsBetween("2026-12-26", "2026-12-26")).toBe(1);
    expect(nightsBetween("2026-12-27", "2026-12-26")).toBe(1);
  });

  it("round-trips a local date without timezone drift", () => {
    // regression: toISOString() shifted the day back in +offset zones
    expect(toISODate(parseISODate("2026-12-28"))).toBe("2026-12-28");
    expect(addDays("2026-12-28", 1)).toBe("2026-12-29");
    expect(addDays("2026-12-01", -1)).toBe("2026-11-30");
  });
});

describe("ratePrice", () => {
  const rp = {
    residentPrice: 12000,
    nonResidentPrice: 18000,
  } as RatePlan;

  it("picks the price for the residency", () => {
    expect(ratePrice(rp, "resident")).toBe(12000);
    expect(ratePrice(rp, "non_resident")).toBe(18000);
  });
});

describe("formatMoney", () => {
  const fx = { KES: 1, USD: 0.0077 };
  it("formats KES with thousands + 2 decimals", () => {
    expect(formatMoney(25000, "KES", fx)).toBe("KES 25,000.00");
  });
  it("converts for display only in USD", () => {
    expect(formatMoney(25000, "USD", fx)).toBe("USD 192.50");
  });
});

describe("computeBreakdown", () => {
  const base = { vatPercent: 16, serviceCharge: 500 };

  it("prices one room + one extra correctly (the canonical case)", () => {
    const b = computeBreakdown({
      nights: 1,
      roomNightlyRates: [18000],
      extraLineTotals: [5000],
      promoPercent: 0,
      ...base,
    });
    expect(b.roomsSubtotal).toBe(18000);
    expect(b.extrasSubtotal).toBe(5000);
    expect(b.subtotal).toBe(23000);
    expect(b.serviceCharge).toBe(500);
    expect(b.vat).toBe(3760); // 16% of 23500
    expect(b.total).toBe(27260);
    expect(b.deposit).toBe(13630);
  });

  it("multiplies by nights and rooms", () => {
    const b = computeBreakdown({
      nights: 3,
      roomNightlyRates: [18000, 25000],
      extraLineTotals: [],
      promoPercent: 0,
      ...base,
    });
    expect(b.roomsSubtotal).toBe((18000 + 25000) * 3);
    expect(b.nights).toBe(3);
  });

  it("applies promo discount to the rooms subtotal only", () => {
    const b = computeBreakdown({
      nights: 1,
      roomNightlyRates: [20000],
      extraLineTotals: [5000],
      promoPercent: 20,
      ...base,
    });
    expect(b.promoDiscount).toBe(4000); // 20% of 20000, not of extras
    expect(b.subtotal).toBe(20000 - 4000 + 5000); // 21000
    expect(b.vat).toBe(Math.round(0.16 * (21000 + 500)));
    expect(b.total).toBe(21000 + 500 + b.vat);
  });

  it("charges no service fee when there are no rooms", () => {
    const b = computeBreakdown({
      nights: 1,
      roomNightlyRates: [],
      extraLineTotals: [5000],
      promoPercent: 0,
      ...base,
    });
    expect(b.serviceCharge).toBe(0);
    expect(b.vat).toBe(Math.round(0.16 * 5000));
    expect(b.total).toBe(5000 + b.vat);
  });

  it("deposit is half the total, rounded", () => {
    const b = computeBreakdown({
      nights: 1,
      roomNightlyRates: [15000],
      extraLineTotals: [],
      promoPercent: 0,
      ...base,
    });
    expect(b.deposit).toBe(Math.round(b.total / 2));
  });

  it("clamps absurd promo/vat values", () => {
    const b = computeBreakdown({
      nights: 1,
      roomNightlyRates: [10000],
      extraLineTotals: [],
      promoPercent: 999,
      vatPercent: -5,
      serviceCharge: 0,
    });
    expect(b.promoDiscount).toBe(10000); // clamped to 100%
    expect(b.vat).toBe(0); // clamped to 0%
  });
});

describe("priceCart", () => {
  const property = {
    taxes: { vatPercent: 16, serviceCharge: 500 },
  } as Property;

  const ratePlans: RatePlan[] = [
    { id: "r1", residentPrice: 12000, nonResidentPrice: 18000 } as RatePlan,
  ];
  const extras: Extra[] = [{ id: "e1", unitPrice: 5000 } as Extra];

  const cart: Cart = {
    propertyId: "p",
    checkIn: "2026-12-26",
    checkOut: "2026-12-27",
    residency: "non_resident",
    currency: "KES",
    promo: null,
    rooms: [{ uid: "a", roomTypeId: "rt", ratePlanId: "r1", adults: 2, children: 0 }],
    extras: [{ extraId: "e1", qty: 1 }],
  };

  it("resolves a cart to the same canonical total", () => {
    const b = priceCart(cart, property, { ratePlans, extras });
    expect(b.total).toBe(27260);
  });

  it("re-prices for residents", () => {
    const b = priceCart({ ...cart, residency: "resident" }, property, { ratePlans, extras });
    expect(b.roomsSubtotal).toBe(12000);
  });
});
