"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";

export function ReviewForm({
  productId,
  isLoggedIn,
  alreadyReviewed
}: {
  productId: string;
  isLoggedIn: boolean;
  alreadyReviewed: boolean;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  if (!isLoggedIn) {
    return (
      <div className="rounded-2xl border border-ink-100 bg-ink-50 p-5 text-sm text-ink-600">
        <Link href="/login" className="link-underline font-medium text-ink-900">
          {t("common.signIn")}
        </Link>{" "}
        {t("product.signInReview")}
      </div>
    );
  }

  if (alreadyReviewed) {
    return (
      <div className="rounded-2xl border border-sage-200 bg-sage-50 p-5 text-sm text-sage-800">
        {t("product.alreadyReviewed")}
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, body })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? t("common.somethingWrong"));
        return;
      }
      setSuccess(true);
      setTitle("");
      setBody("");
      router.refresh();
    } catch {
      setError(t("common.somethingWrong"));
    } finally {
      setPending(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-sage-200 bg-sage-50 p-5 text-sm text-sage-800">
        {t("product.thanksReview")}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <span className="label">{t("product.yourRating")}</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={t("product.starAria", { count: value })}
            >
              <Star
                size={24}
                className={cn(
                  value <= rating ? "fill-clay-500 text-clay-500" : "fill-ink-100 text-ink-200"
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="review-title">
          {t("product.titleOptional")}
        </label>
        <input
          id="review-title"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("product.titlePlaceholder")}
          maxLength={120}
        />
      </div>

      <div>
        <label className="label" htmlFor="review-body">
          {t("product.reviewLabel")}
        </label>
        <textarea
          id="review-body"
          className="input min-h-[110px] resize-y"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t("product.reviewPlaceholder")}
          required
          minLength={10}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? t("product.publishing") : t("product.publish")}
      </button>
    </form>
  );
}
