"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Check, Copy, Lock, Smartphone, Wallet } from "lucide-react";
import { cartSubtotal, useCart } from "@/lib/cart";
import { useMounted } from "@/lib/use-mounted";
import { computeTotals, formatPrice } from "@/lib/money";
import { EGYPT_GOVERNORATES, type PaymentChannel } from "@/lib/constants";
import type { PaymentAccounts } from "@/lib/payments";
import { useI18n } from "@/components/i18n/i18n-provider";
import type { MessageKey } from "@/lib/i18n";
import { localizeColor, localizeGovernorate } from "@/lib/i18n/catalog-ar";

type AddressInput = {
  fullName: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
};

const CHANNELS: Array<{ value: PaymentChannel; labelKey: MessageKey; hintKey: MessageKey }> = [
  { value: "INSTAPAY", labelKey: "payment.INSTAPAY", hintKey: "payment.INSTAPAYHint" },
  { value: "VODAFONE_CASH", labelKey: "payment.VODAFONE_CASH", hintKey: "payment.VODAFONE_CASHHint" },
  { value: "ETISALAT_CASH", labelKey: "payment.ETISALAT_CASH", hintKey: "payment.ETISALAT_CASHHint" },
  { value: "COD", labelKey: "payment.COD", hintKey: "payment.CODHint" }
];

function ChannelIcon({ channel }: { channel: PaymentChannel }) {
  if (channel === "COD") return <Banknote size={18} />;
  if (channel === "INSTAPAY") return <Smartphone size={18} />;
  return <Wallet size={18} />;
}

