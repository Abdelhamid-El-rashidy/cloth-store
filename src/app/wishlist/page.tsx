import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { WishlistButton } from "@/components/wishlist-button";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale();
  return { title: t(locale, "wishlist.title") };
}

export default async function WishlistPage() {
  const locale = getLocale();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/wishlist");

  const items = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    include: {
      product: {
        include: {
          images: { orderBy: { position: "asc" }, take: 1 },
          category: { select: { name: true, slug: true } },
          reviews: { select: { rating: true } }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  const cards = items
    .filter((item) => item.product.active)
    .map((item) => {
      const product = item.product;
      const count = product.reviews.length;
      const card: ProductCardProduct = {
        slug: product.slug,
        name: product.name,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        stock: product.stock,
        images: product.images,
        category: product.category,
        rating: count ? product.reviews.reduce((s, r) => s + r.rating, 0) / count : undefined,
        reviewCount: count
      };
      return { id: item.productId, card };
    });

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="font-display text-4xl font-semibold tracking-tight">{t(locale, "wishlist.title")}</h1>
      <p className="mt-2 text-sm text-ink-500">{t(locale, "wishlist.subtitle")}</p>

      {cards.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-ink-200 py-20 text-center">
          <Heart size={32} className="mx-auto text-ink-300" />
          <p className="mt-4 font-display text-2xl">{t(locale, "wishlist.empty")}</p>
          <p className="mt-2 text-sm text-ink-500">{t(locale, "wishlist.emptyHint")}</p>
          <Link href="/products" className="btn-primary mt-6">
            {t(locale, "wishlist.browse")}
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {cards.map(({ id, card }) => (
            <div key={id} className="relative">
              <ProductCard product={card} />
              <div className="absolute end-2 top-2 z-10">
                <WishlistButton productId={id} initiallyWishlisted isLoggedIn />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
