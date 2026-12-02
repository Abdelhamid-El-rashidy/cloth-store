"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { cartItemKey, cartSubtotal, useCart } from "@/lib/cart";
import { useMounted } from "@/lib/use-mounted";
import { computeTotals, formatPrice } from "@/lib/money";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { useI18n } from "@/components/i18n/i18n-provider";
import { localizeColor } from "@/lib/i18n/catalog-ar";

export function CartView() {
  const mounted = useMounted();
  const items = useCart((state) => state.items);
  const setQuantity = useCart((state) => state.setQuantity);
  const removeItem = useCart((state) => state.removeItem);
  const { locale, t } = useI18n();

  if (!mounted) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-ink-100" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-ink-100" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-200 py-20 text-center">
        <ShoppingBag size={32} className="mx-auto text-ink-300" />
        <p className="mt-4 font-display text-2xl">{t("cart.empty")}</p>
        <p className="mt-2 text-sm text-ink-500">{t("cart.emptyHint")}</p>
        <Link href="/products" className="btn-primary mt-6">
          {t("home.shopCollection")}
        </Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(items);
  const totals = computeTotals(subtotal);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
      <div>
        <div className="mb-6 rounded-xl border border-ink-100 bg-white p-4">
          <p className="text-sm text-ink-600">
            {remaining > 0 ? (
              <>
                {t("cart.awayFromFree", { amount: formatPrice(remaining) })}
              </>
            ) : (
              <span className="font-medium text-sage-700">{t("cart.unlockedFree")}</span>
            )}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
            <div
              className="h-full rounded-full bg-clay-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <ul className="divide-y divide-ink-100 rounded-2xl border border-ink-100 bg-white">
          {items.map((item) => {
            const key = cartItemKey(item);
            return (
              <li key={key} className="flex gap-4 p-4 sm:p-5">
                <Link
                  href={`/products/${item.slug}`}
                  className="h-28 w-22 shrink-0 overflow-hidden rounded-xl bg-ink-100 sm:h-32 sm:w-24"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/products/${item.slug}`} className="text-sm font-medium hover:underline">
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-ink-500">
                        {[item.size && `${t("product.size")} ${item.size}`, item.color && localizeColor(item.color, locale)].filter(Boolean).join(" · ")}
                      </p>
                      <p className="mt-1 text-xs text-ink-400">{formatPrice(item.price)} {t("cart.each")}</p>
                    </div>
                    <p className="shrink-0 text-sm font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex items-center rounded-full border border-ink-200">
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity - 1)}
                        className="p-2 text-ink-600 hover:text-ink-900"
                        aria-label={t("product.decreaseQty")}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-7 text-center text-sm">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        className="p-2 text-ink-600 hover:text-ink-900 disabled:opacity-40"
                        aria-label={t("product.increaseQty")}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(key)}
                      className="flex items-center gap-1.5 text-xs text-ink-400 transition hover:text-red-600"
                    >
                      <Trash2 size={14} /> {t("common.remove")}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-6">
          <Link href="/products" className="text-sm link-underline">
            ← {t("cart.continue")}
          </Link>
        </div>
      </div>

      <aside className="h-fit rounded-2xl border border-ink-100 bg-white p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-xl font-semibold">{t("cart.summary")}</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-500">{t("common.subtotal")}</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">{t("common.shipping")}</dt>
            <dd>{totals.shipping === 0 ? t("common.free") : formatPrice(totals.shipping)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">{t("common.vat")}</dt>
            <dd>{formatPrice(totals.tax)}</dd>
          </div>
          <div className="flex justify-between border-t border-ink-100 pt-3 text-base font-semibold">
            <dt>{t("common.total")}</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
        </dl>

        <Link href="/checkout" className="btn-primary mt-6 w-full">
          {t("cart.checkout")}
        </Link>
        <p className="mt-3 text-center text-xs text-ink-400">
          {t("cart.secureLine")}
        </p>
      </aside>
    </div>
  );
}
