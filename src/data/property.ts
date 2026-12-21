/* ============================================================================
   Staydirect — property config + offers/promos/existing-bookings (mock)
   Re-brand for another property by editing this object.
   ============================================================================ */

import type { ExistingBooking, Offer, Property, PromoCode } from "@/types";

const img = (seed: string, w = 700, h = 500) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const property: Property = {
  id: "enashipai",
  name: "Enashipai Resort & Spa",
  logoUrl: null,
  websiteUrl: "https://www.enashipai.com",
  brandColor: "#7A2A30",
  currency: "KES",
  location: "Naivasha, Kenya",
  fx: { KES: 1, USD: 0.0077 },
  taxes: { vatPercent: 16, serviceCharge: 500 },
  policies: {
    cancellation:
      "Flexible rates may be cancelled free of charge up to 24 hours before the check-in date; cancellations after that, or no-shows, are charged the first night. Non-refundable rates cannot be cancelled, amended or refunded once booked. All times are local (EAT, GMT+3).",
    terms:
      "By completing this reservation you agree to Enashipai Resort & Spa's booking terms. Check-in is from 14:00 and check-out is by 10:00. A valid ID or passport is required at check-in. Resident rates require proof of East African residency or citizenship on arrival. Rates are quoted per room per night and are inclusive of applicable government taxes unless stated otherwise. The hotel reserves the right to pre-authorise the card provided for incidentals.",
  },
};

export const offers: Offer[] = [
  {
    id: "aug-getaway",
    title: "August Getaway Offer!",
    subtitle: "Discount!",
    discountPercent: 20,
    image: img("getaway-lake"),
    validFrom: "2026-08-01",
    validTo: "2026-08-31",
    eligibleRatePlanIds: null,
  },
];

export const promoCodes: Record<string, PromoCode> = {
  GETAWAY20: { percent: 20, label: "August Getaway – 20% off" },
  WELCOME10: { percent: 10, label: "Welcome – 10% off" },
};

export const bookings: ExistingBooking[] = [
  {
    reference: "3554-999687",
    email: "guest@example.com",
    guestName: "Amara Njoroge",
    checkIn: "2027-02-10",
    checkOut: "2027-02-16",
    roomSummary: "Superior Room × 1 · Bed & Breakfast",
    policy: "flexible",
    status: "Confirmed",
    roomTypeId: "superior",
    mealPlan: "BB",
    rooms: 1,
    adults: 2,
    children: 0,
    phone: "+254 712 345 678",
  },
];
