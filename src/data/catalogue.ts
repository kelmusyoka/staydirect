/* ============================================================================
   Staydirect — room / rate / extra catalogue (mock)
   Swap this (and property.ts) for a real PMS/channel-manager behind lib/api.ts.
   ============================================================================ */

import type { AmenityGroup, Extra, MealPlan, RatePlan, RoomType } from "@/types";

const img = (seed: string, w = 900, h = 650) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

const INCLUSIONS: Record<MealPlan, string[]> = {
  RO: ["Accommodation"],
  BB: ["Accommodation | Breakfast"],
  HB: ["Accommodation | Dinner | Breakfast", "*Inclusive of a soft drink"],
  FB: ["Accommodation | Dinner | Lunch | Breakfast", "*Inclusive of a soft drink"],
};

export const MEAL_LABEL: Record<MealPlan, string> = {
  RO: "Bed Only",
  BB: "Bed & Breakfast",
  HB: "Half Board",
  FB: "Full Board",
};

const AMENITIES: AmenityGroup[] = [
  { group: "Comfort", icon: "BedDouble", items: ["Tea/Coffee maker", "In-room safe", "Housekeeping", "Dressing Mirror"] },
  { group: "Dining & Entertainment", icon: "Utensils", items: ["Bar & Restaurant", "Soft drinks", "Flat screen TV", "Telephone"] },
  { group: "In-room Amenities", icon: "Wine", items: ["Bar counter", "Mini refrigerator", "Bathroom", "Bathtub"] },
  { group: "Services", icon: "ConciergeBell", items: ["Air conditioning", "Towels", "Mosquito Net", "24 hour room service"] },
  { group: "Essentials", icon: "Sparkles", items: ["Air conditioning", "Towels", "Mosquito Net", "24 hour room service"] },
  { group: "Connectivity", icon: "Wifi", items: ["Desk", "Telephone", "Balcony", "WIFI Access"] },
];

export const roomTypes: RoomType[] = [
  {
    id: "standard",
    propertyId: "enashipai",
    name: "Standard Room",
    maxAdults: 2,
    maxChildren: 1,
    inventory: 2,
    images: [img("standard-1"), img("standard-2"), img("standard-3"), img("standard-4")],
    description:
      "Our Standard Rooms are a calm, contemporary retreat finished in warm earth tones that echo the surrounding Rift Valley. Each room opens onto a private balcony or terrace with garden views and comes with a plush king or twin configuration dressed in crisp linen.\n\n" +
      "Thoughtful touches — a well-stocked tea and coffee station, an in-room safe, a flat-screen TV and complimentary high-speed WIFI — make it an easy base whether you are here to unwind by the lake or explore Hell's Gate and Crescent Island.\n\n" +
      "The en-suite bathroom features a rain shower, a deep bathtub and locally made amenities, while nightly housekeeping and 24-hour room service keep everything effortless.",
    amenities: AMENITIES,
  },
  {
    id: "deluxe",
    propertyId: "enashipai",
    name: "Deluxe Room",
    maxAdults: 2,
    maxChildren: 2,
    inventory: 6,
    images: [img("deluxe-1"), img("deluxe-2"), img("deluxe-3"), img("deluxe-4")],
    description:
      "Generously proportioned and bathed in natural light, the Deluxe Room adds extra space, a seating nook and elevated garden or pool views to everything our Standard Rooms offer.\n\n" +
      "A spacious marble bathroom with a separate bathtub and rain shower, a mini refrigerator and a private balcony make it a favourite for couples and small families looking for a little more room to spread out.\n\n" +
      "Air conditioning, blackout drapery and a pillow menu ensure a restful night after a day on the water or in the spa.",
    amenities: AMENITIES,
  },
  {
    id: "superior",
    propertyId: "enashipai",
    name: "Superior Room",
    maxAdults: 3,
    maxChildren: 2,
    inventory: 2,
    images: [img("superior-1"), img("superior-2"), img("superior-3"), img("superior-4")],
    description:
      "The Superior Room is our most expansive accommodation — a refined suite-style space with a dedicated lounge area, premium furnishings and the best views on the estate, stretching over manicured gardens toward Lake Naivasha.\n\n" +
      "Sleeping up to three adults, it pairs a sumptuous bathroom with twin vanities, a soaking tub and a walk-in rain shower with a private balcony perfect for sundowners.\n\n" +
      "Guests enjoy priority spa booking, an enhanced minibar and the full suite of in-room comforts, from climate control to 24-hour room service.",
    amenities: AMENITIES,
  },
];

