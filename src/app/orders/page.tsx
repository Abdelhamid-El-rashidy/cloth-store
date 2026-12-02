import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale();
  return { title: t(locale, "orders.title") };
}

export default async function OrdersPage() {
  const locale = getLocale();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { select: { id: true, quantity: true } } },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="font-display text-4xl font-semibold tracking-tight">{t(locale, "orders.title")}</h1>
      <p className="mt-2 text-sm text-ink-500">{t(locale, "orders.subtitle")}</p>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-ink-200 py-20 text-center">
          <Package size={32} className="mx-auto text-ink-300" />
          <p className="mt-4 font-display text-2xl">{t(locale, "orders.empty")}</p>
          <p className="mt-2 text-sm text-ink-500">{t(locale, "orders.emptyHint")}</p>
          <Link href="/products" className="btn-primary mt-6">
            {t(locale, "orders.startShopping")}
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <div
                key={order.id}
                className="flex flex-col gap-4 rounded-2xl border border-ink-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-ink-400">{t(locale, "orders.orderLabel")}</p>
                    <p className="mt-0.5 font-mono text-sm font-medium">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-ink-400">{t(locale, "orders.placedLabel")}</p>
                    <p className="mt-0.5 text-sm">{formatDate(order.createdAt, locale)}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-ink-400">{t(locale, "orders.items")}</p>
                    <p className="mt-0.5 text-sm">{itemCount}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-ink-400">{t(locale, "common.total")}</p>
                    <p className="mt-0.5 text-sm font-medium">{formatPrice(order.total)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <Link
                    href={`/orders/${order.id}`}
                    className="btn-secondary px-4 py-2 text-sm"
                  >
                    {t(locale, "orders.viewDetails")}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
