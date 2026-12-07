import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { getLocale, getDirection, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const title = t(getLocale(), "admin.title");
  return { title: { default: title, template: `%s · ${title}` } };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/login?next=/admin");

  const locale = getLocale();

  return (
    <div className="container-page py-8 sm:py-10" dir={getDirection(locale)}>
      <I18nProvider locale={locale}>
        <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-10">
          <aside className="lg:sticky lg:top-28 lg:h-fit">
            <div className="mb-4 hidden items-start justify-between gap-3 lg:flex">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-ink-400">Vecloes</p>
                <p className="font-display text-xl font-semibold">{t(locale, "admin.title")}</p>
              </div>
              <LanguageSwitcher />
            </div>
            <div className="mb-4 lg:hidden">
              <LanguageSwitcher />
            </div>
            <AdminNav />
            <div className="mt-6 hidden rounded-xl border border-ink-100 bg-white p-3 text-xs text-ink-500 lg:block">
              {t(locale, "admin.signedIn")}
              <p className="mt-1 truncate font-medium text-ink-800">{user.name}</p>
              <p className="truncate">{user.email}</p>
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </I18nProvider>
    </div>
  );
}