export function CheckoutForm({
  user,
  defaultAddress,
  paymentAccounts
}: {
  user: { name: string; email: string };
  defaultAddress: AddressInput | null;
  paymentAccounts: PaymentAccounts;
}) {
  const router = useRouter();
  const mounted = useMounted();
  const items = useCart((state) => state.items);
  const clear = useCart((state) => state.clear);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentChannel>("INSTAPAY");
  const [copied, setCopied] = useState(false);
  const { locale, t } = useI18n();

  if (!mounted) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="h-96 animate-pulse rounded-2xl bg-ink-100" />
        <div className="h-72 animate-pulse rounded-2xl bg-ink-100" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-200 py-20 text-center">
        <p className="font-display text-2xl">{t("checkout.empty")}</p>
        <p className="mt-2 text-sm text-ink-500">{t("checkout.emptyHint")}</p>
        <Link href="/products" className="btn-primary mt-6">
          {t("home.shopCollection")}
        </Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(items);
  const totals = computeTotals(subtotal);
  const account = paymentMethod === "COD" ? null : paymentAccounts[paymentMethod];
  const paymentLabel = t(
    CHANNELS.find((channel) => channel.value === paymentMethod)?.labelKey ?? "payment.INSTAPAY"
  );

  async function copyNumber() {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const data = new FormData(event.currentTarget);
    const payload = {
      email: String(data.get("email") ?? ""),
      notes: String(data.get("notes") ?? ""),
      paymentMethod,
      paymentReference: String(data.get("paymentReference") ?? ""),
      shippingAddress: {
        fullName: String(data.get("fullName") ?? ""),
        line1: String(data.get("line1") ?? ""),
        line2: String(data.get("line2") ?? ""),
        city: String(data.get("city") ?? ""),
        state: String(data.get("state") ?? ""),
        postalCode: String(data.get("postalCode") ?? ""),
        country: String(data.get("country") ?? "Egypt"),
        phone: String(data.get("phone") ?? "")
      },
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size ?? null,
        color: item.color ?? null
      }))
    };

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error ?? t("common.somethingWrong"));
        return;
      }
      clear();
      router.push(`/orders/${result.orderId}?success=1`);
      router.refresh();
    } catch {
      setError(t("checkout.networkError"));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
      <div className="space-y-6">
        <section className="rounded-2xl border border-ink-100 bg-white p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold">{t("checkout.contact")}</h2>
          <p className="mt-1 text-xs text-ink-400">{t("checkout.contactHint")}</p>
          <div className="mt-4">
            <label className="label" htmlFor="email">
              {t("common.email")}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              defaultValue={user.email}
              className="input"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-ink-100 bg-white p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold">{t("checkout.shippingAddress")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="fullName">
                {t("common.fullName")}
              </label>
              <input
                id="fullName"
                name="fullName"
                required
                defaultValue={defaultAddress?.fullName ?? user.name}
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="line1">
                {t("checkout.address1")}
              </label>
              <input
                id="line1"
                name="line1"
                required
                defaultValue={defaultAddress?.line1 ?? ""}
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="line2">
                {t("checkout.address2")} ({t("common.optional")})
              </label>
              <input
                id="line2"
                name="line2"
                defaultValue={defaultAddress?.line2 ?? ""}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="city">
                {t("common.city")}
              </label>
              <input
                id="city"
                name="city"
                required
                defaultValue={defaultAddress?.city ?? ""}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="state">
                {t("common.governorate")}
              </label>
              <select
                id="state"
                name="state"
                required
                defaultValue={defaultAddress?.state ?? "Cairo"}
                className="input"
              >
                {EGYPT_GOVERNORATES.map((governorate) => (
                  <option key={governorate} value={governorate}>
                    {localizeGovernorate(governorate, locale)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="phone">
                {t("checkout.mobile")}
              </label>
              <input
                id="phone"
                name="phone"
                required
                inputMode="tel"
                placeholder="01012345678"
                defaultValue={defaultAddress?.phone ?? ""}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="postalCode">
                {t("common.postalCode")} ({t("common.optional")})
              </label>
              <input
                id="postalCode"
                name="postalCode"
                defaultValue={defaultAddress?.postalCode ?? ""}
                className="input"
              />
            </div>
            <input type="hidden" name="country" value="Egypt" />
          </div>
        </section>

        <section className="rounded-2xl border border-ink-100 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">{t("checkout.payment")}</h2>
            <span className="badge bg-sage-100 text-sage-800">
              <Lock size={12} className="me-1" /> {t("checkout.manual")}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-400">{t("checkout.paymentHint")}</p>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {CHANNELS.map((channel) => {
              const active = paymentMethod === channel.value;
              return (
                <button
                  key={channel.value}
                  type="button"
                  onClick={() => setPaymentMethod(channel.value)}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-start transition ${
                    active
                      ? "border-ink-900 bg-ink-50 ring-1 ring-ink-900"
                      : "border-ink-200 hover:border-ink-300"
                  }`}
                  aria-pressed={active}
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      active ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-600"
                    }`}
                  >
                    <ChannelIcon channel={channel.value} />
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{t(channel.labelKey)}</span>
                    <span className="mt-0.5 block text-xs text-ink-400">{t(channel.hintKey)}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {account ? (
            <div className="mt-4 rounded-xl border border-ink-200 bg-ink-50 p-4">
              <p className="text-xs uppercase tracking-wide text-ink-400">
                {t("checkout.sendTo", { amount: formatPrice(totals.total) })}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="font-mono text-lg font-semibold tracking-wide">
                  {account.number}
                </span>
                <button
                  type="button"
                  onClick={copyNumber}
                  className="inline-flex items-center gap-1 rounded-full border border-ink-300 bg-white px-2.5 py-1 text-xs font-medium text-ink-700 hover:bg-ink-100"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? t("common.copied") : t("common.copy")}
                </button>
              </div>
              <p className="mt-1 text-xs text-ink-500">
                {t("checkout.accountName")}: {account.name}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-ink-500">
                {t("checkout.transferHint", { method: paymentLabel })}
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
              {t("checkout.codHint", { amount: formatPrice(totals.total) })}
            </div>
          )}

          {paymentMethod !== "COD" && (
            <div className="mt-4">
              <label className="label" htmlFor="paymentReference">
                {t("checkout.reference")}
              </label>
              <input
                id="paymentReference"
                name="paymentReference"
                required
                placeholder={t("checkout.referencePlaceholder")}
                className="input font-mono"
              />
              <p className="mt-1 text-xs text-ink-400">{t("checkout.referenceHint")}</p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-ink-100 bg-white p-5 sm:p-6">
          <label className="label" htmlFor="notes">
            {t("checkout.notes")}
          </label>
          <textarea
            id="notes"
            name="notes"
            className="input min-h-[80px] resize-y"
            placeholder={t("checkout.notesPlaceholder")}
          />
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-ink-100 bg-white p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-xl font-semibold">{t("checkout.yourOrder")}</h2>
        <ul className="mt-4 space-y-4">
          {items.map((item) => (
            <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3">
              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-ink-400">
                  {[
                    item.size && `${t("product.size")} ${item.size}`,
                    item.color && localizeColor(item.color, locale),
                    t("cart.qty", { count: item.quantity })
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <p className="text-sm">{formatPrice(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>

        <dl className="mt-5 space-y-2.5 border-t border-ink-100 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-500">{t("common.subtotal")}</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">{t("common.shipping")}</dt>
            <dd>{totals.shipping === 0 ? t("common.free") : formatPrice(totals.shipping)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">{t("common.vat")}</dt>
            <dd>{formatPrice(totals.tax)}</dd>
          </div>
          <div className="flex justify-between border-t border-ink-100 pt-3 text-base font-semibold">
            <dt>{t("common.total")}</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
        </dl>

        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <button type="submit" className="btn-primary mt-5 w-full" disabled={pending}>
          {pending
            ? t("checkout.processing")
            : t("checkout.placeOrder", { total: formatPrice(totals.total) })}
        </button>
        <p className="mt-3 text-center text-xs text-ink-400">
          {paymentMethod === "COD"
            ? t("checkout.codNote", { amount: formatPrice(totals.total) })
            : t("checkout.pendingVerification")}
        </p>
      </aside>
    </form>
  );
}
