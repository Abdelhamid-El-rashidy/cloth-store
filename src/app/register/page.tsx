import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "@/components/register-form";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale();
  return { title: t(locale, "auth.createTitle") };
}

function safeNext(value: string | string[] | undefined): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "";
}

export default async function RegisterPage({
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
      title={t(locale, "auth.createTitle")}
      subtitle={t(locale, "auth.registerSubtitle")}
      image="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=80"
    >
      <RegisterForm next={next} />
    </AuthShell>
  );
}
