import Link from "next/link";
import { ArrowRight, Leaf, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { NewsletterForm } from "@/components/newsletter-form";
import { getLocale, t } from "@/lib/i18n/server";
import { localizeCategoryName } from "@/lib/i18n/catalog-ar";
import { formatPrice } from "@/lib/money";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";

export const dynamic = "force-dynamic";

type RawProduct = {
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: { url: string; alt: string | null }[];
  category: { name: string; slug: string } | null;
  reviews: { rating: number }[];
};

function toCard(product: RawProduct): ProductCardProduct {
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
}

export default async function HomePage() {
  const locale = getLocale();
  const [categories, featured, newest] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { featured: true, active: true },
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        category: { select: { name: true, slug: true } },
        reviews: { select: { rating: true } }
      },
      orderBy: { createdAt: "asc" },
      take: 8
    }),
    prisma.product.findMany({
      where: { active: true },
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        category: { select: { name: true, slug: true } },
        reviews: { select: { rating: true } }
      },
      orderBy: { createdAt: "desc" },
      take: 4
    })
  ]);

  const valueProps = [
    {
      icon: Truck,
      title: t(locale, "home.valueShippingTitle", { amount: formatPrice(FREE_SHIPPING_THRESHOLD) }),
      text: t(locale, "home.valueShippingText")
    },
    {
      icon: RotateCcw,
      title: t(locale, "home.valueReturnsTitle"),
      text: t(locale, "home.valueReturnsText")
    },
    {
      icon: Leaf,
      title: t(locale, "home.valueImpactTitle"),
      text: t(locale, "home.valueImpactText")
    },
    {
      icon: ShieldCheck,
      title: t(locale, "home.valueLastTitle"),
      text: t(locale, "home.valueLastText")
    }
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[72vh] w-full overflow-hidden bg-ink-100 sm:min-h-[82vh]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1800&q=80"
          alt="Vecloes youth streetwear"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-ink-950/35 to-ink-950/20" />
        <div className="container-page relative flex min-h-[72vh] items-end py-12 sm:min-h-[82vh] sm:items-center sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#F9ECE5]/80">{t(locale, "home.heroLabel")}</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#F9ECE5] sm:text-6xl lg:text-7xl">
              {t(locale, "home.heroSlogan")}
            </h1>
            <div className="mt-8">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#F9ECE5] px-7 py-3.5 text-sm font-medium text-ink-900 transition hover:bg-white"
              >
                {t(locale, "home.shopCollection")} <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="container-page mt-16 sm:mt-20">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-100 bg-ink-100 lg:grid-cols-4">
          {valueProps.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-white p-5 sm:p-6">
              <Icon size={20} className="text-clay-600" />
              <p className="mt-3 text-sm font-medium">{title}</p>
              <p className="mt-1 text-xs text-ink-500">{text}</p>
            </div>
          ))}
        </div>
      </section>


      {/* Featured */}
      <section className="container-page mt-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-ink-400">{t(locale, "home.curated")}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {t(locale, "home.theEdit")}
            </h2>
          </div>
          <Link href="/products" className="text-sm link-underline">
            {t(locale, "home.seeEverything")}
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={toCard(product)} />
          ))}
        </div>
      </section>
      {/* Categories */}
      <section className="container-page mt-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-ink-400">{t(locale, "home.browse")}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {t(locale, "home.shopByCategory")}
            </h2>
          </div>
          <Link href="/products" className="hidden text-sm link-underline sm:block">
            {t(locale, "home.viewAllProducts")}
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => {
            const name = localizeCategoryName(category.slug, category.name, locale);
            return (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className={index === 0 ? "group col-span-2 row-span-2 lg:col-span-2" : "group"}
              >
                <div className="relative h-full overflow-hidden rounded-2xl bg-ink-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.image ?? ""}
                    alt={name}
                    className={
                      index === 0
                        ? "aspect-[4/3] h-full w-full object-cover transition duration-500 group-hover:scale-105 lg:aspect-auto"
                        : "aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105"
                    }
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/50 to-transparent" />
                  <div className="absolute bottom-3 inset-x-3">
                    <p className="text-sm font-medium text-white">{name}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Editorial */}
      <section className="container-page mt-24">
        <div className="grid overflow-hidden rounded-3xl bg-ink-900 text-white lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-xs uppercase tracking-[0.2em] text-white/50">
              {t(locale, "home.promise")}
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
              {t(locale, "home.promiseTitle")}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
              {t(locale, "home.promiseBody")}
            </p>
            <div className="mt-8 grid grid-cols-3 gap-6">
              <div>
                <p className="font-display text-2xl">92%</p>
                <p className="mt-1 text-xs text-white/60">{t(locale, "home.statFibres")}</p>
              </div>
              <div>
                <p className="font-display text-2xl">{t(locale, "home.statYearsValue")}</p>
                <p className="mt-1 text-xs text-white/60">{t(locale, "home.statGuarantee")}</p>
              </div>
              <div>
                <p className="font-display text-2xl">30</p>
                <p className="mt-1 text-xs text-white/60">{t(locale, "home.statReturnsCaption")}</p>
              </div>
            </div>
            <Link
              href="/products"
              className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-ink-900 transition hover:bg-ink-100"
            >
              {t(locale, "home.shopCollection")} <ArrowRight size={16} className="rtl:rotate-180" />
            </Link>
          </div>
          <div className="min-h-[300px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=80"
              alt="Vecloes youth clothing"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-page mt-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-ink-400">{t(locale, "home.justLanded")}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {t(locale, "footer.newArrivals")}
            </h2>
          </div>
          <Link href="/products?sort=newest" className="text-sm link-underline">
            {t(locale, "header.newIn")}
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4">
          {newest.map((product) => (
            <ProductCard key={product.slug} product={toCard(product)} />
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="container-page mt-24">
        <div className="rounded-3xl bg-clay-700 px-6 py-14 text-center sm:px-12">
          <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            {t(locale, "home.joinList")}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/70">
            {t(locale, "home.joinBody")}
          </p>
          <div className="mt-7 flex justify-center">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
