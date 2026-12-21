"use client";

import { Icon } from "@/components/icon";
import { useCart } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { Stepper } from "./stepper";

export function GuestsEditor() {
  const rooms = useCart((s) => s.search.rooms);
  const setSearchRooms = useCart((s) => s.setSearchRooms);
  const t = useT();

  const step = (i: number, kind: "sa" | "sc", dir: number) => {
    setSearchRooms(
      rooms.map((r, idx) =>
        idx !== i
          ? r
          : {
              adults: kind === "sa" ? Math.max(1, r.adults + dir) : r.adults,
              children: kind === "sc" ? Math.max(0, r.children + dir) : r.children,
            }
      )
    );
  };
  const addRoom = () => setSearchRooms([...rooms, { adults: 2, children: 0 }]);
  const removeRoom = (i: number) => setSearchRooms(rooms.filter((_, idx) => idx !== i));

  return (
    <>
      {rooms.map((r, i) => (
        <div
          key={i}
          style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, marginBottom: 10 }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <strong>{t("Room {n}", { n: i + 1 })}</strong>
            {rooms.length > 1 && (
              <button type="button" className="btn-remove" onClick={() => removeRoom(i)}>
                {t("Remove")}
              </button>
            )}
          </div>
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0" }}
          >
            <span className="sg-label">{t("Adults")}</span>
            <Stepper val={r.adults} min={1} onDec={() => step(i, "sa", -1)} onInc={() => step(i, "sa", 1)} />
          </div>
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0" }}
          >
            <span className="sg-label">{t("Children")}</span>
            <Stepper val={r.children} min={0} onDec={() => step(i, "sc", -1)} onInc={() => step(i, "sc", 1)} />
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-block" onClick={addRoom}>
        <Icon name="plus" /> {t("Add room")}
      </button>
    </>
  );
}
