import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true }
  });

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm link-underline">
          ← Back to products
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">
          New product
        </h1>
        <p className="mt-1 text-sm text-ink-500">Add a new piece to your catalog.</p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
          Create a{" "}
          <Link href="/admin/categories" className="link-underline font-medium">
            category
          </Link>{" "}
          before adding products.
        </div>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  );
}
