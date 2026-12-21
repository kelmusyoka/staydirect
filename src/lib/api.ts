/* ============================================================================
   Staydirect — service layer (the single swap point)
   Every screen reads data through `api`. The bodies currently read the bundled
   mock data; replace each with a `fetch()` to a real PMS / channel-manager and
   the rest of the app is unchanged. Methods are async on purpose so Server
   Components can `await` them and the swap is drop-in.
   ============================================================================ */

import { bookings, offers, promoCodes, property } from "@/data/property";
import { extras, ratePlans, roomTypes } from "@/data/catalogue";
import type {
  ExistingBooking,
  Extra,
  Offer,
  PromoCode,
  Property,
  RatePlan,
  RoomType,
} from "@/types";

/** tiny async wrapper so the mock mimics a network call */
const resolve = <T>(value: T): Promise<T> => Promise.resolve(value);

export const api = {
  getProperty: (): Promise<Property> => resolve(property),

  getRoomTypes: (): Promise<RoomType[]> => resolve(roomTypes),

  getRoomType: (id: string): Promise<RoomType | null> =>
    resolve(roomTypes.find((r) => r.id === id) ?? null),

  getRatePlans: (roomTypeId?: string): Promise<RatePlan[]> =>
    resolve(roomTypeId ? ratePlans.filter((r) => r.roomTypeId === roomTypeId) : ratePlans),

  getRatePlan: (id: string): Promise<RatePlan | null> =>
    resolve(ratePlans.find((r) => r.id === id) ?? null),

  getExtras: (): Promise<Extra[]> => resolve(extras),

  getExtra: (id: string): Promise<Extra | null> =>
    resolve(extras.find((e) => e.id === id) ?? null),

  getOffers: (): Promise<Offer[]> => resolve(offers),

  validatePromo: (code: string): Promise<PromoCode | null> =>
    resolve(promoCodes[(code ?? "").trim().toUpperCase()] ?? null),

  findBooking: (reference: string, email: string): Promise<ExistingBooking | null> =>
    resolve(
      bookings.find(
        (b) =>
          b.reference.toLowerCase() === (reference ?? "").trim().toLowerCase() &&
          b.email.toLowerCase() === (email ?? "").trim().toLowerCase(),
      ) ?? null,
    ),
};

export type Api = typeof api;
