import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Leaf, RotateCcw, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { parseColors, parseStringArray, parseSizeGuide, initials, truncate, formatDate } from "@/lib/utils";
import { ProductGallery } from "@/components/product-gallery";
import { AddToCart } from "@/components/add-to-cart";
import { WishlistButton } from "@/components/wishlist-button";
import { RatingStars } from "@/components/rating-stars";
import { ReviewForm } from "@/components/review-form";
import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { Price } from "@/components/money";
import { getLocale, t } from "@/lib/i18n/server";
import {
  localizeCategoryName,
  localizeDetails,
  localizeProduct
} from "@/lib/i18n/catalog-ar";
import { formatPrice } from "@/lib/money";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    select: { slug: true, name: true, description: true }
  });
  if (!product) return { title: "Product not found" };
  const locale = getLocale();
  const localized = localizeProduct(product, locale);
  return {
    title: localized.name,
    description: truncate(localized.description, 160)
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const locale = getLocale();
  const user = await getCurrentUser();

  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      images: { orderBy: { position: "asc" } },
      category: true,
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!product || !product.active) notFound();

  const relatedRaw = await prisma.product.findMany({
    where: { categoryId: product.categoryId, active: true, id: { not: product.id } },
    include: {
      images: { orderBy: { position: "asc" }, take: 1 },
      category: { select: { name: true, slug: true } },
      reviews: { select: { rating: true } }
    },
    take: 4
  });

  const [wishlistItem, existingReview] = user
    ? await Promise.all([
        prisma.wishlistItem.findUnique({
          where: { userId_productId: { userId: user.id, productId: product.id } }
        }),
        prisma.review.findUnique({
          where: { userId_productId: { userId: user.id, productId: product.id } }
        })
      ])
    : [null, null];

  const localized = localizeProduct(product, locale);
  const categoryName = localizeCategoryName(product.category.slug, product.category.name, locale);
  const sizes = parseStringArray(product.sizes);
  const colors = parseColors(product.colors);
  const sizeGuide = parseSizeGuide(product.sizeGuide);
  const details = localizeDetails(product.slug, parseStringArray(product.details), locale);
  const reviewCount = product.reviews.length;
  const rating = reviewCount
    ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
    : 0;

  const related: ProductCardProduct[] = relatedRaw.map((item) => {
    const count = item.reviews.length;
    return {
      slug: item.slug,
      name: item.name,
      price: item.price,
      compareAtPrice: item.compareAtPrice,
      stock: item.stock,
      images: item.images,
      category: item.category,
      rating: count ? item.reviews.reduce((s, r) => s + r.rating, 0) / count : undefined,
      reviewCount: count
    };
  });

  return (
    <div className="container-page py-8 sm:py-12">
      <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-ink-400">
        <Link href="/" className="hover:text-ink-700">
          {t(locale, "common.home")}
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-ink-700">
          {t(locale, "common.shop")}
        </Link>
        <span>/</span>
        <Link href={`/categories/${product.category.slug}`} className="hover:text-ink-700">
          {categoryName}
        </Link>
        <span>/</span>
        <span className="text-ink-700">{localized.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} name={localized.name} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <Link
            href={`/categories/${product.category.slug}`}
            className="text-xs uppercase tracking-[0.18em] text-ink-400 hover:text-ink-700"
          >
            {categoryName}
          </Link>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight">
            {localized.name}
          </h1>

          <div className="mt-3 flex items-center gap-3">
            <RatingStars rating={rating} />
            <span className="text-sm text-ink-500">
              {reviewCount > 0
                ? `${rating.toFixed(1)} · ${
                    reviewCount === 1
                      ? t(locale, "product.reviewOne")
                      : t(locale, "product.reviewMany", { count: reviewCount })
                  }`
                : t(locale, "product.noReviews")}
            </span>
          </div>

          <div className="mt-5">
            <Price
              cents={product.price}
              compareAt={product.compareAtPrice}
              className="text-2xl font-medium"
            />
          </div>

          <p className="mt-5 text-sm leading-relaxed text-ink-600">{localized.description}</p>

          <div className="mt-8 border-t border-ink-100 pt-8">
            <AddToCart
              product={{
                id: product.id,
                slug: product.slug,
                name: localized.name,
                price: product.price,
                image: product.images[0]?.url ?? "",
                stock: product.stock,
                sizes,
                colors,
                categorySlug: product.category.slug,
                sizeGuide
              }}
            />
          </div>

          <div className="mt-4">
            <WishlistButton
              productId={product.id}
              initiallyWishlisted={Boolean(wishlistItem)}
              isLoggedIn={Boolean(user)}
              variant="full"
              redirectTo={`/products/${product.slug}`}
            />
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-ink-100 pt-6 text-center">
            <div className="flex flex-col items-center gap-1.5 text-ink-500">
              <Truck size={18} />
              <span className="text-[11px]">{t(locale, "product.freeOver", { amount: formatPrice(FREE_SHIPPING_THRESHOLD) })}</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-ink-500">
              <RotateCcw size={18} />
              <span className="text-[11px]">{t(locale, "product.returns30")}</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-ink-500">
              <Leaf size={18} />
              <span className="text-[11px]">{t(locale, "product.lowerImpact")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Details + reviews */}
      <div className="mt-16 grid gap-12 border-t border-ink-100 pt-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-display text-2xl font-semibold">{t(locale, "product.detailsCare")}</h2>
          <ul className="mt-5 space-y-3">
            {details.map((detail) => (
              <li key={detail} className="flex items-start gap-3 text-sm text-ink-600">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-clay-500" />
                {detail}
              </li>
            ))}
            <li className="flex items-start gap-3 text-sm text-ink-600">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-clay-500" />
              {t(locale, "product.sku", { sku: product.sku })}
            </li>
          </ul>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">{t(locale, "product.reviews")}</h2>
            {reviewCount > 0 && (
              <div className="flex items-center gap-2 text-sm text-ink-500">
                <RatingStars rating={rating} /> {rating.toFixed(1)}
              </div>
            )}
          </div>

          <div className="mt-5 space-y-5">
            {product.reviews.length === 0 ? (
              <p className="rounded-xl border border-dashed border-ink-200 p-6 text-sm text-ink-500">
                {t(locale, "product.noReviews")}
              </p>
            ) : (
              product.reviews.map((review) => (
                <div key={review.id} className="rounded-2xl border border-ink-100 bg-white p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-xs font-semibold text-ink-700">
                      {initials(review.user.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{review.user.name}</p>
                      <p className="text-xs text-ink-400">{formatDate(review.createdAt, locale)}</p>
                    </div>
                    <RatingStars rating={review.rating} size={13} />
                  </div>
                  {review.title && <p className="mt-3 text-sm font-medium">{review.title}</p>}
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{review.body}</p>
                </div>
              ))
            )}
          </div>

          <div className="mt-8">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-500">
              {t(locale, "product.writeReview")}
            </h3>
            <ReviewForm
              productId={product.id}
              isLoggedIn={Boolean(user)}
              alreadyReviewed={Boolean(existingReview)}
            />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="font-display text-3xl font-semibold">{t(locale, "product.youMayLike")}</h2>
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
