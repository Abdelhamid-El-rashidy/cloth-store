"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import { useI18n } from "@/components/i18n/i18n-provider";

export function OrderStatusForm({
  orderId,
  status,
  paymentStatus
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [nextStatus, setNextStatus] = useState(status);
  const [nextPayment, setNextPayment] = useState(paymentStatus);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, paymentStatus: nextPayment })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? t("admin.couldNotUpdateOrder"));
        return;
      }
      setMessage(t("admin.orderUpdated"));
      router.refresh();
    } catch {
      setError(t("admin.networkError"));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="label" htmlFor="status">
          {t("admin.orderStatus")}
        </label>
        <select
          id="status"
          className="input"
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value)}
        >
          {ORDER_STATUSES.map((value) => (
            <option key={value} value={value}>
              {t(`status.${value}`)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="paymentStatus">
          {t("admin.paymentStatus")}
        </label>
        <select
          id="paymentStatus"
          className="input"
          value={nextPayment}
          onChange={(e) => setNextPayment(e.target.value)}
        >
          {PAYMENT_STATUSES.map((value) => (
            <option key={value} value={value}>
              {t(`paymentStatus.${value}`)}
            </option>
          ))}
        </select>
      </div>
      {message && (
        <p className="flex items-center gap-1.5 text-sm text-sage-700">
          <Check size={15} /> {message}
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? t("admin.updating") : t("admin.updateOrder")}
      </button>
      <p className="text-xs text-ink-400">{t("admin.cancelNote")}</p>
    </form>
  );
}
