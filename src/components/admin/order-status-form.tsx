"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUSES
} from "@/lib/constants";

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
        setError(data.error ?? "Could not update order.");
        return;
      }
      setMessage("Order updated.");
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="label" htmlFor="status">
          Order status
        </label>
        <select
          id="status"
          className="input"
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value)}
        >
          {ORDER_STATUSES.map((value) => (
            <option key={value} value={value}>
              {ORDER_STATUS_LABELS[value]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="paymentStatus">
          Payment status
        </label>
        <select
          id="paymentStatus"
          className="input"
          value={nextPayment}
          onChange={(e) => setNextPayment(e.target.value)}
        >
          {PAYMENT_STATUSES.map((value) => (
            <option key={value} value={value}>
              {value.charAt(0) + value.slice(1).toLowerCase()}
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
        {pending ? "Updating…" : "Update order"}
      </button>
      <p className="text-xs text-ink-400">
        Cancelling an order restocks its items and refunds paid orders automatically.
      </p>
    </form>
  );
}
