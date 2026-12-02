"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/components/i18n/i18n-provider";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const { t } = useI18n();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.includes("@")) return;
    setDone(true);
    setEmail("");
  }

  if (done) {
    return (
      <p className="flex items-center gap-2 text-sm text-sage-200">
        <Check size={16} /> {t("newsletter.done")}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-md gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t("newsletter.placeholder")}
        className="w-full rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/50 outline-none focus:border-white/60"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-white px-5 py-3 text-sm font-medium text-ink-900 transition hover:bg-ink-100"
      >
        {t("newsletter.join")}
      </button>
    </form>
  );
}
