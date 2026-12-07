import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const locale = getLocale();
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true }
  });

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm link-underline">
          {t(locale, "admin.backToProducts")}
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">
          {t(locale, "admin.newProduct")}
        </h1>
        <p className="mt-1 text-sm text-ink-500">{t(locale, "admin.newProductSubtitle")}</p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
          {t(locale, "admin.createCategoryBefore1")}{" "}
          <Link href="/admin/categories" className="link-underline font-medium">
            {t(locale, "admin.createCategoryLink")}
          </Link>{" "}
          {t(locale, "admin.createCategoryBefore2")}
        </div>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  );
}
