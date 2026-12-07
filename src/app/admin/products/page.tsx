import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { DeleteButton } from "@/components/admin/delete-button";
import { cn } from "@/lib/utils";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams
}: {
  searchParams: { q?: string | string[] };
}) {
  const locale = getLocale();
  const query = typeof searchParams.q === "string" ? searchParams.q.trim() : "";

  const products = await prisma.product.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query } },
            { sku: { contains: query } }
          ]
        }
      : undefined,
    include: {
      category: { select: { name: true } },
      images: { orderBy: { position: "asc" }, take: 1 }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {t(locale, "admin.products")}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {t(locale, "admin.productsInCatalog", { count: products.length })}
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary px-4 py-2.5 text-sm">
          <Plus size={16} /> {t(locale, "admin.addProduct")}
        </Link>
      </div>

      <form action="/admin/products" className="relative mt-6 max-w-sm">
        <Search
          size={16}
          className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400"
        />
        <input
          name="q"
          defaultValue={query}
          placeholder={t(locale, "admin.searchProducts")}
          className="input ps-10"
        />
      </form>

      <div className="mt-5 overflow-hidden rounded-2xl border border-ink-100 bg-white">
        <div className="hidden grid-cols-[2.4fr_1fr_0.8fr_0.6fr_1fr_auto] gap-4 border-b border-ink-100 px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-ink-400 md:grid">
          <span>{t(locale, "admin.product")}</span>
          <span>{t(locale, "admin.category")}</span>
          <span>{t(locale, "admin.price")}</span>
          <span>{t(locale, "admin.stock")}</span>
          <span>{t(locale, "common.status")}</span>
          <span className="text-end">{t(locale, "admin.actions")}</span>
        </div>

        {products.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-500">
            {t(locale, "admin.noProductsFound")}
          </p>
        ) : (
          <div className="divide-y divide-ink-100">
            {products.map((product) => (
              <div
                key={product.id}
                className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3.5 md:grid-cols-[2.4fr_1fr_0.8fr_0.6fr_1fr_auto] md:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-12 w-10 shrink-0 overflow-hidden rounded bg-ink-100">
                    {product.images[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.images[0].url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="block truncate text-sm font-medium hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="truncate font-mono text-[11px] text-ink-400">{product.sku}</p>
                  </div>
                </div>

                <span className="hidden text-sm text-ink-600 md:block">
                  {product.category.name}
                </span>
                <span className="hidden text-sm md:block">{formatPrice(product.price)}</span>
                <span
                  className={cn(
                    "hidden text-sm md:block",
                    product.stock <= 5 ? "font-medium text-red-600" : "text-ink-700"
                  )}
                >
                  {product.stock}
                </span>

                <div className="hidden flex-wrap gap-1.5 md:flex">
                  <span
                    className={cn(
                      "badge",
                      product.active
                        ? "bg-sage-100 text-sage-800"
                        : "bg-ink-100 text-ink-500"
                    )}
                  >
                    {product.active ? t(locale, "admin.active") : t(locale, "admin.draft")}
                  </span>
                  {product.featured && (
                    <span className="badge bg-clay-100 text-clay-700">
                      {t(locale, "admin.featured")}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-1">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="rounded-lg px-2.5 py-1.5 text-xs text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
                  >
                    {t(locale, "admin.edit")}
                  </Link>
                  <DeleteButton
                    endpoint={`/api/admin/products/${product.id}`}
                    confirmText={t(locale, "admin.deleteProductConfirm", { name: product.name })}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
