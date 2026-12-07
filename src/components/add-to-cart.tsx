"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import type { ColorOption, SizeGuideRow } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";
import { localizeColor } from "@/lib/i18n/catalog-ar";
import { SizeRecommender } from "@/components/size-recommender";

type AddToCartProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    image: string;
    stock: number;
    sizes: string[];
    colors: ColorOption[];
    categorySlug?: string;
    sizeGuide?: SizeGuideRow[];
  };
};

export function AddToCart({ product }: AddToCartProps) {
  const addItem = useCart((state) => state.addItem);
  const [size, setSize] = useState<string | null>(product.sizes[0] ?? null);
  const [color, setColor] = useState<ColorOption | null>(product.colors[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { locale, t } = useI18n();

  const soldOut = product.stock <= 0;
  const maxQty = Math.max(1, Math.min(product.stock, 10));

  function handleAdd() {
    if (soldOut) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
        size,
        color: color?.name ?? null,
        stock: product.stock
      },
      quantity
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="space-y-6">
      {product.sizes.length > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="label mb-0">{t("product.size")}</span>
            <span className="text-xs text-ink-400">{t("product.trueToSize")}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSize(option)}
                className={cn(
                  "min-w-[48px] rounded-lg border px-3 py-2 text-sm transition",
                  size === option
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-ink-200 bg-white text-ink-700 hover:border-ink-900"
                )}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="mt-4">
            <SizeRecommender
              categorySlug={product.categorySlug}
              availableSizes={product.sizes}
              onSelectSize={(s) => setSize(s)}
              sizeGuide={product.sizeGuide}
            />
          </div>
        </div>
      )}

      {product.colors.length > 0 && (
        <div>
          <span className="label">
            {t("product.color")}
            {color ? (
              <span className="ms-1 normal-case text-ink-400">
                — {localizeColor(color.name, locale)}
              </span>
            ) : null}
          </span>
          <div className="flex flex-wrap gap-2.5">
            {product.colors.map((option) => (
              <button
                key={option.name}
                type="button"
                onClick={() => setColor(option)}
                className={cn(
                  "h-9 w-9 rounded-full border-2 transition",
                  color?.name === option.name
                    ? "border-ink-900 ring-2 ring-ink-900 ring-offset-2"
                    : "border-ink-200 hover:border-ink-400"
                )}
                style={{ backgroundColor: option.hex }}
                aria-label={localizeColor(option.name, locale)}
                title={localizeColor(option.name, locale)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-full border border-ink-200 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="p-3 text-ink-600 transition hover:text-ink-900 disabled:opacity-40"
            disabled={quantity <= 1}
            aria-label={t("product.decreaseQty")}
          >
            <Minus size={15} />
          </button>
          <span className="w-8 text-center text-sm font-medium">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
            className="p-3 text-ink-600 transition hover:text-ink-900 disabled:opacity-40"
            disabled={quantity >= maxQty}
            aria-label={t("product.increaseQty")}
          >
            <Plus size={15} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="btn-primary min-w-[220px] flex-1"
        >
          {added ? (
            <>
              <Check size={17} /> {t("product.addedToBag")}
            </>
          ) : soldOut ? (
            t("product.soldOut")
          ) : (
            <>
              <ShoppingBag size={17} /> {t("product.addToBag")}
            </>
          )}
        </button>
      </div>

      {added && (
        <Link href="/cart" className="block text-center text-sm link-underline">
          {t("cart.viewCheckout")} →
        </Link>
      )}

      <p className="text-xs text-ink-400">
        {soldOut
          ? t("product.outOfStock")
          : product.stock <= 5
            ? t("product.onlyLeft", { count: product.stock })
            : t("product.inStockShips")}
      </p>
    </div>
  );
}
