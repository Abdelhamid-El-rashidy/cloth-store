"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";

export function DeleteButton({
  endpoint,
  label,
  confirmText,
  redirectTo,
  className
}: {
  endpoint: string;
  label?: string;
  confirmText?: string;
  redirectTo?: string;
  className?: string;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    if (!window.confirm(confirmText ?? t("admin.deleteConfirmDefault"))) return;
    setPending(true);
    try {
      const res = await fetch(endpoint, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        window.alert(data.error ?? t("admin.couldNotDelete"));
        return;
      }
      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={pending}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-ink-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50",
        className
      )}
    >
      <Trash2 size={14} /> {pending ? t("admin.deleting") : (label ?? t("admin.delete"))}
    </button>
  );
}
