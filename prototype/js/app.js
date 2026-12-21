/* ============================================================================
   Staydirect Booking Engine — application
   Plain JS SPA: hash router, in-memory cart persisted to sessionStorage, a
   thin `api` service layer over the mock data, and render functions per screen.
   ============================================================================ */

(function () {
  "use strict";

  const DATA = window.STAYDIRECT_DATA;
  const P = DATA.property;

  /* ---------------------------------------------------------------- icons -- */
  const PATHS = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.6M18 20a4.8 4.8 0 0 0-2.5-4.2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    tag: '<path d="M20 12.5 12.5 20l-8-8V4h8l7.5 7.5a1.4 1.4 0 0 1 0 1Z"/><circle cx="8" cy="8" r="1.3"/>',
    chevDown: '<path d="m6 9 6 6 6-6"/>', chevUp: '<path d="m6 15 6-6 6 6"/>',
    chevRight: '<path d="m9 6 6 6-6 6"/>', chevLeft: '<path d="m15 6-6 6 6 6"/>',
    bed: '<path d="M3 7v12M3 13h18v6M21 13v-2a3 3 0 0 0-3-3H9v5"/><path d="M6.5 11h.01"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/>',
    phone: '<path d="M4 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 14l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 2 6a2 2 0 0 1 2-2Z"/>',
    flag: '<path d="M5 21V4M5 4h11l-1.5 3.5L16 11H5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-5.5"/>',
    percent: '<path d="m19 5-14 14"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 7 7 0 1 0 20 14.5Z"/>',
    bell: '<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6M9.5 20a2.5 2.5 0 0 0 5 0"/>',
    skip: '<path d="M5 5v14l8-7zM15 5v14M19 5v14"/>',
    printer: '<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
    arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><path d="M17 7h.01"/>',
    facebook: '<path d="M14 8h2V5h-2a3 3 0 0 0-3 3v2H9v3h2v6h3v-6h2.2l.8-3H14V8Z"/>',
    xSocial: '<path d="M4 4l16 16M20 4 4 20"/>',
    utensils: '<path d="M4 3v7a2 2 0 0 0 4 0V3M6 10v11M15 3c-1.5 1-2 3-2 5s1 3 2 3h1v10"/>',
    wine: '<path d="M8 3h8s.5 6-4 7c-4.5-1-4-7-4-7ZM12 10v7M8 21h8"/>',
    concierge: '<path d="M4 18h16M12 6a7 7 0 0 0-7 7v1h14v-1a7 7 0 0 0-7-7ZM12 6V4"/>',
    sparkles: '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6ZM18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/>',
    wifi: '<path d="M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10 10 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9.5h18"/>',
    smartphone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    fileText: '<path d="M6 2h8l4 4v16H6Z"/><path d="M14 2v4h4M9 13h6M9 17h6M9 9h2"/>',
    heart: '<path d="M12 20s-7-4.6-7-9.6A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 7 2.8c0 5-7 10.2-7 10.2Z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4"/>',
    shield: '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6Z"/>',
    confetti: '<path d="m5 19 4-12 6 6-10 6ZM14 4l1 2M18 3l-1 3M20 8l-3 .5M19 12l-2-1"/>',
  };
  function icon(name, cls) {
    return `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name] || ""}</svg>`;
  }

  /* ----------------------------------------------------------------- state - */
  const SKEY = "staydirect:v1";
  const defaultState = () => ({
    checkIn: "2026-12-26",
    checkOut: "2026-12-27",
    residency: "non_resident",
    currency: P.currency,
    search: { rooms: [{ adults: 2, children: 0 }] },
    promoInput: "",
    appliedPromo: null, // {code, percent, label}
    rooms: [], // {uid, roomTypeId, ratePlanId, adults, children}
    extras: [], // {extraId, qty}
    guest: {},
    bookedFor: null,
    paymentOption: "full", // 'deposit_50' | 'full'
    paymentMethod: "mpesa", // 'mpesa' | 'card'
    lastBooking: null,
  });

  let state;
  try {
    state = Object.assign(defaultState(), JSON.parse(sessionStorage.getItem(SKEY) || "{}"));
  } catch (e) { state = defaultState(); }

  const ui = {
    popover: null, // 'dest' | 'dates' | 'guests' | 'promo'
    modal: null, // 'modify' | 'policy' | 'terms' | 'lightbox' | 'payment' | 'msearch'
    carousel: {}, // roomTypeId -> index
    calMonth: firstOfMonth(state.checkIn),
    lightboxSrc: null,
    accordionOpen: false,
    modifyResult: undefined, // undefined=idle, null=not found, object=found
    detailAvailabilityChecked: {},
  };

  function save() { try { sessionStorage.setItem(SKEY, JSON.stringify(state)); } catch (e) {} }
  let _uid = 1;
  const uid = () => "r" + _uid++ + Date.now().toString(36).slice(-3);

  /* --------------------------------------------------------- service layer - */
  // Swap these for real API calls; everything else reads through `api`.
  const api = {
    getProperty: () => P,
    getRoomTypes: () => DATA.roomTypes,
    getRoomType: (id) => DATA.roomTypes.find((r) => r.id === id),
    getRatePlans: (roomTypeId) => DATA.ratePlans.filter((r) => r.roomTypeId === roomTypeId),
    getRatePlan: (id) => DATA.ratePlans.find((r) => r.id === id),
    getExtras: () => DATA.extras,
    getExtra: (id) => DATA.extras.find((e) => e.id === id),
    getOffers: () => DATA.offers,
    validatePromo: (code) => DATA.promoCodes[(code || "").trim().toUpperCase()] || null,
    findBooking: (ref, email) =>
      DATA.bookings.find(
        (b) => b.reference.toLowerCase() === (ref || "").trim().toLowerCase() &&
               b.email.toLowerCase() === (email || "").trim().toLowerCase()
      ) || null,
  };

  /* ------------------------------------------------------------- helpers --- */
  function firstOfMonth(iso) { const d = new Date(iso + "T00:00:00"); return new Date(d.getFullYear(), d.getMonth(), 1); }
  function parseISO(iso) { return new Date(iso + "T00:00:00"); }
  function toISO(d) {
    // Build a local-date ISO string (YYYY-MM-DD). Using toISOString() here would
    // convert to UTC and shift the date by a day in non-UTC timezones.
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  function nights() {
    const a = parseISO(state.checkIn), b = parseISO(state.checkOut);
    return Math.max(1, Math.round((b - a) / 86400000));
  }
  function fmtDate(iso, withYear) {
    const o = { weekday: "short", day: "2-digit", month: "short" };
    if (withYear) o.year = "numeric";
    return parseISO(iso).toLocaleDateString("en-GB", o);
  }
  function fmtDateLong(iso) { return parseISO(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  function money(kes) {
    const cur = state.currency;
    const val = kes * (P.fx[cur] || 1);
    const num = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);
    return `${cur} ${num}`;
  }
  function ratePrice(rp) { return state.residency === "resident" ? rp.residentPrice : rp.nonResidentPrice; }
  function remainingInventory(roomTypeId) {
    const rt = api.getRoomType(roomTypeId);
    const inCart = state.rooms.filter((r) => r.roomTypeId === roomTypeId).length;
    return rt.inventory - inCart;
  }

  function computeTotals() {
    const n = nights();
    let roomsSub = 0;
    state.rooms.forEach((r) => { roomsSub += ratePrice(api.getRatePlan(r.ratePlanId)) * n; });
    let extrasSub = 0;
    state.extras.forEach((e) => { extrasSub += api.getExtra(e.extraId).unitPrice * e.qty; });
    const promoPct = state.appliedPromo ? state.appliedPromo.percent : 0;
    const promoDiscount = Math.round((roomsSub * promoPct) / 100);
    const subtotal = roomsSub - promoDiscount + extrasSub;
    const hasItems = state.rooms.length > 0;
    const serviceCharge = hasItems ? P.taxes.serviceCharge : 0;
    const vat = Math.round((P.taxes.vatPercent / 100) * (subtotal + serviceCharge));
    const total = subtotal + serviceCharge + vat;
    return { n, roomsSub, extrasSub, promoDiscount, subtotal, serviceCharge, vat, total,
             deposit: Math.round(total / 2) };
  }
  const cartCount = () => state.rooms.length;
  const guestsCount = () => state.rooms.reduce((a, r) => a + r.adults + r.children, 0);

  function toast(msg) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* -------------------------------------------------------------- router --- */
  function currentRoute() {
    const h = location.hash.replace(/^#/, "") || "/rooms";
    const parts = h.split("/").filter(Boolean);
    return { name: parts[0] || "rooms", param: parts[1] || null };
  }
  function go(hash) { location.hash = hash; }

  /* =========================================================================
     HEADER
     ========================================================================= */
  function headerHTML() {
    const roomsN = state.search.rooms.length;
    const guestsN = state.search.rooms.reduce((a, r) => a + r.adults + r.children, 0);
    const dateLabel = `${fmtDate(state.checkIn)} – ${fmtDate(state.checkOut)}`;
    return `
    <header class="site-header">
      <div class="utility-row">
        <button class="utility-btn" data-action="noop">${icon("globe")} English ${icon("chevDown")}</button>
        <span class="utility-sep"></span>
        <button class="utility-btn" data-action="toggle-currency">${state.currency === "KES" ? "KES / USD" : "USD / KES"}</button>
        <span class="utility-sep"></span>
        <button class="utility-btn" data-action="open-modify">${icon("edit")} Modify Your Booking</button>
      </div>

      <div class="searchbar">
        <div class="search-field" data-action="popover" data-pop="dest" role="button" tabindex="0">
          <span class="sf-icon">${icon("pin")}</span>
          <span><span class="sf-label">Destination</span><br><span class="sf-value">${P.name}</span></span>
          <span class="sf-chev">${icon("chevDown")}</span>
          ${ui.popover === "dest" ? destPopover() : ""}
        </div>
        <div class="search-field" data-action="popover" data-pop="dates" role="button" tabindex="0">
          <span class="sf-icon">${icon("calendar")}</span>
          <span><span class="sf-label">Check-in – Check-out</span><br><span class="sf-value">${dateLabel}</span></span>
          <span class="sf-chev">${icon("chevDown")}</span>
          ${ui.popover === "dates" ? datesPopover() : ""}
        </div>
        <div class="search-field" data-action="popover" data-pop="guests" role="button" tabindex="0">
          <span class="sf-icon">${icon("users")}</span>
          <span><span class="sf-label">Room & Guests</span><br><span class="sf-value">${roomsN} room${roomsN > 1 ? "s" : ""}, ${guestsN} guest${guestsN > 1 ? "s" : ""}</span></span>
          <span class="sf-chev">${icon("chevDown")}</span>
          ${ui.popover === "guests" ? guestsPopover() : ""}
        </div>
        <div class="search-cta" style="position:relative;border-right:none;">
          <button class="btn btn-primary" data-action="check-availability">${icon("search")} Check Availability</button>
          <button class="promo-link" data-action="popover" data-pop="promo">${icon("tag")} ${state.appliedPromo ? "Promo: " + state.appliedPromo.code : "Have a promotion code?"}</button>
          ${ui.popover === "promo" ? promoPopover() : ""}
        </div>
      </div>

      <!-- mobile -->
      <div class="mobile-header">
        <button class="m-search-pill" data-action="open-msearch">
          ${icon("search", "text-brand")}
          <span class="mp-text">${fmtDateShort(state.checkIn)} – ${fmtDateShort(state.checkOut)} | ${roomsN} room ${guestsN} guest${guestsN > 1 ? "s" : ""}</span>
        </button>
      </div>
    </header>`;
  }
  function fmtDateShort(iso) { return parseISO(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }); }

  function destPopover() {
    return `<div class="popover" data-stop>
      <div class="meta" style="margin-bottom:8px;">SELECT PROPERTY</div>
      <label class="radio-card selected" style="margin-bottom:0;">
        <input type="radio" name="dest" checked> ${P.name} — ${P.location}
      </label>
    </div>`;
  }

  function datesPopover() {
    const m = ui.calMonth;
    return `<div class="popover" data-stop style="min-width:320px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <button class="round-back" style="width:32px;height:32px;" data-action="cal-prev">${icon("chevLeft")}</button>
        <strong>${m.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>
        <button class="round-back" style="width:32px;height:32px;" data-action="cal-next">${icon("chevRight")}</button>
      </div>
      ${calendarGrid(m)}
      <div class="meta" style="margin-top:8px;">Tap check-in, then check-out. Past dates are disabled.</div>
    </div>`;
  }
  function calendarGrid(month) {
    const y = month.getFullYear(), mo = month.getMonth();
    const first = new Date(y, mo, 1), startDow = (first.getDay() + 6) % 7; // Mon-first
    const daysIn = new Date(y, mo + 1, 0).getDate();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const ci = parseISO(state.checkIn), co = parseISO(state.checkOut);
    let cells = "";
    ["Mo","Tu","We","Th","Fr","Sa","Su"].forEach((d) => { cells += `<div class="meta" style="text-align:center;font-weight:700;">${d}</div>`; });
    for (let i = 0; i < startDow; i++) cells += "<div></div>";
    for (let day = 1; day <= daysIn; day++) {
      const d = new Date(y, mo, day); const iso = toISO(d);
      const past = d < today;
      const isCi = +d === +ci, isCo = +d === +co, between = d > ci && d < co;
      let bg = "transparent", color = past ? "#ccc" : "var(--text)";
      if (isCi || isCo) { bg = "var(--brand)"; color = "#fff"; }
      else if (between) { bg = "var(--brand-soft)"; color = "var(--brand)"; }
      cells += `<button data-action="${past ? "noop" : "cal-pick"}" data-iso="${iso}"
        style="border:none;border-radius:8px;padding:8px 0;font:inherit;font-weight:600;font-size:13px;
        background:${bg};color:${color};${past ? "cursor:not-allowed;" : "cursor:pointer;"}">${day}</button>`;
    }
    return `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;">${cells}</div>`;
  }

  function guestsPopover() {
    const rows = state.search.rooms.map((r, i) => `
      <div style="border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>Room ${i + 1}</strong>
          ${state.search.rooms.length > 1 ? `<button class="btn-remove" data-action="srm-remove" data-i="${i}">Remove</button>` : ""}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;">
          <span class="sg-label">Adults</span>${stepper("sa", i, r.adults, 1)}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;">
          <span class="sg-label">Children</span>${stepper("sc", i, r.children, 0)}
        </div>
      </div>`).join("");
    return `<div class="popover" data-stop style="min-width:280px;">
      ${rows}
      <button class="btn btn-outline btn-block" data-action="sroom-add">${icon("plus")} Add room</button>
    </div>`;
  }
  function stepper(kind, i, val, min) {
    return `<span class="stepper">
      <button data-action="step" data-kind="${kind}" data-i="${i}" data-dir="-1" ${val <= min ? "disabled" : ""}>${icon("minus")}</button>
      <span class="val">${val}</span>
      <button data-action="step" data-kind="${kind}" data-i="${i}" data-dir="1">${icon("plus")}</button>
    </span>`;
  }

  function promoPopover() {
    const appliedLine = state.appliedPromo
      ? `<div class="text-success meta" style="margin-top:8px;">${icon("checkCircle")} ${state.appliedPromo.label} applied</div>`
      : "";
    return `<div class="popover right" data-stop style="min-width:260px;">
      <div class="meta" style="margin-bottom:6px;">PROMOTION CODE</div>
      <div class="input-wrap"><input id="promoField" placeholder="e.g. GETAWAY20" value="${state.promoInput || ""}"></div>
      <button class="btn btn-primary btn-block" style="margin-top:8px;" data-action="apply-promo">Apply code</button>
      ${appliedLine}
      <div class="meta" style="margin-top:8px;">Try <strong>GETAWAY20</strong> or <strong>WELCOME10</strong></div>
    </div>`;
  }

  /* =========================================================================
     RESERVATION SUMMARY (shared sidebar card)
     ========================================================================= */
  function summaryCard(opts) {
    opts = opts || {};
    const t = computeTotals();
    const head = `<div class="summary-head">
      <div class="summary-hotel">${P.name}</div>
      <div class="summary-sub">Reservation Summary</div>
    </div>`;

    if (cartCount() === 0) {
      return `<div class="card card-pad">${head}
        <div class="summary-empty">
          <span class="icon-circle lg">${icon("bed")}</span>
          <div style="font-weight:700;">No room Selected</div>
          <div class="meta" style="margin-top:4px;">Add a room to see your summary.</div>
        </div>
      </div>`;
    }

    const dateStrip = `<div class="date-strip">
      <div><div class="ds-label">Check-in</div><div class="ds-date">${fmtDate(state.checkIn)}</div></div>
      <div class="ds-nights">${icon("moon")}<span>${t.n} Night${t.n > 1 ? "s" : ""}</span></div>
      <div><div class="ds-label">Check-out</div><div class="ds-date">${fmtDate(state.checkOut)}</div></div>
    </div>`;

    const roomLines = state.rooms.map((r) => {
      const rt = api.getRoomType(r.roomTypeId), rp = api.getRatePlan(r.ratePlanId);
      return `<div class="sum-line">
        <div><div class="sl-main">${rt.name} × 1</div><div class="sl-meta">${rp.mealPlanLabel} · ${r.adults} ad${r.children ? ", " + r.children + " ch" : ""}</div></div>
        <div>${money(ratePrice(rp) * t.n)}</div>
      </div>`;
    }).join("");

    const extraLines = state.extras.filter((e) => e.qty > 0).map((e) => {
      const ex = api.getExtra(e.extraId);
      return `<div class="sum-line"><div><div class="sl-main">${ex.name} × ${e.qty}</div></div><div>${money(ex.unitPrice * e.qty)}</div></div>`;
    }).join("");

    const promoLine = state.appliedPromo
      ? `<div class="sum-line text-success"><div class="sl-main">${icon("tag")} ${state.appliedPromo.code}</div><div>− ${money(t.promoDiscount)}</div></div>`
      : "";

    const bookBtn = opts.hideBook ? "" :
      `<button class="btn btn-outline btn-block" style="margin-top:14px;" data-action="${opts.bookAction || "go-extras"}" ${cartCount() === 0 ? "disabled" : ""}>${opts.bookLabel || "Book Now"}</button>`;

    return `<div class="card card-pad">${head}
      ${dateStrip}
      ${roomLines}
      ${extraLines}
      ${promoLine}
      <div class="sum-divider"></div>
      <div class="sum-total"><span>Total</span><span>${money(t.total)}</span></div>
      <div class="sum-total-note">* Price inclusive of all govt taxes</div>
      ${bookBtn}
    </div>`;
  }

  function offerCard() {
    const o = api.getOffers()[0];
    return `<div class="card offer-card">
      <img src="${o.image}" alt="${o.title}">
      <div class="offer-body">
        <strong style="font-size:16px;">${o.title}</strong>
        <div class="text-brand" style="font-weight:700;margin-top:4px;">${o.subtitle}</div>
        <div class="offer-big">${o.discountPercent}%</div>
        <button class="btn btn-outline btn-block" data-action="apply-offer" data-offer="${o.id}">Book Now</button>
      </div>
    </div>`;
  }

  /* =========================================================================
     MOBILE BOTTOM BAR
     ========================================================================= */
  function bottomBar(route) {
    if (route.name === "confirmation") return "";
    const t = computeTotals();
    if (cartCount() === 0) {
      return `<div class="bottom-bar"><button class="bb-modify" data-action="open-modify">${icon("edit")} Modify Your Booking</button></div>`;
    }
    let contAction = "go-extras", contLabel = "Continue";
    if (route.name === "extras") { contAction = "go-checkout"; }
    if (route.name === "checkout") { contAction = "submit-booking"; contLabel = "Confirm Booking"; }
    return `<div class="bottom-bar">
      <div class="bb-total"><div class="bb-label">Total (${cartCount()} room${cartCount() > 1 ? "s" : ""})</div><div class="bb-amt">${money(t.total)}</div></div>
      <button class="btn" data-action="${contAction}">${contLabel} ${icon("chevRight")}</button>
    </div>`;
  }

  /* =========================================================================
     SCREEN 1 — ROOMS & RATES
     ========================================================================= */
  function screenRooms() {
    const residency = `<div class="residency">
      <div class="residency-toggle">
        <button class="res-btn ${state.residency === "resident" ? "active" : ""}" data-action="set-residency" data-val="resident">Resident</button>
        <button class="res-btn ${state.residency === "non_resident" ? "active" : ""}" data-action="set-residency" data-val="non_resident">Non-Resident</button>
      </div>
      <div class="residency-note">${icon("info")} Proof of residency will be required upon check-in.</div>
    </div>`;

    const cards = api.getRoomTypes().map(roomCard).join("");

    return `<div class="layout">
      <div class="main">
        ${residency}
        ${cards}
      </div>
      <aside class="sidebar">
        ${summaryCard({ bookAction: "go-extras" })}
        ${offerCard()}
      </aside>
    </div>`;
  }

  function roomCard(rt) {
    const idx = ui.carousel[rt.id] || 0;
    const left = remainingInventory(rt.id);
    const availPill = rt.inventory <= 3 ? `<span class="pill pill-left">Only ${rt.inventory} left</span>` : "";

    const carousel = `<div class="carousel">
      <img src="${rt.images[idx]}" alt="${rt.name}">
      <button class="carousel-btn prev" data-action="carousel" data-room="${rt.id}" data-dir="-1">${icon("chevLeft")}</button>
      <button class="carousel-btn next" data-action="carousel" data-room="${rt.id}" data-dir="1">${icon("chevRight")}</button>
      <div class="carousel-dots">${rt.images.map((_, i) => `<span class="${i === idx ? "on" : ""}"></span>`).join("")}</div>
    </div>`;

    const ratePlans = api.getRatePlans(rt.id);
    // group by meal plan
    const groups = {};
    ratePlans.forEach((rp) => { (groups[rp.mealPlan] = groups[rp.mealPlan] || []).push(rp); });
    const rateBoxes = Object.keys(groups).map((mp) => {
      const rows = groups[mp].map((rp) => rateRow(rt, rp, left)).join("");
      return `<div class="mealplan-box">${rows}</div>`;
    }).join("");

    // cart rows for this room type
    const myRooms = state.rooms.filter((r) => r.roomTypeId === rt.id);
    const cartRows = myRooms.length ? `<div class="cart-rooms">
      ${myRooms.map((r, i) => cartRoomRow(r, i + 1, rt)).join("")}
    </div>` : "";

    return `<div class="card room-card">
      <div class="room-card-head">
        <h3 class="room-title">${rt.name}</h3>
        ${availPill}
      </div>
      <div class="room-grid">
        <div>
          ${carousel}
          <div class="occupancy">${icon("users", "text-brand")} Max Occupancy: ${rt.maxAdults} Adult${rt.maxAdults > 1 ? "s" : ""} & ${rt.maxChildren} Child${rt.maxChildren > 1 ? "ren" : ""}</div>
          <button class="btn pill-soft view-info" style="border:none;" data-action="go-room" data-room="${rt.id}">${icon("info")} View Room info ${icon("chevRight")}</button>
        </div>
        <div>${rateBoxes}</div>
      </div>
      ${cartRows}
    </div>`;
  }

  function rateRow(rt, rp, remainingLeft) {
    const price = ratePrice(rp);
    const old = rp.originalPrice ? `<div class="strike">${money(rp.originalPrice)}</div>` : "";
    const chips = [];
    if (rp.policy === "non_refundable") chips.push(`<span class="pill pill-danger chip">Non-refundable</span>`);
    if (rp.discountLabel) chips.push(`<span class="pill pill-soft chip">${icon("percent")} ${rp.discountLabel}</span>`);
    if (rp.originalPrice) chips.push(`<span class="pill pill-success chip">Save ${money(rp.originalPrice - price)}</span>`);

    let policyLine;
    if (rp.policy === "non_refundable") {
      policyLine = `<div class="policy-line">${icon("lock", "text-brand")} Best Value · No cancellation</div>`;
    } else if (rp.discountLabel) {
      policyLine = `<div class="policy-line">${icon("percent", "text-brand")} Free cancellation until ${rp.freeCancellationUntil}</div>`;
    } else {
      policyLine = `<div class="policy-line text-success">${icon("checkCircle")} Free cancellation until ${rp.freeCancellationUntil}</div>`;
    }

    const soldOut = remainingLeft <= 0;
    return `<div class="rate-row">
      <div>
        <div class="rate-meal">${rp.mealPlanLabel}</div>
        <div class="rate-incl">${rp.inclusions.join("<br>")}</div>
      </div>
      <div class="rate-policy">
        ${policyLine}
        <div class="chip-row" style="margin-top:8px;">${chips.join("")}</div>
      </div>
      <div class="rate-price">
        <div>
          ${old}
          <div class="price-now">${money(price)}</div>
          <div class="price-unit">${nights()} night${nights() > 1 ? "s" : ""}</div>
        </div>
        <button class="btn btn-outline" style="margin-top:10px;" data-action="add-room" data-room="${rt.id}" data-rate="${rp.id}" ${soldOut ? "disabled title='No more rooms available'" : ""}>${soldOut ? "Sold out" : "Add Room"}</button>
      </div>
    </div>`;
  }

  function cartRoomRow(r, n, rt) {
    const rp = api.getRatePlan(r.ratePlanId);
    const line = ratePrice(rp) * nights();
    return `<div class="cart-room-row">
      <span class="cart-room-label">Room ${n}</span>
      <span class="meta">${rp.mealPlanLabel}</span>
      <span class="stepper-group"><span class="sg-label">Adults</span>
        ${cartStepper("adults", r.uid, r.adults, 1, rt.maxAdults)}</span>
      <span class="stepper-group"><span class="sg-label">Children</span>
        ${cartStepper("children", r.uid, r.children, 0, rt.maxChildren)}</span>
      <span class="cart-room-price">${money(line)}</span>
      <button class="btn-remove" data-action="remove-room" data-uid="${r.uid}">Remove</button>
    </div>`;
  }
  function cartStepper(field, uid_, val, min, max) {
    return `<span class="stepper">
      <button data-action="cart-step" data-field="${field}" data-uid="${uid_}" data-dir="-1" ${val <= min ? "disabled" : ""}>${icon("minus")}</button>
      <span class="val">${val}</span>
      <button data-action="cart-step" data-field="${field}" data-uid="${uid_}" data-dir="1" ${val >= max ? "disabled" : ""}>${icon("plus")}</button>
    </span>`;
  }

  /* =========================================================================
     SCREEN 2 — ROOM DETAILS
     ========================================================================= */
  function screenRoom(roomId) {
    const rt = api.getRoomType(roomId);
    if (!rt) { go("#/rooms"); return ""; }
    const checked = ui.detailAvailabilityChecked[roomId];

    const gallery = `<div class="gallery">
      ${rt.images.concat(rt.images).slice(0, 6).map((src, i) =>
        `<img src="${src}" alt="${rt.name} photo ${i + 1}" data-action="lightbox" data-src="${src}">`).join("")}
    </div>`;

    const desc = rt.description.split("\n\n").map((p) => `<p>${p}</p>`).join("");

    const amenities = rt.amenities.map((g) => `
      <div class="card amenity-card">
        <span class="icon-circle">${icon(g.icon)}</span>
        <h4>${g.group}</h4>
        <div class="div"></div>
        <ul class="amenity-list">${g.items.map((it) => `<li>${icon("check")} ${it}</li>`).join("")}</ul>
      </div>`).join("");

    const sideCard = checked
      ? summaryCard({ bookAction: "go-extras" })
      : miniWidget(rt);

    return `<div>
      <div class="detail-top">
        <button class="round-back" data-action="go-rooms" aria-label="Back to rooms">${icon("arrowLeft")}</button>
        <h2 style="font-size:22px;">${rt.name}</h2>
      </div>
      ${gallery}
      <div class="layout" style="margin-top:20px;">
        <div class="main">
          <h2 style="font-size:26px;margin-bottom:12px;">${rt.name}</h2>
          ${desc}
          <div class="amenities-grid">${amenities}</div>
          <div class="card footer-links">
            <div class="footer-link"><div class="fl-title">Cancellation Policy</div><button class="fl-action" style="border:none;background:none;" data-action="open-policy">View Policy ${icon("chevRight")}</button></div>
            <div class="footer-link"><div class="fl-title">Terms &amp; Conditions</div><button class="fl-action" style="border:none;background:none;" data-action="open-terms">View terms ${icon("chevRight")}</button></div>
            <div class="footer-link"><div class="fl-title">All Rooms</div><button class="fl-action" style="border:none;background:none;" data-action="go-rooms">View all rooms ${icon("chevRight")}</button></div>
          </div>
        </div>
        <aside class="sidebar">
          ${sideCard}
          ${checked ? "" : rateListForRoom(rt)}
        </aside>
      </div>
    </div>`;
  }

  function miniWidget(rt) {
    return `<div class="card card-pad mini-widget">
      <h4 style="margin-bottom:14px;">Check availability</h4>
      <div class="mw-field">${icon("calendar", "text-brand")}<span style="flex:1;"><span class="sf-label">Check-In</span><br><span class="sf-value">${fmtDate(state.checkIn)}</span></span></div>
      <div class="mw-field">${icon("calendar", "text-brand")}<span style="flex:1;"><span class="sf-label">Check-Out</span><br><span class="sf-value">${fmtDate(state.checkOut)}</span></span></div>
      <div class="mw-field">${icon("users", "text-brand")}<span style="flex:1;"><span class="sf-label">Occupancy</span><br><span class="sf-value">1 room | ${state.search.rooms[0].adults} guest${state.search.rooms[0].adults > 1 ? "s" : ""}</span></span></div>
      <div class="mw-field">${icon("utensils", "text-brand")}<select id="mwMeal"><option value="">Select Meal Plan</option>${api.getRatePlans(rt.id).map((rp) => `<option value="${rp.id}">${rp.mealPlanLabel}</option>`).join("")}</select></div>
      <button class="btn pill-soft btn-block" style="border:none;margin-bottom:10px;" data-action="popover" data-pop="promo">${icon("tag")} Have a promotion code?</button>
      <button class="btn btn-outline btn-block" data-action="detail-check" data-room="${rt.id}">Check Availability</button>
    </div>`;
  }
  function rateListForRoom(rt) {
    return `<div class="card card-pad" style="margin-top:16px;">
      <div class="meta" style="margin-bottom:8px;">AVAILABLE RATES</div>
      ${api.getRatePlans(rt.id).map((rp) => {
        const soldOut = remainingInventory(rt.id) <= 0;
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px dashed var(--border);">
          <div><div style="font-weight:700;font-size:13.5px;">${rp.mealPlanLabel}</div><div class="price-unit">${money(ratePrice(rp))} / night</div></div>
          <button class="btn btn-outline" style="padding:8px 12px;" data-action="add-room" data-room="${rt.id}" data-rate="${rp.id}" ${soldOut ? "disabled" : ""}>Add</button>
        </div>`;
      }).join("")}
    </div>`;
  }

  /* =========================================================================
     SCREEN 3 — ENHANCE YOUR STAY (extras)
     ========================================================================= */
  function screenExtras() {
    const banner = `<div class="banner">
      <span class="banner-icon">${icon("bell")}</span>
      <div><h2>ENHANCE YOUR STAY</h2><p>We're happy to offer a few extra perks to help enhance your stay. These items can be added to your reservation during the booking process.</p></div>
      <button class="btn" data-action="go-checkout">SKIP THIS STEP ${icon("skip")}</button>
    </div>`;

    const cards = api.getExtras().map((ex) => {
      const line = state.extras.find((e) => e.extraId === ex.id);
      const qty = line ? line.qty : 0;
      const tag = ex.popular ? `<span class="pill pill-soft chip">★ POPULAR</span>` : "";
      return `<div class="card extra-card">
        <img src="${ex.image}" alt="${ex.name}">
        <div class="extra-body">
          ${tag}
          <h3 style="font-size:18px;margin:6px 0 4px;">${ex.name}</h3>
          <p class="meta" style="font-size:13px;">${ex.description}</p>
          <div class="meta" style="font-weight:700;margin-top:6px;">${ex.sublabel}</div>
          <div class="extra-foot">
            <div><strong>${money(ex.unitPrice)}</strong> <span class="price-unit">/ inclusive of all govt taxes</span></div>
            <div style="display:flex;align-items:center;gap:14px;">
              ${extraStepper(ex, qty)}
              <strong style="min-width:96px;text-align:right;">${money(ex.unitPrice * qty)}</strong>
            </div>
          </div>
        </div>
      </div>`;
    }).join("");

    return `<div>
      ${banner}
      <div class="layout">
        <div class="main">${cards}</div>
        <aside class="sidebar">${summaryCard({ bookAction: "go-checkout" })}</aside>
      </div>
    </div>`;
  }
  function extraStepper(ex, qty) {
    return `<span class="stepper">
      <button data-action="extra-step" data-extra="${ex.id}" data-dir="-1" ${qty <= 0 ? "disabled" : ""}>${icon("minus")}</button>
      <span class="val">${qty}</span>
      <button data-action="extra-step" data-extra="${ex.id}" data-dir="1" ${qty >= ex.maxQty ? "disabled" : ""}>${icon("plus")}</button>
    </span>`;
  }

  /* =========================================================================
     SCREEN 4 — BOOKING DETAILS
     ========================================================================= */
  function screenCheckout() {
    if (cartCount() === 0) { toast("Add a room first"); go("#/rooms"); return ""; }
    const t = computeTotals();
    const g = state.guest || {};
    const field = (name, label, opts) => {
      opts = opts || {};
      const req = opts.required ? '<span class="req">*</span>' : "";
      const ic = icon(opts.icon || "user");
      let control;
      if (opts.type === "select") {
        control = `<select name="${name}" data-field>${opts.options.map((o) => `<option value="${o.v}" ${g[name] === o.v ? "selected" : ""}>${o.t}</option>`).join("")}</select>`;
      } else if (opts.type === "textarea") {
        control = `<textarea name="${name}" data-field placeholder="${opts.ph || ""}">${g[name] || ""}</textarea>`;
      } else {
        control = `<input type="${opts.type || "text"}" name="${name}" data-field value="${g[name] || ""}" placeholder="${opts.ph || ""}">`;
      }
      return `<div class="field ${opts.full ? "full" : ""}" data-fieldwrap="${name}">
        <label>${label} ${req}</label>
        <div class="input-wrap">${ic}${control}</div>
        <div class="err-msg">${opts.err || "This field is required"}</div>
      </div>`;
    };

    const nationalities = ["Kenya","Uganda","Tanzania","Rwanda","United Kingdom","United States","Germany","India","South Africa","Other"]
      .map((c) => ({ v: c, t: c }));

    const form = `<form id="bookingForm" class="card card-pad" novalidate>
      <div class="section-title">${icon("user", "text-brand")} PERSONAL INFORMATION</div>
      <div class="form-grid">
        ${field("firstName","First Name",{icon:"user",required:true,ph:"First name"})}
        ${field("lastName","Last Name",{icon:"user",required:true,ph:"Last name"})}
        ${field("email","Email Address",{icon:"mail",required:true,type:"email",ph:"you@example.com",err:"Enter a valid email"})}
        ${field("confirmEmail","Confirm Email",{icon:"mail",required:true,type:"email",ph:"Re-enter email",err:"Emails must match"})}
        ${field("nationality","Nationality",{icon:"flag",required:true,type:"select",options:[{v:"",t:"Select nationality"}].concat(nationalities)})}
        ${field("phone","Phone Number",{icon:"phone",required:true,ph:"e.g +254 723 ***",err:"Enter a valid phone"})}
        ${field("residencyProof","Proof of residency",{icon:"shield",required:true,ph:"Passport number or ID number"})}
        ${field("gender","Gender",{icon:"user",required:true,type:"select",options:[{v:"",t:"Select gender"},{v:"Female",t:"Female"},{v:"Male",t:"Male"},{v:"Other",t:"Prefer not to say"}]})}
        ${field("arrivalTime","Arrival Time",{icon:"clock",required:true,type:"time"})}
        ${field("special","Special Requests",{icon:"edit",type:"textarea",ph:"e.g Early arrival, Baby Cot, Twin room, dietary requirements, etc."})}
        <div class="field full">
          <label>Purpose of Visit <span class="req">*</span></label>
          <div class="radio-row" data-fieldwrap="purpose">
            <label class="radio-card ${g.purpose === "Leisure" ? "selected" : ""}"><input type="radio" name="purpose" value="Leisure" ${g.purpose === "Leisure" ? "checked" : ""}> Leisure</label>
            <label class="radio-card ${g.purpose === "Business" ? "selected" : ""}"><input type="radio" name="purpose" value="Business" ${g.purpose === "Business" ? "checked" : ""}> Business</label>
          </div>
          <div class="err-msg">Please select a purpose</div>
        </div>
      </div>

      <div class="accordion ${ui.accordionOpen ? "open" : ""}">
        <button type="button" class="accordion-head" data-action="toggle-accordion">BOOKING FOR SOMEONE ELSE? <span class="acc-chev">${icon("chevDown")}</span></button>
        <div class="accordion-body">
          <div class="form-grid">
            <div class="field"><label>Guest Name</label><div class="input-wrap">${icon("user")}<input name="bfName" value="${(state.bookedFor||{}).name||""}" placeholder="Guest full name"></div></div>
            <div class="field"><label>Guest Email</label><div class="input-wrap">${icon("mail")}<input name="bfEmail" value="${(state.bookedFor||{}).email||""}" placeholder="guest@example.com"></div></div>
            <div class="field full"><label>Guest Phone</label><div class="input-wrap">${icon("phone")}<input name="bfPhone" value="${(state.bookedFor||{}).phone||""}" placeholder="e.g +254 ..."></div></div>
          </div>
        </div>
      </div>

      <div class="section-title" style="margin-top:8px;">${icon("card", "text-brand")} PAYMENT OPTION</div>
      <label class="pay-option ${state.paymentOption === "deposit_50" ? "selected" : ""}">
        <span class="po-left"><input type="radio" name="payopt" value="deposit_50" data-action="set-payopt" ${state.paymentOption === "deposit_50" ? "checked" : ""}>
          <span><strong>50% Deposit</strong><div class="pay-sub">Pay half now, balance on arrival</div></span></span>
        <span class="po-amt">${money(t.deposit)}</span>
      </label>
      <label class="pay-option ${state.paymentOption === "full" ? "selected" : ""}">
        <span class="po-left"><input type="radio" name="payopt" value="full" data-action="set-payopt" ${state.paymentOption === "full" ? "checked" : ""}>
          <span><strong>Pay full amount now to secure your reservation</strong><div class="pay-sub">Pay securely using Visa, Master Card, AMEX or Mobile Money</div></span></span>
        <span class="po-amt">${money(t.total)}</span>
      </label>

      <label class="terms-check">
        <input type="checkbox" name="terms" ${g.terms ? "checked" : ""}>
        <span>I accept the <span class="link-inline" data-action="open-terms">Terms and Conditions</span></span>
      </label>
      <div class="err-msg" id="termsErr" style="color:var(--danger);font-size:11.5px;display:none;">You must accept the terms to continue</div>

      <button type="submit" class="btn btn-primary btn-lg btn-block" style="margin-top:14px;" data-action="submit-booking">${icon("lock")} CONFIRM BOOKING</button>
    </form>`;

    const banner = `<div class="banner">
      <span class="banner-icon">${icon("fileText")}</span>
      <div><h2>BOOKING DETAILS</h2><p>We need your personal details to complete the booking. Kindly fill in the form below and confirm your room, guests and dates are correct, then click "Confirm Booking".</p></div>
    </div>`;

    return `<div>
      ${banner}
      <div class="layout">
        <div class="main">${form}</div>
        <aside class="sidebar">${summaryCard({ hideBook: true })}</aside>
      </div>
    </div>`;
  }

  /* =========================================================================
     SCREEN 5 — CONFIRMATION
     ========================================================================= */
  function screenConfirmation(ref) {
    const b = state.lastBooking;
    if (!b || (ref && b.reference !== ref)) {
      return `<div class="empty-state"><h2>No booking found</h2><p>Start a new reservation.</p><button class="btn btn-primary" data-action="go-rooms" style="margin-top:12px;">Browse rooms</button></div>`;
    }
    const a = b.amounts;
    const statusChip = b.paymentOption === "deposit_50"
      ? `<span class="pill pill-success">Deposit paid</span> <span class="pill pill-danger">Balance due ${money(a.balance)}</span>`
      : `<span class="pill pill-success">${icon("check")} Paid</span>`;

    const roomRows = b.rooms.map((r) => `<tr><td><div class="ic-cell">${icon("bed", "text-brand")} ${r.name} × ${r.nights} Night${r.nights > 1 ? "s" : ""} / ${r.meal}</div></td><td>${money(r.amount)}</td></tr>`).join("");
    const extraRows = b.extras.map((e) => `<tr><td><div class="ic-cell">${icon("sparkles", "text-brand")} ${e.name} × ${e.qty}</div></td><td>${money(e.amount)}</td></tr>`).join("");

    return `<div style="max-width:820px;margin:0 auto;">
      <div class="confirm-logo"><div class="wordmark">Enashipai<small>Resort &amp; Spa</small></div></div>

      <div class="success-panel">
        <div class="success-badge">${icon("confetti")}</div>
        <h2>Thank you for your booking!</h2>
        <p class="meta" style="font-size:14px;">Your reservation has been confirmed and we look forward to hosting you.</p>
        <div class="booking-meta-card">
          <div class="bm-cell"><span class="icon-circle">${icon("fileText")}</span><div><div class="bm-label">Booking Number</div><div class="bm-value">${b.reference}</div></div></div>
          <div class="bm-cell"><span class="icon-circle">${icon("calendar")}</span><div><div class="bm-label">Booking Dates</div><div class="bm-value">${fmtDateLong(b.checkIn)} – ${fmtDateLong(b.checkOut)}</div></div></div>
        </div>
      </div>

      <div class="card card-pad" style="margin-top:22px;">
        <div class="section-title">${icon("fileText", "text-brand")} BOOKING SUMMARY</div>
        <table class="receipt-table">
          <thead><tr><th>Room Details</th><th>Amount</th></tr></thead>
          <tbody>
            ${roomRows}
            <tr><td><div class="ic-cell">${icon("users", "text-brand")} Guests</div></td><td>${b.guests} Guest${b.guests > 1 ? "s" : ""}</td></tr>
            ${extraRows}
            <tr><td>Sub Total</td><td>${money(a.subtotal)}</td></tr>
            <tr><td>Service Charge</td><td>${money(a.serviceCharge)}</td></tr>
            <tr><td>Total VAT (${P.taxes.vatPercent}%)</td><td>${money(a.vat)}</td></tr>
            <tr class="total-row"><td>Total</td><td>${money(a.total)}</td></tr>
            <tr><td>Status</td><td>${statusChip}</td></tr>
            <tr><td>Mode Of Payment</td><td>${b.paymentMethod === "mpesa" ? "M-Pesa" : "Card"}</td></tr>
          </tbody>
        </table>
      </div>

      <div class="action-bar no-print">
        <button class="btn btn-outline" data-action="return-site">${icon("chevLeft")} Return to site</button>
        <button class="btn btn-primary" data-action="print-receipt">${icon("printer")} Print this receipt</button>
      </div>

      <div class="share-panel no-print">
        <strong>Share this with friends</strong>
        <div class="meta">Let your friends know you made a booking online</div>
        <div class="share-icons">
          <a data-action="noop" title="Share on X">${icon("xSocial")}</a>
          <a data-action="noop" title="Share on Instagram">${icon("instagram")}</a>
          <a data-action="noop" title="Share on Facebook">${icon("facebook")}</a>
        </div>
      </div>

      <div class="confirm-footer">
        <div>${icon("heart", "text-brand")} We look forward to welcoming you to ${P.name}.</div>
        <div class="script-line">Thank you for choosing us!</div>
      </div>
    </div>`;
  }

  /* =========================================================================
     MODALS
     ========================================================================= */
  function modalLayer() {
    if (!ui.modal) return "";
    let inner = "";
    if (ui.modal === "modify") inner = modifyModal();
    else if (ui.modal === "policy") inner = textModal("Cancellation Policy", P.policies.cancellation);
    else if (ui.modal === "terms") inner = textModal("Terms & Conditions", P.policies.terms);
    else if (ui.modal === "lightbox") inner = `<img class="lightbox-img" src="${ui.lightboxSrc}" alt="Room photo">`;
    else if (ui.modal === "payment") inner = paymentModal();
    else if (ui.modal === "msearch") inner = mobileSearchModal();
    return `<div class="overlay open" data-action="overlay-close">${inner}</div>`;
  }

  function textModal(title, body) {
    return `<div class="modal" data-stop>
      <div class="modal-head-pink"><div><h3>${title}</h3></div><button class="modal-close" data-action="close-modal">${icon("x")}</button></div>
      <div class="modal-body"><p class="meta" style="font-size:13.5px;line-height:1.7;">${body}</p></div>
    </div>`;
  }

  function modifyModal() {
    let resultBlock = "";
    if (ui.modifyResult === null) {
      resultBlock = `<div class="info-note" style="background:var(--danger-bg);border-color:#f3c6bf;"><span class="note-ic text-danger">${icon("info")}</span><span>We couldn't find a booking with those details. Check your reference and email, then try again.</span></div>`;
    } else if (ui.modifyResult) {
      const r = ui.modifyResult;
      resultBlock = `<div class="found-booking">
        <strong>${r.guestName}</strong> <span class="pill pill-success chip">${r.status}</span>
        <div class="meta" style="margin-top:6px;">Ref ${r.reference}</div>
        <div style="margin-top:8px;font-size:13.5px;">${r.roomSummary}</div>
        <div class="meta">${fmtDateLong(r.checkIn)} – ${fmtDateLong(r.checkOut)}</div>
        <div class="found-actions">
          <button class="btn btn-outline" data-action="modify-action" data-kind="dates">${icon("calendar")} Change dates</button>
          <button class="btn btn-outline" data-action="modify-action" data-kind="guest">${icon("user")} Edit guest details</button>
          <button class="btn btn-outline" data-action="modify-action" data-kind="rooms">${icon("bed")} Change rooms</button>
          <button class="btn btn-ghost" data-action="modify-action" data-kind="cancel">${icon("x")} Cancel booking</button>
        </div>
      </div>`;
    }
    return `<div class="modal modal-wide" data-stop>
      <div class="modal-head-pink"><div><h3>Modify Your Existing Booking</h3><div class="mh-sub">No registration required</div></div>
        <button class="modal-close" data-action="close-modal">${icon("x")}</button></div>
      <div class="modal-body">
        <p style="font-size:13.5px;">Search for your booking using your <strong>booking reference</strong> and <strong>email address.</strong></p>
        <div class="field"><label>Booking Reference</label><div class="input-wrap">${icon("fileText")}<input id="mbRef" placeholder="e.g 3554-999687"></div></div>
        <div class="field" style="margin-top:12px;"><label>Your Email Address</label><div class="input-wrap">${icon("mail")}<input id="mbEmail" placeholder="you@example.com"></div></div>
        <div class="info-note"><span class="note-ic">${icon("info")}</span><span>You can change dates, edit guest details, change rooms, or cancel your booking.</span></div>
        <button class="btn btn-primary btn-lg btn-block" data-action="search-booking">${icon("search")} Search Booking</button>
        ${resultBlock}
        <div class="meta" style="margin-top:10px;">Demo booking: <strong>3554-999687</strong> / <strong>guest@example.com</strong></div>
      </div>
    </div>`;
  }

  function paymentModal() {
    const t = computeTotals();
    const amt = state.paymentOption === "deposit_50" ? t.deposit : t.total;
    const methodTabs = `<div class="radio-row" style="margin-bottom:16px;">
      <label class="radio-card ${state.paymentMethod === "mpesa" ? "selected" : ""}"><input type="radio" name="paymethod" value="mpesa" data-action="set-paymethod" ${state.paymentMethod === "mpesa" ? "checked" : ""}> ${icon("smartphone")} M-Pesa</label>
      <label class="radio-card ${state.paymentMethod === "card" ? "selected" : ""}"><input type="radio" name="paymethod" value="card" data-action="set-paymethod" ${state.paymentMethod === "card" ? "checked" : ""}> ${icon("card")} Card</label>
    </div>`;
    const body = state.paymentMethod === "mpesa"
      ? `<div class="field"><label>M-Pesa phone number</label><div class="input-wrap">${icon("smartphone")}<input id="payPhone" placeholder="e.g 0712 345 678" value="${state.guest.phone || ""}"></div></div>
         <div class="info-note"><span class="note-ic">${icon("info")}</span><span>An STK push will be sent to your phone. Enter your M-Pesa PIN to authorise the payment. <em>(Prototype — no real charge.)</em></span></div>`
      : `<div class="field"><label>Cardholder name</label><div class="input-wrap">${icon("user")}<input placeholder="Name on card"></div></div>
         <div class="field" style="margin-top:10px;"><label>Card number</label><div class="input-wrap">${icon("card")}<input placeholder="4111 1111 1111 1111" inputmode="numeric"></div></div>
         <div class="form-grid" style="margin-top:10px;">
           <div class="field"><label>Expiry</label><div class="input-wrap">${icon("calendar")}<input placeholder="MM/YY"></div></div>
           <div class="field"><label>CVC</label><div class="input-wrap">${icon("lock")}<input placeholder="123" inputmode="numeric"></div></div>
         </div>
         <div class="info-note"><span class="note-ic">${icon("info")}</span><span>Visa, Mastercard & AMEX accepted. <em>(Prototype — no real charge.)</em></span></div>`;
    return `<div class="modal" data-stop>
      <div class="modal-head-pink"><div><h3>Secure Payment</h3><div class="mh-sub">Amount due: <strong>${money(amt)}</strong></div></div>
        <button class="modal-close" data-action="close-modal">${icon("x")}</button></div>
      <div class="modal-body">
        ${methodTabs}
        ${body}
        <button class="btn btn-primary btn-lg btn-block" style="margin-top:8px;" data-action="pay-now">${icon("lock")} Pay ${money(amt)}</button>
      </div>
    </div>`;
  }

  function mobileSearchModal() {
    const m = ui.calMonth;
    const roomsN = state.search.rooms.length;
    const guestsN = state.search.rooms.reduce((a, r) => a + r.adults + r.children, 0);
    return `<div class="modal" data-stop>
      <div class="modal-head-pink"><div><h3>Search availability</h3></div><button class="modal-close" data-action="close-modal">${icon("x")}</button></div>
      <div class="modal-body">
        <div class="field"><label>Destination</label><div class="input-wrap">${icon("pin")}<input value="${P.name}" readonly></div></div>
        <div class="field" style="margin-top:12px;"><label>Dates</label>
          <div class="input-wrap" style="padding:10px 12px;">${icon("calendar")}<span style="font-weight:700;">${fmtDate(state.checkIn)} – ${fmtDate(state.checkOut)}</span></div>
        </div>
        <div style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <button class="round-back" style="width:30px;height:30px;" data-action="cal-prev">${icon("chevLeft")}</button>
            <strong>${m.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>
            <button class="round-back" style="width:30px;height:30px;" data-action="cal-next">${icon("chevRight")}</button>
          </div>
          ${calendarGrid(m)}
        </div>
        <div class="field" style="margin-top:14px;"><label>Rooms &amp; Guests</label></div>
        ${guestsPopover().replace('class="popover"', 'class=""').replace("data-stop", "")}
        <button class="btn pill-soft btn-block" style="border:none;margin:10px 0;" data-action="popover" data-pop="promo">${icon("tag")} Have a promotion code?</button>
        <button class="btn btn-primary btn-lg btn-block" data-action="check-availability">${icon("search")} Check Availability</button>
      </div>
    </div>`;
  }

  /* =========================================================================
     RENDER
     ========================================================================= */
  function render() {
    const route = currentRoute();
    let screen = "";
    if (route.name === "room") screen = screenRoom(route.param);
    else if (route.name === "extras") screen = cartCount() ? screenExtras() : (toast("Add a room first"), go("#/rooms"), "");
    else if (route.name === "checkout") screen = screenCheckout();
    else if (route.name === "confirmation") screen = screenConfirmation(route.param);
    else screen = screenRooms();

    document.getElementById("app").innerHTML =
      headerHTML() +
      `<main class="page"><div class="container">${screen}</div></main>` +
      bottomBar(route) +
      modalLayer();
    save();
  }

  /* =========================================================================
     EVENTS
     ========================================================================= */
  document.addEventListener("click", function (e) {
    const stop = e.target.closest("[data-stop]");
    const btn = e.target.closest("[data-action]");

    // close popovers when clicking outside
    if (!btn && !stop && ui.popover) { ui.popover = null; render(); return; }
    if (!btn) return;
    const a = btn.dataset.action;

    // A click inside an open popover or modal (data-stop) must not bubble up to
    // the field/overlay that would close it. The trigger itself sits outside the
    // data-stop region, so toggling/opening still works.
    if ((a === "popover" || a === "overlay-close") && e.target.closest("[data-stop]")) return;

    switch (a) {
      case "noop": e.preventDefault(); break;

      case "popover":
        e.preventDefault();
        ui.popover = ui.popover === btn.dataset.pop ? null : btn.dataset.pop;
        render(); break;

      case "toggle-currency":
        state.currency = state.currency === "KES" ? "USD" : "KES"; render(); break;

      case "set-residency":
        state.residency = btn.dataset.val; render(); break;

      /* ---- search bar ---- */
      case "cal-prev": ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() - 1, 1); render(); break;
      case "cal-next": ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + 1, 1); render(); break;
      case "cal-pick": {
        const iso = btn.dataset.iso;
        if (!state._picking || parseISO(iso) <= parseISO(state.checkIn)) {
          state.checkIn = iso; state.checkOut = toISO(new Date(parseISO(iso).getTime() + 86400000)); state._picking = true;
        } else {
          state.checkOut = iso; state._picking = false;
        }
        render(); break;
      }
      case "step": {
        const i = +btn.dataset.i, dir = +btn.dataset.dir, kind = btn.dataset.kind;
        const room = state.search.rooms[i];
        if (kind === "sa") room.adults = Math.max(1, room.adults + dir);
        if (kind === "sc") room.children = Math.max(0, room.children + dir);
        render(); break;
      }
      case "sroom-add": state.search.rooms.push({ adults: 2, children: 0 }); render(); break;
      case "srm-remove": state.search.rooms.splice(+btn.dataset.i, 1); render(); break;

      case "apply-promo": {
        const inp = document.getElementById("promoField");
        const code = inp ? inp.value : "";
        state.promoInput = code;
        const res = api.validatePromo(code);
        if (res) { state.appliedPromo = { code: code.trim().toUpperCase(), percent: res.percent, label: res.label }; toast("Promo applied: " + res.label); }
        else { state.appliedPromo = null; toast("Invalid promo code"); }
        render(); break;
      }
      case "apply-offer": {
        state.appliedPromo = { code: "GETAWAY20", percent: 20, label: "August Getaway – 20% off" };
        ui.popover = null; toast("August Getaway offer applied – 20% off"); render(); break;
      }
      case "check-availability": ui.popover = null; ui.modal = null; toast("Availability updated"); render(); break;

      /* ---- rooms ---- */
      case "carousel": {
        const id = btn.dataset.room, rt = api.getRoomType(id);
        const cur = ui.carousel[id] || 0;
        ui.carousel[id] = (cur + +btn.dataset.dir + rt.images.length) % rt.images.length;
        render(); break;
      }
      case "add-room": {
        const roomId = btn.dataset.room, rateId = btn.dataset.rate;
        if (remainingInventory(roomId) <= 0) { toast("No more rooms available"); break; }
        const rt = api.getRoomType(roomId);
        state.rooms.push({ uid: uid(), roomTypeId: roomId, ratePlanId: rateId,
          adults: Math.min(2, rt.maxAdults), children: 0 });
        toast(rt.name + " added"); render(); break;
      }
      case "remove-room": state.rooms = state.rooms.filter((r) => r.uid !== btn.dataset.uid); render(); break;
      case "cart-step": {
        const r = state.rooms.find((x) => x.uid === btn.dataset.uid);
        const rt = api.getRoomType(r.roomTypeId), f = btn.dataset.field, dir = +btn.dataset.dir;
        if (f === "adults") r.adults = Math.min(rt.maxAdults, Math.max(1, r.adults + dir));
        if (f === "children") r.children = Math.min(rt.maxChildren, Math.max(0, r.children + dir));
        render(); break;
      }

      /* ---- navigation ---- */
      case "go-room": ui.popover = null; go("#/room/" + btn.dataset.room); break;
      case "go-rooms": go("#/rooms"); break;
      case "go-extras": if (!cartCount()) { toast("Add a room first"); break; } go("#/extras"); break;
      case "go-checkout": if (!cartCount()) { toast("Add a room first"); break; } go("#/checkout"); break;

      case "detail-check": ui.detailAvailabilityChecked[btn.dataset.room] = true; toast("Rates loaded"); render(); break;
      case "lightbox": ui.modal = "lightbox"; ui.lightboxSrc = btn.dataset.src; render(); break;

      /* ---- extras ---- */
      case "extra-step": {
        const id = btn.dataset.extra, dir = +btn.dataset.dir, ex = api.getExtra(id);
        let line = state.extras.find((x) => x.extraId === id);
        if (!line) { line = { extraId: id, qty: 0 }; state.extras.push(line); }
        line.qty = Math.min(ex.maxQty, Math.max(0, line.qty + dir));
        state.extras = state.extras.filter((x) => x.qty > 0);
        render(); break;
      }

      /* ---- checkout form ---- */
      case "toggle-accordion": ui.accordionOpen = !ui.accordionOpen; render(); break;
      case "set-payopt": state.paymentOption = btn.querySelector("input") ? btn.querySelector("input").value : btn.value;
        // radio inside label: read value from input
        { const inp = (btn.tagName === "INPUT") ? btn : btn.querySelector("input"); if (inp) state.paymentOption = inp.value; }
        syncFormToState(); render(); break;
      case "submit-booking": e.preventDefault(); submitBooking(); break;

      /* ---- payment ---- */
      case "set-paymethod": { const inp = (btn.tagName === "INPUT") ? btn : btn.querySelector("input"); if (inp) state.paymentMethod = inp.value; render(); break; }
      case "pay-now": completePayment(); break;

      /* ---- confirmation ---- */
      case "print-receipt": window.print(); break;
      case "return-site":
        ui.modal = null;
        state = defaultState(); save();
        window.open(P.websiteUrl, "_blank");
        go("#/rooms"); render(); break;

      /* ---- modals ---- */
      case "open-modify": ui.modal = "modify"; ui.modifyResult = undefined; render(); break;
      case "open-msearch": ui.modal = "msearch"; render(); break;
      case "open-policy": ui.modal = "policy"; render(); break;
      case "open-terms": ui.modal = "terms"; render(); break;
      case "close-modal": ui.modal = null; render(); break;
      case "overlay-close": ui.modal = null; render(); break;

      case "search-booking": {
        const ref = (document.getElementById("mbRef") || {}).value || "";
        const email = (document.getElementById("mbEmail") || {}).value || "";
        ui.modifyResult = api.findBooking(ref, email);
        render(); break;
      }
      case "modify-action": {
        const kind = btn.dataset.kind;
        if (kind === "cancel") toast("This flexible booking can be cancelled free of charge.");
        else toast("Opening " + kind + " editor… (prototype)");
        break;
      }
    }
  });

  // keep typed form values across re-renders triggered from inside the form
  function syncFormToState() {
    const form = document.getElementById("bookingForm");
    if (!form) return;
    form.querySelectorAll("[data-field]").forEach((el) => { state.guest[el.name] = el.value; });
    const purpose = form.querySelector('input[name="purpose"]:checked');
    if (purpose) state.guest.purpose = purpose.value;
    const terms = form.querySelector('input[name="terms"]');
    if (terms) state.guest.terms = terms.checked;
    state.bookedFor = {
      name: (form.querySelector('[name="bfName"]') || {}).value || "",
      email: (form.querySelector('[name="bfEmail"]') || {}).value || "",
      phone: (form.querySelector('[name="bfPhone"]') || {}).value || "",
    };
  }

  // live highlight for payment-option / purpose cards without full re-render loss
  document.addEventListener("change", function (e) {
    const form = document.getElementById("bookingForm");
    if (form && form.contains(e.target)) {
      if (e.target.name === "payopt") { state.paymentOption = e.target.value; syncFormToState(); render(); }
      if (e.target.name === "purpose") { syncFormToState(); e.target.closest(".radio-row").querySelectorAll(".radio-card").forEach((c) => c.classList.remove("selected")); e.target.closest(".radio-card").classList.add("selected"); }
    }
  });

  function submitBooking() {
    const form = document.getElementById("bookingForm");
    if (!form) return;
    syncFormToState();
    const g = state.guest;
    let firstInvalid = null;
    const setInvalid = (name, bad) => {
      const w = form.querySelector(`[data-fieldwrap="${name}"]`);
      if (!w) return;
      w.classList.toggle("invalid", bad);
      if (bad && !firstInvalid) firstInvalid = w;
    };
    const req = ["firstName","lastName","email","confirmEmail","nationality","phone","residencyProof","gender","arrivalTime"];
    req.forEach((n) => setInvalid(n, !((g[n] || "").toString().trim())));
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email || "");
    if (!emailOk) setInvalid("email", true);
    if ((g.email || "") !== (g.confirmEmail || "") || !g.confirmEmail) setInvalid("confirmEmail", true);
    setInvalid("purpose", !g.purpose);

    const termsErr = document.getElementById("termsErr");
    if (!g.terms) { if (termsErr) termsErr.style.display = "block"; if (!firstInvalid) firstInvalid = termsErr; }
    else if (termsErr) termsErr.style.display = "none";

    if (firstInvalid) { firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" }); toast("Please complete the highlighted fields"); return; }

    ui.modal = "payment"; render();
  }

  function completePayment() {
    const t = computeTotals();
    const ref = `${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(100000 + Math.random() * 899999)}`;
    const paid = state.paymentOption === "deposit_50" ? t.deposit : t.total;
    state.lastBooking = {
      reference: ref,
      checkIn: state.checkIn, checkOut: state.checkOut,
      guests: guestsCount(),
      rooms: state.rooms.map((r) => {
        const rt = api.getRoomType(r.roomTypeId), rp = api.getRatePlan(r.ratePlanId);
        return { name: rt.name, meal: rp.mealPlanLabel, nights: t.n, amount: ratePrice(rp) * t.n };
      }),
      extras: state.extras.filter((e) => e.qty > 0).map((e) => {
        const ex = api.getExtra(e.extraId);
        return { name: ex.name, qty: e.qty, amount: ex.unitPrice * e.qty };
      }),
      amounts: { subtotal: t.subtotal, serviceCharge: t.serviceCharge, vat: t.vat, total: t.total,
                 paid: paid, balance: t.total - paid },
      paymentOption: state.paymentOption,
      paymentMethod: state.paymentMethod,
      status: state.paymentOption === "deposit_50" ? "Deposit paid" : "Paid",
    };
    ui.modal = null;
    // mock confirmation email
    console.log("[Staydirect] Mock confirmation email sent to", state.guest.email, "ref", ref);
    toast("Payment successful — confirmation sent");
    go("#/confirmation/" + ref);
  }

  /* -------------------------------------------------------------- boot ----- */
  function applyBrand() {
    if (P.brandColor) document.documentElement.style.setProperty("--brand", P.brandColor);
    document.title = `${P.name} · Book your stay`;
  }

  window.addEventListener("hashchange", () => { ui.popover = null; ui.modal = null; window.scrollTo(0, 0); render(); });
  applyBrand();
  if (!location.hash) location.hash = "#/rooms";
  render();
})();
