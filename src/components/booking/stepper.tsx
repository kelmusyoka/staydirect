"use client";

import { Icon } from "@/components/icon";

export function Stepper({
  val,
  min,
  max,
  onDec,
  onInc,
}: {
  val: number;
  min: number;
  max?: number;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <span className="stepper">
      <button type="button" onClick={onDec} disabled={val <= min}>
        <Icon name="minus" />
      </button>
      <span className="val">{val}</span>
      <button
        type="button"
        onClick={onInc}
        disabled={max !== undefined && val >= max}
      >
        <Icon name="plus" />
      </button>
    </span>
  );
}
