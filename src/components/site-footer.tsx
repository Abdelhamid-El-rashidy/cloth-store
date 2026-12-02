import Link from "next/link";
import { Instagram, Twitter, Youtube } from "lucide-react";
import { t } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";

export function SiteFooter({ locale }: { locale: Locale }) {
  const columns = [
    {
      title: t(locale, "footer.shop"),
      links: [
        { href: "/products", label: t(locale, "footer.allProducts") },
        { href: "/products?sort=newest", label: t(locale, "footer.newArrivals") },
        { href: "/categories/outerwear", label: t(locale, "footer.outerwear") },
        { href: "/categories/accessories", label: t(locale, "footer.accessories") }
      ]
    },
    {
      title: t(locale, "footer.help"),
      links: [
        { href: "/orders", label: t(locale, "footer.trackOrder") },
        { href: "/account", label: t(locale, "footer.myAccount") },
        { href: "/products", label: t(locale, "footer.shippingReturns") },
        { href: "/products", label: t(locale, "footer.sizeGuide") }
      ]
    },
    {
      title: t(locale, "footer.company"),
      links: [
        { href: "/products", label: t(locale, "footer.ourStory") },
        { href: "/products", label: t(locale, "footer.sustainability") },
        { href: "/products", label: t(locale, "footer.journal") },
        { href: "/products", label: t(locale, "footer.careers") }
      ]
    }
  ];

  return (
    <footer className="mt-24 border-t border-ink-100 bg-white">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
              Veclous
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-500">
              {t(locale, "footer.blurb")}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {[Instagram, Twitter, Youtube].map((Icon, index) => (
                <span
                  key={index}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 text-ink-600"
                >
                  <Icon size={16} />
                </span>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-600 transition hover:text-ink-900"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ink-100 pt-6 text-xs text-ink-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Veclous. {t(locale, "footer.rights")}
          </p>
          <div className="flex gap-5">
            <Link href="/products" className="hover:text-ink-900">
              {t(locale, "footer.privacy")}
            </Link>
            <Link href="/products" className="hover:text-ink-900">
              {t(locale, "footer.terms")}
            </Link>
            <Link href="/products" className="hover:text-ink-900">
              {t(locale, "footer.accessibility")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
