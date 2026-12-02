import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to review." }, { status: 401 });
  }

  const parsed = reviewSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review." },
      { status: 400 }
    );
  }

  const { productId, rating, title, body } = parsed.data;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true }
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId: user.id, productId } }
  });
  if (existing) {
    return NextResponse.json(
      { error: "You have already reviewed this product." },
      { status: 409 }
    );
  }

  const review = await prisma.review.create({
    data: {
      userId: user.id,
      productId,
      rating,
      title: title || null,
      body
    }
  });

  return NextResponse.json({ review }, { status: 201 });
}
