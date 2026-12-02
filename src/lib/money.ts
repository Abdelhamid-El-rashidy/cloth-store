import { CURRENCY, FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, TAX_RATE } from "./constants";

export function formatPrice(cents: number, currency: string = CURRENCY): string {
  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(cents / 100);
}

export function computeTotals(subtotal: number) {
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT;
  // Listed prices already include VAT, so tax is the portion contained in the
  // subtotal and is not added on top of the order total.
  const tax = Math.round(subtotal - subtotal / (1 + TAX_RATE));
  const total = subtotal + shipping;
  return { subtotal, shipping, tax, total };
}
