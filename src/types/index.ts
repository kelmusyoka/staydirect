/* ============================================================================
   Staydirect — domain model (the frozen contract)
   Every screen, store and service reads/writes these shapes. Changing them is an
   architecture decision; do it here first, then let dependents follow.
   ============================================================================ */

export type MealPlan = "RO" | "BB" | "HB" | "FB";
export type Policy = "flexible" | "non_refundable";
export type Residency = "resident" | "non_resident";
export type CurrencyCode = "KES" | "USD";
export type Locale = "en" | "sw" | "fr" | "de" | "it" | "es";
export type PaymentOption = "deposit_50" | "full";
export type PaymentMethod = "mpesa" | "card";
export type PurposeOfVisit = "Leisure" | "Business";
export type BookingStatus = "Confirmed" | "Cancelled";

/** A hotel. Everything brand-specific lives here so the engine is white-label. */
export interface Property {
  id: string;
  name: string;
  logoUrl: string | null;
  websiteUrl: string;
  brandColor: string;
  currency: CurrencyCode;
  location: string;
  /** display-only FX; charging always happens in `currency` */
  fx: Record<CurrencyCode, number>;
  taxes: { vatPercent: number; serviceCharge: number };
  policies: { cancellation: string; terms: string };
}

export interface AmenityGroup {
  group: string;
  /** lucide icon name */
  icon: string;
  items: string[];
}

export interface RoomType {
  id: string;
  propertyId: string;
  name: string;
  description: string;
  images: string[];
  maxAdults: number;
  maxChildren: number;
  /** total sellable rooms of this type */
  inventory: number;
  amenities: AmenityGroup[];
}

export interface RatePlan {
  id: string;
  roomTypeId: string;
  mealPlan: MealPlan;
  mealPlanLabel: string;
  inclusions: string[];
  policy: Policy;
  /** human label, e.g. "24 Jul" */
  freeCancellationUntil?: string;
  residentPrice: number;
  nonResidentPrice: number;
  /** struck-through "was" price */
  originalPrice?: number | null;
  /** e.g. "15% Discount" */
  discountLabel?: string | null;
  bestValue?: boolean;
}

export interface Extra {
  id: string;
  propertyId: string;
  name: string;
  sublabel: string;
  description: string;
  image: string;
  unitPrice: number;
  maxQty: number;
  popular?: boolean;
}

export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  discountPercent: number;
  image: string;
  validFrom: string;
  validTo: string;
  /** null = applies to all rate plans */
  eligibleRatePlanIds: string[] | null;
}

export interface PromoCode {
  percent: number;
  label: string;
}

export interface AppliedPromo {
  code: string;
  percent: number;
  label: string;
}

/* ---- cart --------------------------------------------------------------- */

export interface CartRoom {
  uid: string;
  roomTypeId: string;
  ratePlanId: string;
  adults: number;
  children: number;
}

export interface CartExtra {
  extraId: string;
  qty: number;
}

export interface Cart {
  propertyId: string;
  checkIn: string; // ISO yyyy-mm-dd
  checkOut: string; // ISO yyyy-mm-dd
  residency: Residency;
  currency: CurrencyCode;
  promo: AppliedPromo | null;
  rooms: CartRoom[];
  extras: CartExtra[];
}

/* ---- booking ------------------------------------------------------------ */

export interface GuestDetails {
  firstName: string;
  lastName: string;
  email: string;
  confirmEmail: string;
  nationality: string;
  phone: string;
  residencyProof: string;
  gender: string;
  arrivalTime: string;
  special?: string;
  purpose: PurposeOfVisit;
}

export interface BookedFor {
  name: string;
  email: string;
  phone: string;
}

export interface PriceBreakdown {
  nights: number;
  roomsSubtotal: number;
  extrasSubtotal: number;
  promoDiscount: number;
  subtotal: number;
  serviceCharge: number;
  vat: number;
  total: number;
  deposit: number;
}

export interface Booking {
  reference: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: Array<{ name: string; meal: string; nights: number; amount: number }>;
  extras: Array<{ name: string; qty: number; amount: number }>;
  amounts: {
    subtotal: number;
    serviceCharge: number;
    vat: number;
    total: number;
    paid: number;
    balance: number;
  };
  paymentOption: PaymentOption;
  paymentMethod: PaymentMethod;
  status: string;
  guest?: GuestDetails;
}

/** An existing booking for the Modify-Booking lookup. */
export interface ExistingBooking {
  reference: string;
  email: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  roomSummary: string;
  policy: Policy;
  status: BookingStatus;
  /* Optional details used by the Modify flows (change dates / rooms, refund). */
  roomTypeId?: string;
  mealPlan?: MealPlan;
  rooms?: number;
  adults?: number;
  children?: number;
  phone?: string;
  specialRequests?: string;
}
