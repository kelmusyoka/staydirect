import { property } from "@/data";
import { formatMoney } from "@/lib/pricing";
import type { CurrencyCode } from "@/types";

/**
 * Format an amount held in the property's base currency for display in the
 * active currency. Thin wrapper over formatMoney that binds the property FX
 * table, so screens never pass it around.
 */
export function money(amountKes: number, currency: CurrencyCode): string {
  return formatMoney(amountKes, currency, property.fx);
}
