"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";

export function WishlistButton({
  productId,
  initiallyWishlisted,
  isLoggedIn,
  variant = "icon",
  redirectTo = "/products"
}: {
  productId: string;
  initiallyWishlisted: boolean;
  isLoggedIn: boolean;
  variant?: "icon" | "full";
  redirectTo?: string;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [wishlisted, setWishlisted] = useState(initiallyWishlisted);
  const [pending, setPending] = useState(false);

  async function toggle() {
    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent(redirectTo)}`);
      return;
    }
    setPending(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId })
      });
      if (res.ok) {
        const data = await res.json();
        setWishlisted(Boolean(data.wishlisted));
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        className="btn-secondary w-full"
      >
        <Heart size={17} className={cn(wishlisted && "fill-clay-600 text-clay-600")} />
        {wishlisted ? t("wishlist.saved") : t("wishlist.add")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-label={wishlisted ? t("wishlist.remove") : t("wishlist.add")}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 transition hover:border-ink-900 disabled:opacity-50"
    >
      <Heart size={18} className={cn(wishlisted && "fill-clay-600 text-clay-600")} />
    </button>
  );
}
