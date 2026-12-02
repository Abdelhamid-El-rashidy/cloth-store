"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/i18n-provider";

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const data = new FormData(event.currentTarget);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          password: data.get("password")
        })
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error ?? t("common.somethingWrong"));
        return;
      }
      router.push(next || "/");
      router.refresh();
    } catch {
      setError(t("auth.networkError"));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">
          {t("common.fullName")}
        </label>
        <input
          id="name"
          name="name"
          required
          autoComplete="name"
          className="input"
          placeholder={t("auth.namePlaceholder")}
        />
      </div>
      <div>
        <label className="label" htmlFor="email">
          {t("common.email")}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="input"
          placeholder={t("newsletter.placeholder")}
        />
      </div>
      <div>
        <label className="label" htmlFor="password">
          {t("common.password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input"
          placeholder={t("auth.passwordHint")}
        />
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? t("auth.creating") : t("header.createAccount")}
      </button>

      <p className="text-center text-sm text-ink-500">
        {t("auth.alreadyAccount")}{" "}
        <Link
          href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="link-underline font-medium text-ink-900"
        >
          {t("common.signIn")}
        </Link>
      </p>
    </form>
  );
}
