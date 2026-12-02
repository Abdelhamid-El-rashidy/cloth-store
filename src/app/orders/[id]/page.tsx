import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getPaymentAccounts, type PaymentAccounts } from "@/lib/payments";
import { formatPrice } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { getLocale, t } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n";
import { localizeColor, localizeGovernorate, localizeProduct } from "@/lib/i18n/catalog-ar";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale();
  return { title: t(locale, "order.detailsTitle") };
}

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

export default async function OrderDetailPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { success?: string };
}) {
  const locale = getLocale();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/orders/${params.id}`);

  const order = await prisma.order.findFirst({
    where: {
      id: params.id,
      ...(user.role === "ADMIN" ? {} : { userId: user.id })
    },
    include: { items: true }
  });

  if (!order) notFound();

  let address: ShippingAddress = {};
  try {
    address = JSON.parse(order.shippingAddress) as ShippingAddress;
  } catch {
    address = {};
  }

  const productIds = [...new Set(order.items.map((i) => i.productId).filter((id): id is string => Boolean(id)))];
  const orderProducts = productIds.length
    ? await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, slug: true, name: true } })
    : [];
  const productNameById = new Map(
    orderProducts.map((p) => [p.id, locale === "ar" ? localizeProduct(p, locale).name : p.name])
  );

  const isSuccess = searchParams.success === "1";
  const isPaid = order.paymentStatus === "PAID";
  const isCOD = order.paymentMethod === "COD";
  const accounts = getPaymentAccounts();
  const account = isCOD ? null : accounts[order.paymentMethod as keyof PaymentAccounts];
  const methodLabel = t(
    locale,
    `payment.${order.paymentMethod}` as MessageKey
  );
  const paymentStatusLabel = t(
    locale,
    `paymentStatus.${order.paymentStatus}` as MessageKey
  );

  return (
    <div className="container-page py-10 sm:py-14">
      {isSuccess && (
        <div
          className={`mb-8 flex items-start gap-3 rounded-2xl border p-5 ${
            isPaid || isCOD
              ? "border-sage-200 bg-sage-50 text-sage-800"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          {isPaid || isCOD ? (
            <CheckCircle2 size={22} className="mt-0.5 shrink-0" />
          ) : (
            <Clock size={22} className="mt-0.5 shrink-0" />
          )}
          <div>
            <p className="font-medium">
              {isCOD
                ? t(locale, "order.successCOD")
                : isPaid
                  ? t(locale, "order.successPaid")
                  : t(locale, "order.successPending")}
            </p>
            <p className="mt-1 text-sm">
              {isCOD
                ? t(locale, "order.successCODText")
                : isPaid
                  ? t(locale, "order.successPaidText")
                  : t(locale, "order.successPendingText", {
                      amount: formatPrice(order.total),
                      method: methodLabel,
                      number: account?.number ?? "",
                      ref: order.paymentRef ?? ""
                    })}
            </p>
          </div>
        </div>
      )}

      <Link href="/orders" className="text-sm link-underline">
        ← {t(locale, "order.back")}
      </Link>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight">
            {t(locale, "orders.order", { number: order.orderNumber })}
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            {t(locale, "order.placedOn", { date: formatDate(order.createdAt, locale) })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <span className="badge bg-ink-100 text-ink-700">
            {t(locale, "order.payment")}: {paymentStatusLabel}
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="rounded-2xl border border-ink-100 bg-white">
          <ul className="divide-y divide-ink-100">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-4 p-4 sm:p-5">
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-ink-100">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt={productNameById.get(item.productId ?? "") ?? item.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <p className="text-sm font-medium">{productNameById.get(item.productId ?? "") ?? item.name}</p>
                    <p className="mt-1 text-xs text-ink-500">
                      {[
                        item.size && `${t(locale, "product.size")} ${item.size}`,
                        item.color && localizeColor(item.color, locale),
                        t(locale, "cart.qty", { count: item.quantity })
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <p className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 border-t border-ink-100 p-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">{t(locale, "common.subtotal")}</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-500">{t(locale, "common.shipping")}</dt>
              <dd>{order.shipping === 0 ? t(locale, "common.free") : formatPrice(order.shipping)}</dd>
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
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-500">
              {t(locale, "order.shippingTo")}
            </h2>
            <address className="mt-3 text-sm not-italic leading-relaxed text-ink-700">
              {address.fullName && <p className="font-medium">{address.fullName}</p>}
              {address.line1 && <p>{address.line1}</p>}
              {address.line2 && <p>{address.line2}</p>}
              <p>
                {[
                  address.city,
                  address.state && localizeGovernorate(address.state, locale),
                  address.postalCode
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {address.country && (
                <p>{locale === "ar" && address.country === "Egypt" ? "مصر" : address.country}</p>
              )}
              {address.phone && <p className="mt-1 text-ink-500">{address.phone}</p>}
            </address>
          </div>

          <div className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-500">
              {t(locale, "order.payment")}
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">{t(locale, "order.method")}</dt>
                <dd className="text-right">{methodLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">{t(locale, "common.status")}</dt>
                <dd className="text-right">{paymentStatusLabel}</dd>
              </div>
              {order.paymentRef && (
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-500">{t(locale, "order.reference")}</dt>
                  <dd className="break-all text-right font-mono text-xs">{order.paymentRef}</dd>
                </div>
              )}
            </dl>
            {!isPaid && isCOD && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                {t(locale, "order.codReady", { amount: formatPrice(order.total) })}
              </p>
            )}
            {!isPaid && !isCOD && account && (
              <div className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                {t(locale, "order.pendingPayNote", {
                  amount: formatPrice(order.total),
                  method: methodLabel,
                  number: account.number,
                  name: account.name,
                  ref: order.paymentRef ?? ""
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-500">
              {t(locale, "order.contact")}
            </h2>
            <p className="mt-3 text-sm text-ink-700">{order.email}</p>
            {order.notes && (
              <>
                <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-ink-500">
                  {t(locale, "order.notes")}
                </h2>
                <p className="mt-2 text-sm text-ink-600">{order.notes}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
