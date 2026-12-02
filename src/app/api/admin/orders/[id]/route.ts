import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { orderStatusSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  const parsed = orderStatusSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true }
  });
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const { status, paymentStatus } = parsed.data;
  const isCancelling = status === "CANCELLED" && order.status !== "CANCELLED";
  const nextPaymentStatus =
    paymentStatus ??
    (isCancelling && order.paymentStatus === "PAID" ? "REFUNDED" : order.paymentStatus);
  const nextStatus =
    nextPaymentStatus === "PAID" && status === "PENDING" ? "PROCESSING" : status;

  const updated = await prisma.$transaction(async (tx) => {
    if (isCancelling) {
      for (const item of order.items) {
        if (item.productId) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } }
          });
        }
      }
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        status: nextStatus,
        paymentStatus: nextPaymentStatus
      }
    });
  });

  return NextResponse.json({ order: updated });
}
