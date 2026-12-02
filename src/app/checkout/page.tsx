import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getPaymentAccounts } from "@/lib/payments";
import { CheckoutForm } from "@/components/checkout-form";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale();
  return { title: t(locale, "checkout.title") };
}

export default async function CheckoutPage() {
  const locale = getLocale();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/checkout");

  const address = await prisma.address.findFirst({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }]
  });

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8">
        <nav className="mb-4 flex items-center gap-2 text-xs text-ink-400">
          <span>{t(locale, "header.bag")}</span>
          <span>/</span>
          <span className="text-ink-700">{t(locale, "checkout.title")}</span>
        </nav>
        <h1 className="font-display text-4xl font-semibold tracking-tight">{t(locale, "checkout.title")}</h1>
        <p className="mt-2 text-sm text-ink-500">
          {t(locale, "checkout.signedInAs", { email: user.email })}
        </p>
      </div>

      <CheckoutForm
        user={{ name: user.name, email: user.email }}
        paymentAccounts={getPaymentAccounts()}
        defaultAddress={
          address
            ? {
                fullName: address.fullName,
                line1: address.line1,
                line2: address.line2 ?? "",
                city: address.city,
                state: address.state ?? "",
                postalCode: address.postalCode,
                country: address.country,
                phone: address.phone ?? ""
              }
            : null
        }
      />
    </div>
  );
}
