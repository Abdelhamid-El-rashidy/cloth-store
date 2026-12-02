import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { AccountClient } from "@/components/account-client";
import { getLocale, t } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale();
  return { title: t(locale, "account.title") };
}

export default async function AccountPage() {
  const locale = getLocale();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }]
  });

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="font-display text-4xl font-semibold tracking-tight">{t(locale, "account.title")}</h1>
      <p className="mt-2 text-sm text-ink-500">{t(locale, "account.subtitle")}</p>
      <div className="mt-8">
        <AccountClient
          user={{
            name: user.name,
            email: user.email,
            memberSince: formatDate(user.createdAt, locale)
          }}
          addresses={addresses.map((address) => ({
            id: address.id,
            fullName: address.fullName,
            line1: address.line1,
            line2: address.line2,
            city: address.city,
            state: address.state,
            postalCode: address.postalCode,
            country: address.country,
            phone: address.phone,
            isDefault: address.isDefault
          }))}
        />
      </div>
    </div>
  );
}
