"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingCart, Tags, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";

const links = [
  { href: "/admin", labelKey: "admin.dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", labelKey: "admin.products", icon: Package, exact: false },
  { href: "/admin/orders", labelKey: "admin.orders", icon: ShoppingCart, exact: false },
  { href: "/admin/categories", labelKey: "admin.categories", icon: Tags, exact: false }
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-1.5">
      {links.map(({ href, labelKey, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm transition",
              active
                ? "bg-ink-900 text-white"
                : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
            )}
          >
            <Icon size={17} /> {t(labelKey)}
          </Link>
        );
      })}
      <Link
        href="/"
        className="flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm text-ink-600 transition hover:bg-ink-100 hover:text-ink-900 lg:mt-4 lg:border-t lg:border-ink-100 lg:pt-4"
      >
        <Store size={17} /> {t("admin.viewStore")}
      </Link>
    </nav>
  );
}
