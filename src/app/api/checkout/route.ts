import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validators";
import { computeTotals } from "@/lib/money";
import { generateOrderNumber } from "@/lib/utils";

class StockError extends Error {}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to check out." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout details." },
        { status: 400 }
      );
    }

    const { email, shippingAddress, items, paymentMethod, paymentReference, notes } = parsed.data;

    const productIds = Array.from(new Set(items.map((item) => item.productId)));
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, active: true },
      include: { images: { orderBy: { position: "asc" }, take: 1 } }
    });
    const productMap = new Map(products.map((product) => [product.id, product]));

    const lineItems: Array<{
      product: (typeof products)[number];
      item: (typeof items)[number];
    }> = [];
    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: "One of the items in your bag is no longer available." },
          { status: 409 }
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `${product.name} is low on stock — only ${product.stock} left. Please update your bag.`
          },
          { status: 409 }
        );
      }
      lineItems.push({ product, item });
    }

    const subtotal = lineItems.reduce(
      (sum, { product, item }) => sum + product.price * item.quantity,
      0
    );
    const totals = computeTotals(subtotal);

    // Manual payments (InstaPay / mobile wallets) stay PENDING until an admin
    // verifies the transfer reference. Cash on delivery is collected on arrival.
    const reference =
      paymentMethod === "COD" ? null : (paymentReference?.trim() || null);

    const order = await prisma.$transaction(async (tx) => {
      for (const { product, item } of lineItems) {
        const updated = await tx.product.updateMany({
          where: { id: product.id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } }
        });
        if (updated.count === 0) {
          throw new StockError(`${product.name} is no longer available in that quantity.`);
        }
      }

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: user.id,
          email,
          status: "PENDING",
          paymentStatus: "PENDING",
          paymentMethod,
          paymentRef: reference,
          subtotal: totals.subtotal,
          shipping: totals.shipping,
          tax: totals.tax,
          total: totals.total,
          shippingAddress: JSON.stringify(shippingAddress),
          notes: notes || null,
          items: {
            create: lineItems.map(({ product, item }) => ({
              productId: product.id,
              name: product.name,
              price: product.price,
              quantity: item.quantity,
              size: item.size ?? null,
              color: item.color ?? null,
              image: product.images[0]?.url ?? null
            }))
          }
        }
      });
    });

    return NextResponse.json(
      { orderId: order.id, orderNumber: order.orderNumber },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof StockError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("checkout error", error);
    return NextResponse.json(
      { error: "We could not process your order. Please try again." },
      { status: 500 }
    );
  }
}
