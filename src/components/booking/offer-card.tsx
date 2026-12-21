"use client";

import Image from "next/image";
import { offers } from "@/data";
import { useCart } from "@/lib/store";
import { toast } from "@/lib/toast";

export function OfferCard() {
  const o = offers[0];
  const applyPromo = useCart((s) => s.applyPromo);
  if (!o) return null;
  return (
    <div className="card offer-card">
      <div style={{ position: "relative", width: "100%", height: 150 }}>
        <Image src={o.image} alt={o.title} fill sizes="360px" style={{ objectFit: "cover" }} />
      </div>
      <div className="offer-body">
        <strong style={{ fontSize: 16 }}>{o.title}</strong>
        <div className="text-brand" style={{ fontWeight: 700, marginTop: 4 }}>
          {o.subtitle}
        </div>
        <div className="offer-big">{o.discountPercent}%</div>
        <button
          type="button"
          className="btn btn-outline btn-block"
          onClick={() => {
            applyPromo({ code: "GETAWAY20", percent: 20, label: "August Getaway – 20% off" });
            toast("August Getaway offer applied – 20% off");
          }}
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
