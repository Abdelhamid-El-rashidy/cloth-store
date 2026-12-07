import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { productSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const parsed = productSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = slugify(data.slug || data.name);

  try {
    const product = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: params.id } });
      return tx.product.update({
        where: { id: params.id },
        data: {
          name: data.name,
          slug,
          description: data.description,
          details: JSON.stringify(data.details ?? []),
          price: data.price,
          compareAtPrice: data.compareAtPrice ?? null,
          sku: data.sku,
          stock: data.stock,
          sizes: JSON.stringify(data.sizes ?? []),
          colors: JSON.stringify(data.colors ?? []),
          sizeGuide: JSON.stringify(data.sizeGuide ?? []),
          featured: data.featured ?? false,
          active: data.active ?? true,
          categoryId: data.categoryId,
          images: {
            create: data.images.map((url, index) => ({
              url,
              alt: `${data.name} — view ${index + 1}`,
              position: index
            }))
          }
        }
      });
    });

    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "A product with that slug or SKU already exists." },
        { status: 409 }
      );
    }
    console.error("update product error", error);
    return NextResponse.json({ error: "Could not update product." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  await prisma.product.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
