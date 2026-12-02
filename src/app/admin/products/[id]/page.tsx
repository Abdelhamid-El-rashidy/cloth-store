import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseColors, parseStringArray } from "@/lib/utils";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteButton } from "@/components/admin/delete-button";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: { id: string } }) {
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
            ← Back to products
          </Link>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            Edit product
          </h1>
          <p className="mt-1 text-sm text-ink-500">{product.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="btn-secondary px-4 py-2 text-sm"
          >
            View in store
          </Link>
          <DeleteButton
            endpoint={`/api/admin/products/${product.id}`}
            label="Delete product"
            confirmText={`Delete "${product.name}"? This cannot be undone.`}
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
          categoryId: product.categoryId,
          featured: product.featured,
          active: product.active
        }}
      />
    </div>
  );
}
