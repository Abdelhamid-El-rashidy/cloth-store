import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { formatDate, cn } from "@/lib/utils";
import { ORDER_STATUSES } from "@/lib/constants";
import { getLocale, t } from "@/lib/i18n/server";
import { OrderStatusBadge } from "@/components/order-status-badge";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams
}: {
  searchParams: { status?: string | string[] };
}) {
  const locale = getLocale();
  const status =
    typeof searchParams.status === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(searchParams.status)
      ? searchParams.status
      : "";

  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    include: {
      items: { select: { quantity: true } },
      user: { select: { name: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const filters = [{ value: "", label: t(locale, "admin.all") }, ...ORDER_STATUSES.map((value) => ({
    value,
    label: t(locale, `status.${value}`)
  }))];

  return (
    <div>
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {t(locale, "admin.orders")}
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          {t(locale, "admin.ordersInView", { count: orders.length })}
        </p>
      </div>

      <div className="hide-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        {filters.map((filter) => {
          const href = filter.value ? `/admin/orders?status=${filter.value}` : "/admin/orders";
          const active = status === filter.value;
          return (
            <Link
              key={filter.value || "all"}
              href={href}
              className={cn(
                "shrink-0 rounded-full border px-4 py-1.5 text-sm transition",
                active
                  ? "border-ink-900 bg-ink-900 text-white"
                  : "border-ink-200 bg-white text-ink-600 hover:border-ink-900"
              )}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-ink-100 bg-white">
        <div className="hidden grid-cols-[1fr_1.4fr_0.8fr_0.8fr_1fr_auto] gap-4 border-b border-ink-100 px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-ink-400 md:grid">
          <span>{t(locale, "admin.order")}</span>
          <span>{t(locale, "admin.customer")}</span>
          <span>{t(locale, "admin.date")}</span>
          <span>{t(locale, "common.total")}</span>
          <span>{t(locale, "common.status")}</span>
          <span className="text-end">{t(locale, "admin.view")}</span>
        </div>

        {orders.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-500">
            {t(locale, "admin.noOrdersInView")}
          </p>
        ) : (
          <div className="divide-y divide-ink-100">
            {orders.map((order) => {
              const items = order.items.reduce((sum, item) => sum + item.quantity, 0);
              return (
                <div
                  key={order.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3.5 md:grid-cols-[1fr_1.4fr_0.8fr_0.8fr_1fr_auto] md:px-5"
                >
                  <div>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono text-sm font-medium hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-[11px] text-ink-400 md:hidden">
                      {formatDate(order.createdAt, locale)} · {formatPrice(order.total)}
                    </p>
                  </div>
                  <div className="hidden min-w-0 md:block">
                    <p className="truncate text-sm text-ink-700">
                      {order.user?.name ?? t(locale, "admin.guest")}
                    </p>
                    <p className="truncate text-[11px] text-ink-400">{order.email}</p>
                  </div>
                  <span className="hidden text-sm text-ink-600 md:block">
                    {formatDate(order.createdAt, locale)}
                  </span>
                  <div className="hidden md:block">
                    <p className="text-sm">{formatPrice(order.total)}</p>
                    <p className="text-[11px] text-ink-400">
                      {t(locale, "common.items", { count: items })}
                    </p>
                  </div>
                  <div className="flex md:block">
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="justify-self-end rounded-lg px-2.5 py-1.5 text-xs text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
                  >
                    {t(locale, "admin.view")}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
