import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/admin/category-manager";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const locale = getLocale();
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" }
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {t(locale, "admin.categories")}
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          {t(locale, "admin.categoriesSubtitle")}
        </p>
      </div>

      <CategoryManager
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          image: category.image,
          productCount: category._count.products
        }))}
      />
    </div>
  );
}
