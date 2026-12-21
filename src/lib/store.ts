/* ============================================================================
   Staydirect — booking cart store (Zustand, persisted to sessionStorage)
   The single source of truth for the guest's in-progress booking. Screens read
   state and call actions; pricing is derived via getBreakdown() so the money
   math lives in one place (lib/pricing).
   ============================================================================ */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { property, ratePlans, extras as extrasCatalogue, roomTypes } from "@/data";
import { addDays, nightsBetween, priceCart, ratePrice, toISODate } from "@/lib/pricing";
import type {
  AppliedPromo,
  BookedFor,
  Booking,
  Cart,
  CartExtra,
  CartRoom,
  CurrencyCode,
  GuestDetails,
  Locale,
  PaymentMethod,
  PaymentOption,
  PriceBreakdown,
  Residency,
} from "@/types";

const todayISO = () => toISODate(new Date());
const uid = () => "r" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);

interface SearchRoom {
  adults: number;
  children: number;
}

interface CartState {
  // search / stay
  checkIn: string;
  checkOut: string;
  residency: Residency;
  currency: CurrencyCode;
  locale: Locale;
  promo: AppliedPromo | null;
  search: { rooms: SearchRoom[] };
  // cart
  rooms: CartRoom[];
  extras: CartExtra[];
  // guest / payment
  guest: Partial<GuestDetails> & { terms?: boolean };
  bookedFor: BookedFor | null;
  paymentOption: PaymentOption;
  paymentMethod: PaymentMethod;
  lastBooking: Booking | null;

  // actions ----------------------------------------------------------------
  setDates: (checkIn: string, checkOut: string) => void;
  setResidency: (r: Residency) => void;
  setCurrency: (c: CurrencyCode) => void;
  toggleCurrency: () => void;
  setLocale: (l: Locale) => void;
  applyPromo: (p: AppliedPromo) => void;
  clearPromo: () => void;
  setSearchRooms: (rooms: SearchRoom[]) => void;

  addRoom: (roomTypeId: string, ratePlanId: string) => void;
  removeRoom: (uid: string) => void;
  setOccupancy: (uid: string, adults: number, children: number) => void;
  setExtraQty: (extraId: string, qty: number) => void;

  setGuest: (patch: Partial<GuestDetails> & { terms?: boolean }) => void;
  setBookedFor: (b: BookedFor | null) => void;
  setPaymentOption: (o: PaymentOption) => void;
  setPaymentMethod: (m: PaymentMethod) => void;
  setLastBooking: (b: Booking | null) => void;
  reset: () => void;

  // selectors ---------------------------------------------------------------
  getCart: () => Cart;
  getBreakdown: () => PriceBreakdown;
  roomCount: () => number;
  guestCount: () => number;
  remainingInventory: (roomTypeId: string) => number;
}

const initial = () => ({
  checkIn: addDays(todayISO(), 7),
  checkOut: addDays(todayISO(), 8),
  residency: "resident" as Residency,
  currency: "KES" as CurrencyCode,
  locale: "en" as Locale,
  promo: null as AppliedPromo | null,
  search: { rooms: [{ adults: 2, children: 0 }] },
  rooms: [] as CartRoom[],
  extras: [] as CartExtra[],
  guest: {} as Partial<GuestDetails> & { terms?: boolean },
  bookedFor: null as BookedFor | null,
  paymentOption: "full" as PaymentOption,
  paymentMethod: "mpesa" as PaymentMethod,
  lastBooking: null as Booking | null,
});

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      ...initial(),

      setDates: (checkIn, checkOut) => set({ checkIn, checkOut }),
      setResidency: (residency) =>
        set({ residency, currency: residency === "resident" ? "KES" : "USD" }),
      setCurrency: (currency) => set({ currency }),
      toggleCurrency: () => set((s) => ({ currency: s.currency === "KES" ? "USD" : "KES" })),
      setLocale: (locale) => set({ locale }),
      applyPromo: (promo) => set({ promo }),
      clearPromo: () => set({ promo: null }),
      setSearchRooms: (rooms) => set({ search: { rooms } }),

      addRoom: (roomTypeId, ratePlanId) => {
        const rt = roomTypes.find((r) => r.id === roomTypeId);
        if (!rt) return;
        if (get().remainingInventory(roomTypeId) <= 0) return;
        const room: CartRoom = {
          uid: uid(),
          roomTypeId,
          ratePlanId,
          adults: Math.min(2, rt.maxAdults),
          children: 0,
        };
        set((s) => ({ rooms: [...s.rooms, room] }));
      },

      removeRoom: (id) => set((s) => ({ rooms: s.rooms.filter((r) => r.uid !== id) })),

      setOccupancy: (id, adults, children) => {
        set((s) => ({
          rooms: s.rooms.map((r) => {
            if (r.uid !== id) return r;
            const rt = roomTypes.find((x) => x.id === r.roomTypeId);
            const maxA = rt?.maxAdults ?? 1;
            const maxC = rt?.maxChildren ?? 0;
            return {
              ...r,
              adults: Math.max(1, Math.min(maxA, adults)),
              children: Math.max(0, Math.min(maxC, children)),
            };
          }),
        }));
      },

      setExtraQty: (extraId, qty) => {
        const ex = extrasCatalogue.find((e) => e.id === extraId);
        const capped = Math.max(0, Math.min(ex?.maxQty ?? 0, qty));
        set((s) => {
          const others = s.extras.filter((e) => e.extraId !== extraId);
          return { extras: capped > 0 ? [...others, { extraId, qty: capped }] : others };
        });
      },

      setGuest: (patch) => set((s) => ({ guest: { ...s.guest, ...patch } })),
      setBookedFor: (bookedFor) => set({ bookedFor }),
      setPaymentOption: (paymentOption) => set({ paymentOption }),
      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
      setLastBooking: (lastBooking) => set({ lastBooking }),
      reset: () => set(initial()),

      getCart: () => {
        const s = get();
        return {
          propertyId: property.id,
          checkIn: s.checkIn,
          checkOut: s.checkOut,
          residency: s.residency,
          currency: s.currency,
          promo: s.promo,
          rooms: s.rooms,
          extras: s.extras,
        } satisfies Cart;
      },

      getBreakdown: () => priceCart(get().getCart(), property, { ratePlans, extras: extrasCatalogue }),

      roomCount: () => get().rooms.length,
      guestCount: () => get().rooms.reduce((a, r) => a + r.adults + r.children, 0),
      remainingInventory: (roomTypeId) => {
        const rt = roomTypes.find((r) => r.id === roomTypeId);
        const inCart = get().rooms.filter((r) => r.roomTypeId === roomTypeId).length;
        return (rt?.inventory ?? 0) - inCart;
      },
    }),
    {
      name: "staydirect-cart",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? sessionStorage : undefined!)),
      // only persist the booking data, not the derived selectors
      partialize: (s) => ({
        checkIn: s.checkIn,
        checkOut: s.checkOut,
        residency: s.residency,
        currency: s.currency,
        locale: s.locale,
        promo: s.promo,
        search: s.search,
        rooms: s.rooms,
        extras: s.extras,
        guest: s.guest,
        bookedFor: s.bookedFor,
        paymentOption: s.paymentOption,
        paymentMethod: s.paymentMethod,
        lastBooking: s.lastBooking,
      }),
      skipHydration: true,
    },
  ),
);

/** nightly price helper for display (resolves residency). */
export function roomNightly(ratePlanId: string, residency: Residency): number {
  const rp = ratePlans.find((r) => r.id === ratePlanId);
  return rp ? ratePrice(rp, residency) : 0;
}

export { nightsBetween };
