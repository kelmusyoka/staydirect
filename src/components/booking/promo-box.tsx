"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { useCart } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { promoCodes } from "@/data";
import { toast } from "@/lib/toast";

export function PromoBox() {
  const promo = useCart((s) => s.promo);
  const applyPromo = useCart((s) => s.applyPromo);
  const clearPromo = useCart((s) => s.clearPromo);
  const t = useT();
  const [code, setCode] = useState(promo?.code ?? "");

  const apply = () => {
    const key = code.trim().toUpperCase();
    const res = promoCodes[key];
    if (res) {
      applyPromo({ code: key, percent: res.percent, label: res.label });
      toast(t("Promo applied: {label}", { label: t(res.label) }));
    } else {
      clearPromo();
      toast(t("Invalid promo code"));
    }
  };

  return (
    <>
      <div className="meta" style={{ marginBottom: 6 }}>
        {t("PROMOTION CODE")}
      </div>
      <div className="input-wrap">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. GETAWAY20" />
      </div>
      <button type="button" className="btn btn-primary btn-block" style={{ marginTop: 8 }} onClick={apply}>
        {t("Apply code")}
      </button>
      {promo && (
        <div className="text-success meta" style={{ marginTop: 8 }}>
          <Icon name="checkCircle" /> {t("{label} applied", { label: t(promo.label) })}
        </div>
      )}
      <div className="meta" style={{ marginTop: 8 }}>
        {t("Try")} <strong>GETAWAY20</strong> {t("or")} <strong>WELCOME10</strong>
      </div>
    </>
  );
}
