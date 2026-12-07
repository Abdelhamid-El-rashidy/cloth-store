import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/login-form";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale();
  return { title: t(locale, "auth.welcomeBack") };
}

function safeNext(value: string | string[] | undefined): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "";
}

export default async function LoginPage({
  searchParams
}: {
  searchParams: { next?: string | string[] };
}) {
  const locale = getLocale();
  const user = await getCurrentUser();
  const next = safeNext(searchParams.next);
  if (user) redirect(next || "/");

  return (
    <AuthShell
      title={t(locale, "auth.welcomeBack")}
      subtitle={t(locale, "auth.loginSubtitle")}
      image="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80"
    >
      <LoginForm next={next} />

      <div className="mt-8 rounded-xl border border-ink-100 bg-ink-50 p-4 text-xs text-ink-600">
        <p className="font-medium text-ink-800">{t(locale, "auth.demoAccounts")}</p>
        <p className="mt-1.5">
          {t(locale, "auth.customer")}: <span className="font-mono">demo@vecloes.com</span> /{" "}
          <span className="font-mono">Demo123!</span>
        </p>
        <p>
          {t(locale, "auth.admin")}: <span className="font-mono">admin@vecloes.com</span> /{" "}
          <span className="font-mono">Demo123!</span>
        </p>
      </div>
    </AuthShell>
  );
}
