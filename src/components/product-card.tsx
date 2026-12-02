"use client";

import Link from "next/link";
import { Price } from "./money";
import { RatingStars } from "./rating-stars";
import { useI18n } from "@/components/i18n/i18n-provider";
import { localizeCategoryName, localizeProduct } from "@/lib/i18n/catalog-ar";

export type ProductCardProduct = {
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: { url: string; alt: string | null }[];
  category?: { name: string; slug?: string } | null;
  rating?: number;
  reviewCount?: number;
};

export function ProductCard({ product }: { product: ProductCardProduct }) {
  const { locale, t } = useI18n();
  const localized = localizeProduct(product, locale);
  const categoryName = product.category
    ? localizeCategoryName(product.category.slug, product.category.name, locale)
    : null;
  const image = product.images[0];
  const onSale = product.compareAtPrice != null && product.compareAtPrice > product.price;
  const soldOut = product.stock <= 0;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-100">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.alt ?? localized.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink-400">
            {t("card.noImage")}
          </div>
        )}

        {onSale && !soldOut && (
          <span className="absolute start-3 top-3 rounded-full bg-clay-600 px-2.5 py-1 text-[11px] font-medium text-white">
            {t("card.sale")}
          </span>
        )}
        {soldOut && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-xs font-medium uppercase tracking-widest text-ink-700">
            {t("card.soldOut")}
          </span>
        )}
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          {categoryName && (
            <p className="text-[11px] uppercase tracking-wide text-ink-400">{categoryName}</p>
          )}
          <h3 className="truncate text-sm font-medium text-ink-900 group-hover:underline group-hover:decoration-ink-300 group-hover:underline-offset-4">
            {localized.name}
          </h3>
          {product.rating != null && product.reviewCount ? (
            <div className="mt-1 flex items-center gap-1.5">
              <RatingStars rating={product.rating} size={12} />
              <span className="text-[11px] text-ink-400">({product.reviewCount})</span>
            </div>
          ) : null}
        </div>
        <Price cents={product.price} compareAt={product.compareAtPrice} className="shrink-0 text-sm" />
      </div>
    </Link>
  );
}
