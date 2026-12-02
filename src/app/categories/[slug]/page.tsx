import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { getLocale, t } from "@/lib/i18n/server";
import { localizeCategoryDescription, localizeCategoryName } from "@/lib/i18n/catalog-ar";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const category = await prisma.category.findUnique({
    where: { slug: params.slug },
    select: { name: true, slug: true, description: true }
  });
  if (!category) return { title: "Category not found" };
  const locale = getLocale();
  return {
    title: localizeCategoryName(category.slug, category.name, locale),
    description:
      localizeCategoryDescription(category.slug, category.description, locale) ?? undefined
  };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const locale = getLocale();
  const category = await prisma.category.findUnique({
    where: { slug: params.slug },
    include: {
      products: {
        where: { active: true },
        include: {
          images: { orderBy: { position: "asc" }, take: 1 },
          category: { select: { name: true, slug: true } },
          reviews: { select: { rating: true } }
        },
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!category) notFound();

  const categoryName = localizeCategoryName(category.slug, category.name, locale);
  const categoryDescription =
    localizeCategoryDescription(category.slug, category.description, locale) ??
    t(locale, "products.descriptionAll");

  const cards: ProductCardProduct[] = category.products.map((product) => {
    const count = product.reviews.length;
    return {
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
  });

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="relative overflow-hidden rounded-3xl bg-ink-900">
        {category.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={category.image}
            alt={categoryName}
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
        )}
        <div className="relative max-w-2xl px-6 py-16 sm:px-12 sm:py-20">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">{t(locale, "home.shopByCategory")}</p>
          <h1 className="mt-3 font-display text-5xl font-semibold text-white">{categoryName}</h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80">
            {categoryDescription}
          </p>
          <Link
            href={`/products?category=${category.slug}`}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-ink-900 transition hover:bg-ink-100"
          >
            {t(locale, "products.filterSort")} <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>

      <div className="mt-12 flex items-center justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wide text-ink-500">
          {t(locale, "common.items", { count: cards.length })}
        </h2>
        <Link href="/products" className="text-sm link-underline">
          {t(locale, "footer.allProducts")}
        </Link>
      </div>

      {cards.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-ink-200 py-20 text-center">
          <p className="font-display text-2xl">{t(locale, "products.nothing")}</p>
          <p className="mt-2 text-sm text-ink-500">{t(locale, "products.nothingHint")}</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {cards.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
