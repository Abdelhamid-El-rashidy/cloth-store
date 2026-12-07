import Link from "next/link";
import {
  ArrowUpRight,
  DollarSign,
  Package,
  ShoppingCart,
  Users
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { getLocale, t } from "@/lib/i18n/server";
import { OrderStatusBadge } from "@/components/order-status-badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const locale = getLocale();
  const [revenueAgg, orderCount, productCount, customerCount, recentOrders, lowStock] =
    await Promise.all([
      prisma.order.aggregate({
        _sum: { total: true },
        where: { paymentStatus: "PAID", status: { not: "CANCELLED" } }
      }),
      prisma.order.count(),
      prisma.product.count({ where: { active: true } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.order.findMany({
        include: { items: { select: { quantity: true } } },
        orderBy: { createdAt: "desc" },
        take: 6
      }),
      prisma.product.findMany({
        where: { active: true, stock: { lte: 5 } },
        include: { images: { orderBy: { position: "asc" }, take: 1 } },
        orderBy: { stock: "asc" },
        take: 5
      })
    ]);

  const topGroups = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    where: { productId: { not: null } },
    orderBy: { _sum: { quantity: "desc" } },
    take: 5
  });
  const topIds = topGroups.map((group) => group.productId!).filter(Boolean);
  const topProducts = topIds.length
    ? await prisma.product.findMany({
        where: { id: { in: topIds } },
        select: { id: true, name: true, slug: true, price: true }
      })
    : [];
  const topMap = new Map(topProducts.map((p) => [p.id, p]));

  const revenue = revenueAgg._sum.total ?? 0;

  const stats = [
    {
      label: t(locale, "admin.revenue"),
      value: formatPrice(revenue),
      icon: DollarSign,
      hint: t(locale, "admin.paidOrders")
    },
    {
      label: t(locale, "admin.orders"),
      value: String(orderCount),
      icon: ShoppingCart,
      hint: t(locale, "admin.allTime")
    },
    {
      label: t(locale, "admin.products"),
      value: String(productCount),
      icon: Package,
      hint: t(locale, "admin.active")
    },
    {
      label: t(locale, "admin.customers"),
      value: String(customerCount),
      icon: Users,
      hint: t(locale, "admin.registered")
    }
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {t(locale, "admin.dashboard")}
          </h1>
          <p className="mt-1 text-sm text-ink-500">{t(locale, "admin.dashboardSubtitle")}</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary px-4 py-2.5 text-sm">
          {t(locale, "admin.addProduct")}
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, hint }) => (
          <div key={label} className="rounded-2xl border border-ink-100 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wide text-ink-400">{label}</span>
              <Icon size={16} className="text-ink-400" />
            </div>
            <p className="mt-3 font-display text-2xl font-semibold">{value}</p>
            <p className="mt-0.5 text-xs text-ink-400">{hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-ink-100 bg-white">
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <h2 className="font-display text-lg font-semibold">
              {t(locale, "admin.recentOrders")}
            </h2>
            <Link href="/admin/orders" className="text-xs link-underline">
              {t(locale, "common.viewAll")}
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-ink-500">{t(locale, "admin.noOrdersYet")}</p>
          ) : (
            <div className="divide-y divide-ink-100">
              {recentOrders.map((order) => {
                const items = order.items.reduce((sum, item) => sum + item.quantity, 0);
                return (
                  <div key={order.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-mono text-sm font-medium hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="truncate text-xs text-ink-400">
                        {order.email} · {t(locale, "common.items", { count: items })} ·{" "}
                        {formatDate(order.createdAt, locale)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-sm font-medium">{formatPrice(order.total)}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-ink-100 bg-white">
            <div className="border-b border-ink-100 px-5 py-4">
              <h2 className="font-display text-lg font-semibold">{t(locale, "admin.lowStock")}</h2>
            </div>
            {lowStock.length === 0 ? (
              <p className="p-5 text-sm text-ink-500">{t(locale, "admin.wellStocked")}</p>
            ) : (
              <div className="divide-y divide-ink-100">
                {lowStock.map((product) => (
                  <Link
                    key={product.id}
                    href={`/admin/products/${product.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-ink-50"
                  >
                    <div className="h-10 w-9 shrink-0 overflow-hidden rounded bg-ink-100">
                      {product.images[0] && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.images[0].url}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{product.name}</p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-red-600">
                      {t(locale, "admin.left", { count: product.stock })}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-ink-100 bg-white">
            <div className="border-b border-ink-100 px-5 py-4">
              <h2 className="font-display text-lg font-semibold">
                {t(locale, "admin.topSellers")}
              </h2>
            </div>
            {topGroups.length === 0 ? (
              <p className="p-5 text-sm text-ink-500">{t(locale, "admin.noSalesData")}</p>
            ) : (
              <div className="divide-y divide-ink-100">
                {topGroups.map((group) => {
                  const product = group.productId ? topMap.get(group.productId) : null;
                  if (!product) return null;
                  return (
                    <Link
                      key={product.id}
                      href={`/admin/products/${product.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-ink-50"
                    >
                      <p className="truncate text-sm">{product.name}</p>
                      <span className="shrink-0 text-xs text-ink-500">
                        {t(locale, "admin.sold", { count: group._sum.quantity ?? 0 })}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-ink-100 bg-white p-5">
        <h2 className="font-display text-lg font-semibold">{t(locale, "admin.quickActions")}</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <Link href="/admin/products/new" className="flex items-center justify-between rounded-lg border border-ink-100 px-4 py-3 text-sm hover:border-ink-900">
            {t(locale, "admin.addAProduct")} <ArrowUpRight size={15} />
          </Link>
          <Link href="/admin/orders" className="flex items-center justify-between rounded-lg border border-ink-100 px-4 py-3 text-sm hover:border-ink-900">
            {t(locale, "admin.fulfilOrders")} <ArrowUpRight size={15} />
          </Link>
          <Link href="/admin/categories" className="flex items-center justify-between rounded-lg border border-ink-100 px-4 py-3 text-sm hover:border-ink-900">
            {t(locale, "admin.manageCategories")} <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
