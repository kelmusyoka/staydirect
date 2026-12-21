"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { property, roomTypes, isRoomAvailableForStay } from "@/data";
import { useCart } from "@/lib/store";
import { LANGUAGES, languageLabel, useT } from "@/lib/i18n";
import { useUI } from "@/lib/ui-store";
import { useHasHydrated } from "@/components/store-hydration";
import { fmtDate, fmtDateShort } from "@/lib/format-date";
import { toast } from "@/lib/toast";
import { CalendarGrid } from "./calendar-grid";
import { GuestsEditor } from "./guests-editor";
import { PromoBox } from "./promo-box";

type Pop = "dest" | "dates" | "guests" | "promo" | null;

const stop = {
  onMouseDown: (e: React.MouseEvent) => e.stopPropagation(),
  onClick: (e: React.MouseEvent) => e.stopPropagation(),
};

export function SiteHeader() {
  const checkIn = useCart((s) => s.checkIn);
  const checkOut = useCart((s) => s.checkOut);
  const searchRooms = useCart((s) => s.search.rooms);
  const locale = useCart((s) => s.locale);
  const setLocale = useCart((s) => s.setLocale);
  const promo = useCart((s) => s.promo);
  const openModal = useUI((s) => s.openModal);
  const hydrated = useHasHydrated();
  const [pop, setPop] = useState<Pop>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pop) return;
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setPop(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [pop]);

  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [langOpen]);

  const t = useT();
  const roomsN = searchRooms.length;
  const guestsN = searchRooms.reduce((a, r) => a + r.adults + r.children, 0);
  const dateLabel = hydrated ? `${fmtDate(checkIn)} – ${fmtDate(checkOut)}` : t("Select dates");
  const toggle = (p: Pop) => setPop((cur) => (cur === p ? null : p));

  return (
    <header className="site-header">
      <div className="utility-row">
        <div ref={langRef} style={{ position: "relative" }}>
          <button
            className="utility-btn"
            type="button"
            aria-expanded={langOpen}
            onClick={() => setLangOpen((o) => !o)}
          >
            <Icon name="globe" /> {languageLabel(locale)} <Icon name="chevDown" />
          </button>
          {langOpen && (
            <div className="popover" style={{ minWidth: 180 }} {...stop}>
              <div className="meta" style={{ marginBottom: 8 }}>
                {t("SELECT LANGUAGE")}
              </div>
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`radio-card ${l.code === locale ? "selected" : ""}`}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    marginBottom: 6,
                    cursor: "pointer",
                  }}
                  onClick={() => {
                    setLocale(l.code);
                    setLangOpen(false);
                  }}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="utility-sep" />
        <button className="utility-btn" type="button" onClick={() => openModal("modify")}>
          <Icon name="edit" /> {t("Modify Your Booking")}
        </button>
      </div>

      <div className="searchbar" ref={barRef}>
        <div className="search-field" role="button" tabIndex={0} onClick={() => toggle("dest")}>
          <span className="sf-icon">
            <Icon name="pin" />
          </span>
          <span>
            <span className="sf-label">{t("Destination")}</span>
            <br />
            <span className="sf-value">{property.name}</span>
          </span>
          <span className="sf-chev">
            <Icon name="chevDown" />
          </span>
          {pop === "dest" && (
            <div className="popover" {...stop}>
              <div className="meta" style={{ marginBottom: 8 }}>
                {t("SELECT PROPERTY")}
              </div>
              <label className="radio-card selected" style={{ marginBottom: 0 }}>
                <input type="radio" name="dest" defaultChecked /> {property.name} — {property.location}
              </label>
            </div>
          )}
        </div>

        <div className="search-field" role="button" tabIndex={0} onClick={() => toggle("dates")}>
          <span className="sf-icon">
            <Icon name="calendar" />
          </span>
          <span>
            <span className="sf-label">{t("Check-in – Check-out")}</span>
            <br />
            <span className="sf-value">{dateLabel}</span>
          </span>
          <span className="sf-chev">
            <Icon name="chevDown" />
          </span>
          {pop === "dates" && (
            <div className="popover" style={{ minWidth: 320 }} {...stop}>
              <CalendarGrid />
            </div>
          )}
        </div>

        <div className="search-field" role="button" tabIndex={0} onClick={() => toggle("guests")}>
          <span className="sf-icon">
            <Icon name="users" />
          </span>
          <span>
            <span className="sf-label">{t("Room & Guests")}</span>
            <br />
            <span className="sf-value">
              {roomsN} {t(roomsN > 1 ? "rooms" : "room")}, {guestsN} {t(guestsN > 1 ? "guests" : "guest")}
            </span>
          </span>
          <span className="sf-chev">
            <Icon name="chevDown" />
          </span>
          {pop === "guests" && (
            <div className="popover" style={{ minWidth: 280 }} {...stop}>
              <GuestsEditor />
            </div>
          )}
        </div>

        <div className="search-cta" style={{ position: "relative", borderRight: "none" }}>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              setPop(null);
              const avail = roomTypes.filter((rt) =>
                isRoomAvailableForStay(rt.id, checkIn, checkOut)
              ).length;
              toast(
                avail === 0
                  ? t("No room types available for these dates")
                  : t("{n} of {total} room types available for {dates}", {
                      n: avail,
                      total: roomTypes.length,
                      dates: `${fmtDate(checkIn)} – ${fmtDate(checkOut)}`,
                    })
              );
            }}
          >
            <Icon name="search" /> {t("Check Availability")}
          </button>
          <button className="promo-link" type="button" onClick={() => toggle("promo")}>
            <Icon name="tag" />{" "}
            {promo ? t("Promo: {code}", { code: promo.code }) : t("Have a promotion code?")}
          </button>
          {pop === "promo" && (
            <div className="popover right" style={{ minWidth: 260 }} {...stop}>
              <PromoBox />
            </div>
          )}
        </div>
      </div>

      <div className="mobile-header">
        <button className="m-search-pill" type="button" onClick={() => openModal("msearch")}>
          <Icon name="search" cls="text-brand" />
          <span className="mp-text">
            {hydrated
              ? `${fmtDateShort(checkIn)} – ${fmtDateShort(checkOut)} | ${roomsN} ${t(
                  roomsN > 1 ? "rooms" : "room"
                )} ${guestsN} ${t(guestsN > 1 ? "guests" : "guest")}`
              : t("Search availability")}
          </span>
        </button>
      </div>
    </header>
  );
}
