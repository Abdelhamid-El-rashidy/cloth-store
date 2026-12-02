import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { I18nProvider } from "@/components/i18n/i18n-provider";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/login?next=/admin");

  return (
    <div className="container-page py-8 sm:py-10" dir="ltr">
      <I18nProvider locale="en">
      <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="mb-4 hidden lg:block">
            <p className="text-xs uppercase tracking-[0.18em] text-ink-400">Veclous</p>
            <p className="font-display text-xl font-semibold">Admin</p>
          </div>
          <AdminNav />
          <div className="mt-6 hidden rounded-xl border border-ink-100 bg-white p-3 text-xs text-ink-500 lg:block">
            Signed in as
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
