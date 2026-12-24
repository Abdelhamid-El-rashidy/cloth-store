import type { Metadata } from "next";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartHydration } from "@/components/cart-hydration";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { getLocale } from "@/lib/i18n/server";
import { dirFor } from "@/lib/i18n/config";

export const metadata: Metadata = {
  title: {
    default: "Vecloes — Considered clothing, made to last",
    template: "%s · Vecloes"
  },
  description:
    "Vecloes is an Egyptian clothing studio offering considered essentials, designed in Cairo and made to last.",
  keywords: ["clothing", "fashion", "Egypt", "Cairo", "essentials", "online store"],
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
    shortcut: "/logo.png"
  }
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, locale] = await Promise.all([getCurrentUser(), Promise.resolve(getLocale())]);

  return (
    <html lang={locale} dir={dirFor(locale)}>
      <body className="flex min-h-screen flex-col">
        <I18nProvider locale={locale}>
          <CartHydration />
          <SiteHeader user={user} />
          <main className="flex-1">{children}</main>
          <SiteFooter locale={locale} />
        </I18nProvider>
      </body>
    </html>
  );
}
