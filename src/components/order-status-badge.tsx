"use client";

import {
  ORDER_STATUS_STYLES,
  ORDER_STATUSES,
  type OrderStatus
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";

export function OrderStatusBadge({ status, className }: { status: string; className?: string }) {
  const { t } = useI18n();
  const valid = (ORDER_STATUSES as readonly string[]).includes(status)
    ? (status as OrderStatus)
    : "PENDING";
  return (
    <span className={cn("badge", ORDER_STATUS_STYLES[valid], className)}>
      {t(`status.${valid}`)}
    </span>
  );
}
