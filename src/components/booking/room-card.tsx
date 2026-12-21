"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import type { RoomType, RatePlan, CartRoom } from "@/types";
import { ratePlans as allRatePlans, isRoomAvailableForStay } from "@/data";
import { useCart, roomNightly, nightsBetween } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { money } from "@/lib/money";
import { toast } from "@/lib/toast";
import { Stepper } from "./stepper";

export function RoomCard({ rt }: { rt: RoomType }) {
  const [idx, setIdx] = useState(0);
  const t = useT();
  const residency = useCart((s) => s.residency);
  const currency = useCart((s) => s.currency);
  const checkIn = useCart((s) => s.checkIn);
  const checkOut = useCart((s) => s.checkOut);
  const rooms = useCart((s) => s.rooms);
  const addRoom = useCart((s) => s.addRoom);
  const removeRoom = useCart((s) => s.removeRoom);
  const setOccupancy = useCart((s) => s.setOccupancy);
  const remainingInventory = useCart((s) => s.remainingInventory);

  const nights = nightsBetween(checkIn, checkOut);
  const available = isRoomAvailableForStay(rt.id, checkIn, checkOut);
  const left = remainingInventory(rt.id);
  const soldOut = !available || left <= 0;
  const myRooms = rooms.filter((r) => r.roomTypeId === rt.id);

  const plans = allRatePlans.filter((rp) => rp.roomTypeId === rt.id);
  const groups: Record<string, RatePlan[]> = {};
  plans.forEach((rp) => {
    (groups[rp.mealPlan] = groups[rp.mealPlan] || []).push(rp);
  });

  const move = (dir: number) => setIdx((i) => (i + dir + rt.images.length) % rt.images.length);

  const onAdd = (rp: RatePlan) => {
    if (!available) {
      toast(t("{name} is not available for your dates", { name: t(rt.name) }));
      return;
    }
    if (remainingInventory(rt.id) <= 0) {
      toast(t("No more rooms available"));
      return;
    }
    addRoom(rt.id, rp.id);
    toast(t("{name} added", { name: t(rt.name) }));
  };

  return (
    <div className="card room-card">
      <div className="room-card-head">
        <h3 className="room-title">{t(rt.name)}</h3>
        {!available ? (
          <span className="pill pill-danger pill-left">{t("Not available for your dates")}</span>
        ) : (
          rt.inventory <= 3 && (
            <span className="pill pill-left">{t("Only {n} left", { n: rt.inventory })}</span>
          )
        )}
      </div>
      <div className="room-grid">
        <div>
          <div className="carousel">
            <Image src={rt.images[idx]} alt={rt.name} fill sizes="300px" style={{ objectFit: "cover" }} />
            <button type="button" className="carousel-btn prev" onClick={() => move(-1)} aria-label={t("Previous photo")}>
              <Icon name="chevLeft" />
            </button>
            <button type="button" className="carousel-btn next" onClick={() => move(1)} aria-label={t("Next photo")}>
              <Icon name="chevRight" />
            </button>
            <div className="carousel-dots">
              {rt.images.map((_, i) => (
                <span key={i} className={i === idx ? "on" : ""} />
              ))}
            </div>
          </div>
          <div className="occupancy">
            <Icon name="users" cls="text-brand" />{" "}
            {t(
              rt.maxChildren > 1
                ? "Max Occupancy: {adults} Adults & {children} Children"
                : "Max Occupancy: {adults} Adults & {children} Child",
              { adults: rt.maxAdults, children: rt.maxChildren }
            )}
          </div>
          <Link className="btn pill-soft view-info" style={{ border: "none" }} href={`/room/${rt.id}`}>
            <Icon name="info" /> {t("View Room info")} <Icon name="chevRight" />
          </Link>
        </div>
        <div>
          {Object.keys(groups).map((mp) => (
            <div className="mealplan-box" key={mp}>
              {groups[mp].map((rp) => (
                <RateRow
                  key={rp.id}
                  rp={rp}
                  soldOut={soldOut}
                  unavailable={!available}
                  nights={nights}
                  price={roomNightly(rp.id, residency)}
                  currency={currency}
                  onAdd={() => onAdd(rp)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {myRooms.length > 0 && (
        <div className="cart-rooms">
          {myRooms.map((r, i) => (
            <CartRoomRow
              key={r.uid}
              r={r}
              n={i + 1}
              rt={rt}
              line={roomNightly(r.ratePlanId, residency) * nights}
              currency={currency}
              onRemove={() => removeRoom(r.uid)}
              onStep={(field, dir) =>
                setOccupancy(
                  r.uid,
                  field === "adults" ? r.adults + dir : r.adults,
                  field === "children" ? r.children + dir : r.children
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RateRow({
  rp,
  soldOut,
  unavailable,
  nights,
  price,
  currency,
  onAdd,
}: {
  rp: RatePlan;
  soldOut: boolean;
  unavailable: boolean;
  nights: number;
  price: number;
  currency: "KES" | "USD";
  onAdd: () => void;
}) {
  const t = useT();
  const chips: React.ReactNode[] = [];
  if (rp.policy === "non_refundable")
    chips.push(
      <span key="nr" className="pill pill-danger chip">
        {t("Non-refundable")}
      </span>
    );
  if (rp.discountLabel)
    chips.push(
      <span key="dl" className="pill pill-soft chip">
        <Icon name="percent" /> {t(rp.discountLabel)}
      </span>
    );
  if (rp.originalPrice)
    chips.push(
      <span key="sv" className="pill pill-success chip">
        {t("Save {amount}", { amount: money(rp.originalPrice - price, currency) })}
      </span>
    );

  let policyLine: React.ReactNode;
  if (rp.policy === "non_refundable") {
    policyLine = (
      <div className="policy-line">
        <Icon name="lock" cls="text-brand" /> {t("Best Value · No cancellation")}
      </div>
    );
  } else if (rp.discountLabel) {
    policyLine = (
      <div className="policy-line">
        <Icon name="percent" cls="text-brand" />{" "}
        {t("Free cancellation until {date}", { date: rp.freeCancellationUntil ?? "" })}
      </div>
    );
  } else {
    policyLine = (
      <div className="policy-line text-success">
        <Icon name="checkCircle" />{" "}
        {t("Free cancellation until {date}", { date: rp.freeCancellationUntil ?? "" })}
      </div>
    );
  }

  return (
    <div className="rate-row">
      <div>
        <div className="rate-meal">{t(rp.mealPlanLabel)}</div>
        <div className="rate-incl">
          {rp.inclusions.map((inc, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {t(inc)}
            </span>
          ))}
        </div>
      </div>
      <div className="rate-policy">
        {policyLine}
        <div className="chip-row" style={{ marginTop: 8 }}>
          {chips}
        </div>
      </div>
      <div className="rate-price">
        <div>
          {rp.originalPrice ? <div className="strike">{money(rp.originalPrice, currency)}</div> : null}
          <div className="price-now">{money(price, currency)}</div>
          <div className="price-unit">
            {nights} {t(nights > 1 ? "nights" : "night")}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          style={{ marginTop: 10 }}
          disabled={soldOut}
          onClick={onAdd}
        >
          {unavailable ? t("Not available") : soldOut ? t("Sold out") : t("Add Room")}
        </button>
      </div>
    </div>
  );
}

function CartRoomRow({
  r,
  n,
  rt,
  line,
  currency,
  onRemove,
  onStep,
}: {
  r: CartRoom;
  n: number;
  rt: RoomType;
  line: number;
  currency: "KES" | "USD";
  onRemove: () => void;
  onStep: (field: "adults" | "children", dir: number) => void;
}) {
  const t = useT();
  const rp = allRatePlans.find((x) => x.id === r.ratePlanId);
  return (
    <div className="cart-room-row">
      <span className="cart-room-label">{t("Room {n}", { n })}</span>
      <span className="meta">{t(rp?.mealPlanLabel ?? "")}</span>
      <span className="stepper-group">
        <span className="sg-label">{t("Adults")}</span>
        <Stepper
          val={r.adults}
          min={1}
          max={rt.maxAdults}
          onDec={() => onStep("adults", -1)}
          onInc={() => onStep("adults", 1)}
        />
      </span>
      <span className="stepper-group">
        <span className="sg-label">{t("Children")}</span>
        <Stepper
          val={r.children}
          min={0}
          max={rt.maxChildren}
          onDec={() => onStep("children", -1)}
          onInc={() => onStep("children", 1)}
        />
      </span>
      <span className="cart-room-price">{money(line, currency)}</span>
      <button type="button" className="btn-remove" onClick={onRemove}>
        {t("Remove")}
      </button>
    </div>
  );
}
