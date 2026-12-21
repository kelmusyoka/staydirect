"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { useCart } from "@/lib/store";
import { parseISODate, toISODate } from "@/lib/pricing";
import { isClosedNight, minNightsFor, minStayLabelFor } from "@/data";
import { useT } from "@/lib/i18n";

export function CalendarGrid() {
  const checkIn = useCart((s) => s.checkIn);
  const checkOut = useCart((s) => s.checkOut);
  const setDates = useCart((s) => s.setDates);
  const t = useT();
  const [month, setMonth] = useState(() => {
    const d = parseISODate(checkIn);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [picking, setPicking] = useState(false);

  const pick = (iso: string) => {
    if (!picking || parseISODate(iso) <= parseISODate(checkIn)) {
      const co = toISODate(new Date(parseISODate(iso).getTime() + minNightsFor(iso) * 86400000));
      setDates(iso, co);
      setPicking(true);
    } else {
      const minCo = toISODate(
        new Date(parseISODate(checkIn).getTime() + minNightsFor(checkIn) * 86400000)
      );
      setDates(checkIn, iso < minCo ? minCo : iso);
      setPicking(false);
    }
  };

  const y = month.getFullYear();
  const mo = month.getMonth();
  const first = new Date(y, mo, 1);
  const startDow = (first.getDay() + 6) % 7; // Mon-first
  const daysIn = new Date(y, mo + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const ci = parseISODate(checkIn);
  const co = parseISODate(checkOut);

  const cells: React.ReactNode[] = [];
  ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach((d) =>
    cells.push(
      <div key={`h${d}`} className="meta" style={{ textAlign: "center", fontWeight: 700 }}>
        {d}
      </div>
    )
  );
  for (let i = 0; i < startDow; i++) cells.push(<div key={`e${i}`} />);
  for (let day = 1; day <= daysIn; day++) {
    const d = new Date(y, mo, day);
    const iso = toISODate(d);
    const closed = isClosedNight(iso);
    const past = d < today;
    const disabled = past || closed;
    const isCi = +d === +ci;
    const isCo = +d === +co;
    const between = d > ci && d < co;
    let bg = "transparent";
    let color = disabled ? "#ccc" : "var(--text)";
    if (isCi || isCo) {
      bg = "var(--brand)";
      color = "#fff";
    } else if (between) {
      bg = "var(--brand-soft)";
      color = "var(--brand)";
    }
    cells.push(
      <button
        key={iso}
        type="button"
        disabled={disabled}
        title={closed ? t("Resort closed") : undefined}
        onClick={() => !disabled && pick(iso)}
        style={{
          border: "none",
          borderRadius: 8,
          padding: "8px 0",
          font: "inherit",
          fontWeight: 600,
          fontSize: 13,
          background: bg,
          color,
          textDecoration: closed ? "line-through" : "none",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        {day}
      </button>
    );
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <button
          type="button"
          className="round-back"
          style={{ width: 32, height: 32 }}
          onClick={() => setMonth(new Date(y, mo - 1, 1))}
          aria-label="Previous month"
        >
          <Icon name="chevLeft" />
        </button>
        <strong>{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>
        <button
          type="button"
          className="round-back"
          style={{ width: 32, height: 32 }}
          onClick={() => setMonth(new Date(y, mo + 1, 1))}
          aria-label="Next month"
        >
          <Icon name="chevRight" />
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3 }}>{cells}</div>
      {minStayLabelFor(checkIn) ? (
        <div className="meta" style={{ marginTop: 8, color: "var(--brand)", fontWeight: 600 }}>
          {t(minStayLabelFor(checkIn) as string)}.
        </div>
      ) : (
        <div className="meta" style={{ marginTop: 8 }}>
          {t("Tap check-in, then check-out. Past and closed dates are disabled.")}
        </div>
      )}
    </div>
  );
}
