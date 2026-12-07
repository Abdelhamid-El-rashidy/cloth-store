import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { getLocale, t } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { OrderStatusForm } from "@/components/admin/order-status-form";

export const dynamic = "force-dynamic";

type ShippingAddress = {
  fullName?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
};

export default async function AdminOrderDetailPage({
  params
}: {
  params: { id: string };
}) {
  const locale = getLocale();
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true } }
    }
  });

  if (!order) notFound();

  let address: ShippingAddress = {};
  try {
    address = JSON.parse(order.shippingAddress) as ShippingAddress;
  } catch {
    address = {};
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/orders" className="text-sm link-underline">
          {t(locale, "admin.backToOrders")}
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {order.orderNumber}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-sm text-ink-500">
          {t(locale, "admin.placedOn", {
            date: formatDate(order.createdAt, locale),
            email: order.email
          })}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="rounded-2xl border border-ink-100 bg-white">
          <h2 className="border-b border-ink-100 px-5 py-4 font-display text-lg font-semibold">
            {t(locale, "admin.items")}
          </h2>
          <ul className="divide-y divide-ink-100">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-4 p-4 sm:p-5">
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                  {item.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-1 items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="mt-1 text-xs text-ink-500">
                      {[
                        item.size && t(locale, "admin.size", { size: item.size }),
                        item.color,
                        t(locale, "cart.qty", { count: item.quantity })
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-ink-400">
                      {item.productId ?? t(locale, "admin.productRemoved")}
                    </p>
                  </div>
                  <p className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-ink-100 p-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">{t(locale, "common.subtotal")}</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-500">{t(locale, "common.shipping")}</dt>
              <dd>
                {order.shipping === 0 ? t(locale, "common.free") : formatPrice(order.shipping)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-500">{t(locale, "common.vat")}</dt>
              <dd>{formatPrice(order.tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-3 text-base font-semibold">
              <dt>{t(locale, "common.total")}</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="font-display text-lg font-semibold">
              {t(locale, "admin.updateStatus")}
            </h2>
            <div className="mt-4">
              <OrderStatusForm
                orderId={order.id}
                status={order.status}
                paymentStatus={order.paymentStatus}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-ink-100 bg-white p-5 text-sm">
            <h2 className="font-display text-lg font-semibold">
              {t(locale, "admin.customer")}
            </h2>
            <p className="mt-3 font-medium">{order.user?.name ?? t(locale, "admin.guest")}</p>
            <p className="text-ink-500">{order.email}</p>
            <dl className="mt-3 space-y-1.5 border-t border-ink-100 pt-3 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-400">{t(locale, "admin.method")}</dt>
                <dd className="text-end">
                  {t(locale, `payment.${order.paymentMethod}` as MessageKey)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-400">{t(locale, "admin.paymentStatus")}</dt>
                <dd className="text-end">
                  {t(locale, `paymentStatus.${order.paymentStatus}` as MessageKey)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-400">{t(locale, "admin.transferRef")}</dt>
                <dd className="break-all text-end font-mono">{order.paymentRef ?? "—"}</dd>
              </div>
            </dl>
            {order.paymentStatus !== "PAID" && order.paymentMethod !== "COD" && (
              <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800">
                {t(locale, "admin.confirmTransfer")}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-ink-100 bg-white p-5 text-sm">
            <h2 className="font-display text-lg font-semibold">
              {t(locale, "admin.shippingAddress")}
            </h2>
            <address className="mt-3 not-italic leading-relaxed text-ink-700">
              {address.fullName && <p className="font-medium">{address.fullName}</p>}
              {address.line1 && <p>{address.line1}</p>}
              {address.line2 && <p>{address.line2}</p>}
              <p>
                {[address.city, address.state, address.postalCode].filter(Boolean).join(", ")}
              </p>
              {address.country && <p>{address.country}</p>}
              {address.phone && <p className="text-ink-500">{address.phone}</p>}
            </address>
            {order.notes && (
              <div className="mt-4 border-t border-ink-100 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                  {t(locale, "admin.notes")}
                </p>
                <p className="mt-1 text-ink-600">{order.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
