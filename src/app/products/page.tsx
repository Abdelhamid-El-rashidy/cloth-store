import Link from "next/link";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CatalogToolbar } from "@/components/catalog-toolbar";
import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { getLocale, t } from "@/lib/i18n/server";
import {
  arabicProductSlugsMatching,
  localizeCategoryDescription,
  localizeCategoryName
} from "@/lib/i18n/catalog-ar";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function ProductsPage({
  searchParams
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const locale = getLocale();
  const query = first(searchParams.q).trim();
  const categorySlug = first(searchParams.category).trim();
  const sort = first(searchParams.sort) || "newest";
  const page = Math.max(1, Number.parseInt(first(searchParams.page) || "1", 10) || 1);

  const where: Prisma.ProductWhereInput = { active: true };
  if (categorySlug) where.category = { slug: categorySlug };
  if (query) {
    const matches: Prisma.ProductWhereInput[] = [
      { name: { contains: query } },
      { description: { contains: query } },
      { category: { name: { contains: query } } }
    ];
    const arabicSlugs = locale === "ar" ? arabicProductSlugsMatching(query) : [];
    if (arabicSlugs.length) matches.push({ slug: { in: arabicSlugs } });
    where.OR = matches;
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price-asc"
      ? { price: "asc" }
      : sort === "price-desc"
        ? { price: "desc" }
        : sort === "name"
          ? { name: "asc" }
          : { createdAt: "desc" };

  const [products, total, categories, activeCategory] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        category: { select: { name: true, slug: true } },
        reviews: { select: { rating: true } }
      },
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true } }),
    categorySlug
      ? prisma.category.findUnique({
          where: { slug: categorySlug },
          select: { name: true, slug: true, description: true }
        })
      : Promise.resolve(null)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function pageHref(target: number) {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (categorySlug) params.set("category", categorySlug);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  const cards: ProductCardProduct[] = products.map((product) => {
    const reviewCount = product.reviews.length;
    const rating = reviewCount
      ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
      : undefined;
    return {
      slug: product.slug,
      name: product.name,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      stock: product.stock,
      images: product.images,
      category: product.category,
      rating,
      reviewCount
    };
  });

  const categoryName = activeCategory
    ? localizeCategoryName(activeCategory.slug, activeCategory.name, locale)
    : null;
  const title = query
    ? t(locale, "products.resultsFor", { query })
    : categoryName ?? t(locale, "products.allTitle");

  return (
    <div className="container-page py-10 sm:py-14">
      <nav className="mb-6 flex items-center gap-2 text-xs text-ink-400">
        <Link href="/" className="hover:text-ink-700">
          {t(locale, "common.home")}
        </Link>
        <span>/</span>
        <span className="text-ink-700">{categoryName ?? t(locale, "common.shop")}</span>
      </nav>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 max-w-xl text-sm text-ink-500">
            {activeCategory
              ? localizeCategoryDescription(
                  activeCategory.slug,
                  activeCategory.description,
                  locale
                ) ?? t(locale, "products.descriptionAll")
              : t(locale, "products.descriptionAll")}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <CatalogToolbar
          categories={categories}
          total={total}
          currentQuery={query}
          currentCategory={categorySlug}
          currentSort={sort}
        />
      </div>

      {cards.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-ink-200 py-20 text-center">
          <p className="font-display text-2xl">{t(locale, "products.nothing")}</p>
          <p className="mt-2 text-sm text-ink-500">{t(locale, "products.nothingHint")}</p>
          <Link href="/products" className="btn-primary mt-6">
            {t(locale, "products.clearFilters")}
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {cards.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-14 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={pageHref(page - 1)} className="btn-secondary px-4 py-2 text-sm">
              {t(locale, "products.previous")}
            </Link>
          )}
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((target) => (
            <Link
              key={target}
              href={pageHref(target)}
              className={
                target === page
                  ? "flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-sm text-white"
                  : "flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 text-sm text-ink-600 hover:border-ink-900"
              }
            >
              {target}
            </Link>
          ))}
          {page < totalPages && (
            <Link href={pageHref(page + 1)} className="btn-secondary px-4 py-2 text-sm">
              {t(locale, "products.next")}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
