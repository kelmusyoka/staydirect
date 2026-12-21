"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/lib/store";

/**
 * Rehydrates the persisted cart once on mount. The store uses skipHydration so
 * the server and first client render match (empty defaults); this triggers the
 * sessionStorage read on the client. Mount once, near the app root.
 */
export function StoreHydration() {
  useEffect(() => {
    useCart.persist.rehydrate();
  }, []);
  return null;
}

/**
 * Gate cart-dependent UI until the persisted state has loaded, to avoid a
 * server/client hydration mismatch. Returns false on the server and on the
 * first client paint, true once hydrated.
 */
export function useHasHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsub = useCart.persist.onFinishHydration(() => setHydrated(true));
    if (useCart.persist.hasHydrated()) setHydrated(true);
    void useCart.persist.rehydrate();
    return unsub;
  }, []);
  return hydrated;
}
