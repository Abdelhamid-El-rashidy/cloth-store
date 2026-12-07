import Link from "next/link";
import { Instagram } from "lucide-react";
import { t } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";

function TikTokIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.3 0 .59.04.88.1V9.01a6.33 6.33 0 0 0-.88-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.02-.06z" />
    </svg>
  );
}

export function SiteFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="mt-24 border-t border-ink-100 bg-white">
      <div className="container-page py-10">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <Link href="/" className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.webp" alt="Vecloes" className="h-9 w-9 rounded-full object-cover" />
              <span className="font-display text-2xl font-semibold tracking-tight text-ink-800">Vecloes</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-500">
              {t(locale, "footer.blurb")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 text-ink-700 transition hover:border-ink-900 hover:text-ink-900"
            >
              <Instagram size={18} />
            </a>
            <a
              href="https://www.tiktok.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 text-ink-700 transition hover:border-ink-900 hover:text-ink-900"
            >
              <TikTokIcon size={18} />
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-ink-100 pt-5 text-xs text-ink-500">
          <p>© {new Date().getFullYear()} Vecloes. {t(locale, "footer.rights")}</p>
        </div>
      </div>
    </footer>
  );
}
