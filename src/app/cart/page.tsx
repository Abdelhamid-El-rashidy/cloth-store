import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { getLocale, t } from "@/lib/i18n/server";
import { formatPrice } from "@/lib/money";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale();
  return { title: t(locale, "cart.title") };
}

export default function CartPage() {
  const locale = getLocale();
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="font-display text-4xl font-semibold tracking-tight">{t(locale, "cart.title")}</h1>
      <p className="mt-2 text-sm text-ink-500">{t(locale, "cart.subtitle", { amount: formatPrice(FREE_SHIPPING_THRESHOLD) })}</p>
      <div className="mt-8">
        <CartView />
      </div>
    </div>
  );
}
