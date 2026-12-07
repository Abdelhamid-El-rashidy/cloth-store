import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseColors, parseStringArray, parseSizeGuide } from "@/lib/utils";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const locale = getLocale();
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id },
      include: { images: { orderBy: { position: "asc" } } }
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })
  ]);

  if (!product) notFound();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/admin/products" className="text-sm link-underline">
            {t(locale, "admin.backToProducts")}
          </Link>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            {t(locale, "admin.editProduct")}
          </h1>
          <p className="mt-1 text-sm text-ink-500">{product.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="btn-secondary px-4 py-2 text-sm"
          >
            {t(locale, "admin.viewInStore")}
          </Link>
          <DeleteButton
            endpoint={`/api/admin/products/${product.id}`}
            label={t(locale, "admin.deleteProduct")}
            confirmText={t(locale, "admin.deleteProductConfirm", { name: product.name })}
            redirectTo="/admin/products"
            className="border border-red-200 bg-white px-4 py-2 text-sm hover:bg-red-50"
          />
        </div>
      </div>

      <ProductForm
        categories={categories}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          details: parseStringArray(product.details),
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          sku: product.sku,
          stock: product.stock,
          sizes: parseStringArray(product.sizes),
          colors: parseColors(product.colors),
          images: product.images.map((image) => image.url),
          sizeGuide: parseSizeGuide(product.sizeGuide),
          categoryId: product.categoryId,
          featured: product.featured,
          active: product.active
        }}
      />
    </div>
  );
}
