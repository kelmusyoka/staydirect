# Staydirect Booking Engine — clickable prototype

A responsive, white-label **hotel booking engine** prototype. The demo property is
**Enashipai Resort & Spa** (Naivasha, Kenya), but everything hotel-specific lives
in config/data, so the same engine re-brands for any property.

This is a **self-contained HTML/CSS/JS prototype** — no build step, no framework.
It implements the full 5-step guest flow plus the Modify-Booking modal, in both
desktop (two-column + sticky summary) and mobile (single column + sticky bottom
bar) layouts, with real click-through navigation and a live cart.

## Run it

Because the app loads `js/data.js` and `js/app.js` as separate files, open it
through a tiny local web server (opening `index.html` directly via `file://`
works in most browsers, but a server is the reliable path):

```bash
cd /Users/m5pro/Documents/Projects/Staydirect
python3 -m http.server 4173
```

Then visit **http://127.0.0.1:4173/**. Any static server (`npx serve`, VS Code
Live Server, etc.) works too.

## The flow / routes

Navigation is hash-based and deep-linkable:

| Screen | Route | Notes |
|---|---|---|
| 1. Rooms & Rates | `#/rooms` | Landing / search results, residency toggle, cart |
| 2. Room Details | `#/room/<id>` | Gallery, description, amenities, mini-widget |
| 3. Enhance Your Stay | `#/extras` | Optional add-ons |
| 4. Booking Details | `#/checkout` | Guest form, payment option, mocked payment |
| 5. Confirmation | `#/confirmation/<ref>` | Printable receipt |

**Modify Your Booking** opens as a modal from the header (desktop) or the sticky
bottom bar (mobile). Demo lookup: reference `3554-999687`, email
`guest@example.com`.

Happy path to try: pick dates → **Add Room** → adjust guests → **Book Now** →
add/skip extras → fill the form → **Confirm Booking** → pay (M-Pesa or card,
both mocked) → receipt → **Print**.

## Where to change things

| You want to change… | Edit |
|---|---|
| Property name, logo, website, **brand colour**, currency, FX, VAT %, service charge, policies | `js/data.js` → `property` |
| Rooms, descriptions, images, occupancy, inventory, amenities | `js/data.js` → `roomTypes` |
| Rate plans, meal plans, prices (resident / non-resident), cancellation policy, discounts | `js/data.js` → `ratePlans` |
| Extras / add-ons | `js/data.js` → `extras` |
| Promotional offer | `js/data.js` → `offers` |
| Valid promo codes | `js/data.js` → `promoCodes` |
| Existing bookings (Modify lookup) | `js/data.js` → `bookings` |
| Design tokens (colours, radius, shadow, fonts) | `css/styles.css` → `:root` variables |

The brand colour is applied at runtime from `property.brandColor`, so changing
that one value re-themes every button, accent and banner. All other tokens are
CSS variables in `:root`.

### Swapping the mock data for a real API

`js/app.js` reads **everything** through a thin service layer called `api`
(top of the file). Each method currently reads from `window.STAYDIRECT_DATA`;
replace the bodies with `fetch()` calls to a real PMS / channel-manager and the
screens keep working unchanged:

```js
getRoomTypes: () => DATA.roomTypes,          // → fetch('/api/rooms')
validatePromo: (code) => DATA.promoCodes[…], // → fetch('/api/promo/'+code)
findBooking:  (ref, email) => …              // → fetch('/api/booking?…')
```

## Business rules implemented

- Price = nightly rate × nights × rooms; nights derived from check-in/out.
- Residency toggle (Resident / Non-Resident) re-prices every rate and is saved
  in the cart; resident bookings ask for proof of residency.
- Totals: subtotal (rooms − promo discount + extras) + service charge + VAT
  (16%, computed from config — not hard-coded). 50% deposit option computed from
  the total.
- Currency switch (KES / USD) is **display-only** via a configurable FX rate;
  charging always happens in the property currency.
- `Only N left` shown when inventory ≤ 3; **Add Room** disabled once the cart
  holds all remaining inventory.
- Occupancy steppers respect each room's max adults/children (adults ≥ 1).
- Promo codes validate against mock codes and discount eligible room rates.
- Book Now / Continue disabled when the cart is empty.
- Cart persists to `sessionStorage`, so a refresh keeps your selection.

## Payments

The payment step is **mocked** — no real calls. A provider interface stubs
**M-Pesa** (STK-push prompt) and **card** (Visa / Mastercard / AMEX). "Pay"
simply advances to the confirmation and logs a mock confirmation email to the
console.

## Accessibility & responsive

- Semantic markup, labelled inputs, focus rings (via `:focus-within`), alt text
  on images, keyboard-operable controls, print-friendly receipt CSS.
- Breakpoints: desktop ≥ 1024px (content + 360px sticky sidebar),
  tablet 768–1023px (sidebar drops below), mobile < 768px (pill search summary,
  single column, sticky bottom bar, full-screen modal sheets).

## Files

```
index.html        # shell: loads fonts, CSS, data.js, app.js
css/styles.css    # design tokens (:root vars) + all components
js/data.js        # property config + mock data (the only file to edit to re-brand)
js/app.js         # router, cart state, service layer (api), screen renderers, modals
```

## Notes / next steps

The header's Montserrat font and the placeholder room photos (picsum.photos) load
from the web; everything else is local. To take this to production, port it to the
Next.js + TypeScript stack (shadcn/ui, react-day-picker, React Hook Form + Zod,
Zustand) and point the `api` layer at a live PMS.