let _rid = 0;
function rate(roomTypeId: string, meal: MealPlan, opts: Partial<RatePlan>): RatePlan {
  _rid += 1;
  return {
    id: `${roomTypeId}-${meal.toLowerCase()}-${_rid}`,
    roomTypeId,
    mealPlan: meal,
    mealPlanLabel: MEAL_LABEL[meal],
    inclusions: INCLUSIONS[meal],
    policy: "flexible",
    freeCancellationUntil: "24 Jul",
    residentPrice: 0,
    nonResidentPrice: 0,
    originalPrice: null,
    discountLabel: null,
    bestValue: false,
    ...opts,
  };
}

export const ratePlans: RatePlan[] = [
  // Standard
  rate("standard", "BB", { nonResidentPrice: 18000, residentPrice: 12000 }),
  rate("standard", "HB", { policy: "non_refundable", nonResidentPrice: 22000, residentPrice: 15000, originalPrice: 27000, bestValue: true }),
  rate("standard", "FB", { nonResidentPrice: 28000, residentPrice: 20000, originalPrice: 33000, discountLabel: "15% Discount" }),
  // Deluxe
  rate("deluxe", "BB", { nonResidentPrice: 25000, residentPrice: 17000 }),
  rate("deluxe", "HB", { nonResidentPrice: 30000, residentPrice: 21000 }),
  rate("deluxe", "FB", { policy: "non_refundable", nonResidentPrice: 34000, residentPrice: 24000, originalPrice: 39000, bestValue: true }),
  // Superior
  rate("superior", "BB", { nonResidentPrice: 32000, residentPrice: 22000 }),
  rate("superior", "HB", { policy: "non_refundable", nonResidentPrice: 38000, residentPrice: 27000, originalPrice: 43000, bestValue: true }),
  rate("superior", "FB", { nonResidentPrice: 44000, residentPrice: 31000, originalPrice: 50000, discountLabel: "12% Discount" }),
];

export const extras: Extra[] = [
  {
    id: "boat-rides",
    propertyId: "enashipai",
    name: "Boat Rides",
    sublabel: "Boat Rides (Max 7 pax)",
    description:
      "Glide across Lake Naivasha on a guided boat ride and get up close to hippos, fish eagles and the lake's famous birdlife. A local favourite.",
    image: img("boat-rides", 500, 400),
    unitPrice: 5000,
    maxQty: 7,
    popular: true,
  },
  {
    id: "spa-treatment",
    propertyId: "enashipai",
    name: "Signature Spa Treatment",
    sublabel: "60-minute treatment (per person)",
    description:
      "Unwind with a 60-minute signature massage at our award-winning Orkidie Spa, using locally sourced oils and botanicals.",
    image: img("spa-treat", 500, 400),
    unitPrice: 8000,
    maxQty: 4,
    popular: false,
  },
  {
    id: "airport-transfer",
    propertyId: "enashipai",
    name: "Airport Transfer",
    sublabel: "One-way, private vehicle",
    description:
      "Travel in comfort with a private one-way transfer between the resort and Nairobi's airports or the city centre.",
    image: img("airport-car", 500, 400),
    unitPrice: 3500,
    maxQty: 3,
    popular: false,
  },
];
