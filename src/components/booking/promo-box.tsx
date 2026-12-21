"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { useCart } from "@/lib/store";
import { promoCodes } from "@/data";
import { toast } from "@/lib/toast";

export function PromoBox() {
  const promo = useCart((s) => s.promo);
  const applyPromo = useCart((s) => s.applyPromo);
  const clearPromo = useCart((s) => s.clearPromo);
  const [code, setCode] = useState(promo?.code ?? "");

  const apply = () => {
    const key = code.trim().toUpperCase();
    const res = promoCodes[key];
    if (res) {
      applyPromo({ code: key, percent: res.percent, label: res.label });
      toast("Promo applied: " + res.label);
    } else {
      clearPromo();
      toast("Invalid promo code");
    }
  };

  return (
    <>
      <div className="meta" style={{ marginBottom: 6 }}>
        PROMOTION CODE
      </div>
      <div className="input-wrap">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. GETAWAY20" />
      </div>
      <button type="button" className="btn btn-primary btn-block" style={{ marginTop: 8 }} onClick={apply}>
        Apply code
      </button>
      {promo && (
        <div className="text-success meta" style={{ marginTop: 8 }}>
          <Icon name="checkCircle" /> {promo.label} applied
        </div>
      )}
      <div className="meta" style={{ marginTop: 8 }}>
        Try <strong>GETAWAY20</strong> or <strong>WELCOME10</strong>
      </div>
    </>
  );
}
