"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X
} from "lucide-react";
import { cartCount, useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import type { PublicUser } from "@/lib/types";
import { formatPrice } from "@/lib/money";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { useI18n } from "@/components/i18n/i18n-provider";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

export function SiteHeader({ user }: { user: PublicUser | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const count = useCart((state) => cartCount(state.items));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useI18n();

  const navLinks = [
    { href: "/products", label: t("header.shopAll") },
    { href: "/products?sort=newest", label: t("header.newIn") },
    { href: "/categories/dresses", label: t("header.dresses") },
    { href: "/categories/outerwear", label: t("header.outerwear") },
    { href: "/categories/footwear", label: t("header.footwear") }
  ];

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink-900 px-4 py-2 text-center text-[11px] uppercase tracking-[0.18em] text-[#F9ECE5]/90">
        {t("header.announce", { amount: formatPrice(FREE_SHIPPING_THRESHOLD) })}
      </div>

      <div className="border-b border-ink-100 bg-[#F9ECE5]/95 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="-ms-2 rounded-full p-2 text-ink-700 hover:bg-ink-100 md:hidden"
              aria-label={t("header.openMenu")}
            >
              <Menu size={20} />
            </button>
            <Link href="/" className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.webp" alt="Vecloes" className="h-9 w-9 rounded-full object-cover" />
              <span className="font-display text-2xl font-semibold tracking-tight text-ink-800">Vecloes</span>
            </Link>
          </div>

          <nav className="hidden items-center gap-7 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm text-ink-600 transition hover:text-ink-900",
                  pathname === link.href.split("?")[0] && "font-medium text-ink-900"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageSwitcher className="hidden sm:inline-flex" />

            <Link
              href="/products"
              className="rounded-full p-2 text-ink-700 transition hover:bg-ink-100"
              aria-label={t("common.search")}
            >
              <Search size={19} />
            </Link>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-1.5 rounded-full p-2 text-ink-700 transition hover:bg-ink-100"
                  aria-label={t("header.account")}
                >
                  <User size={19} />
                  <ChevronDown size={14} className="hidden sm:block" />
                </button>
                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setMenuOpen(false)}
                      aria-hidden
                    />
                    <div className="absolute end-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-ink-100 bg-white py-1.5 shadow-soft">
                      <div className="border-b border-ink-100 px-4 py-2.5">
                        <p className="truncate text-sm font-medium">{user.name}</p>
                        <p className="truncate text-xs text-ink-500">{user.email}</p>
                      </div>
                      <MenuLink href="/account" icon={<User size={15} />}>
                        {t("header.account")}
                      </MenuLink>
                      <MenuLink href="/orders" icon={<Package size={15} />}>
                        {t("header.myOrders")}
                      </MenuLink>
                      <MenuLink href="/wishlist" icon={<Heart size={15} />}>
                        {t("common.wishlist")}
                      </MenuLink>
                      {user.role === "ADMIN" && (
                        <MenuLink href="/admin" icon={<LayoutDashboard size={15} />}>
                          {t("header.admin")}
                        </MenuLink>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 border-t border-ink-100 px-4 py-2.5 text-start text-sm text-ink-700 transition hover:bg-ink-50"
                      >
                        <LogOut size={15} /> {t("header.signOut")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-full p-2 text-ink-700 transition hover:bg-ink-100 sm:block"
                aria-label={t("header.signIn")}
              >
                <User size={19} />
              </Link>
            )}

            <Link
              href="/wishlist"
              className="hidden rounded-full p-2 text-ink-700 transition hover:bg-ink-100 sm:block"
              aria-label={t("common.wishlist")}
            >
              <Heart size={19} />
            </Link>

            <Link
              href="/cart"
              className="relative rounded-full p-2 text-ink-700 transition hover:bg-ink-100"
              aria-label={t("common.cart")}
            >
              <ShoppingBag size={19} />
              {count > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-clay-600 px-1 text-[10px] font-semibold leading-none text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-ink-950/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute start-0 top-0 h-full w-[82%] max-w-sm bg-[#F9ECE5] p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.webp" alt="Vecloes" className="h-8 w-8 rounded-full object-cover" />
                <span className="font-display text-2xl font-semibold text-ink-800">Vecloes</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-full p-2 hover:bg-ink-100"
                aria-label={t("header.closeMenu")}
              >
                <X size={20} />
              </button>
            </div>
            <div className="mt-6">
              <LanguageSwitcher />
            </div>
            <nav className="mt-6 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-3 py-3 text-base text-ink-800 hover:bg-ink-100"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-8 border-t border-ink-200 pt-6">
              {user ? (
                <div className="flex flex-col gap-1">
                  <p className="px-3 pb-2 text-sm text-ink-500">
                    {t("header.signedInAs", { email: user.email })}
                  </p>
                  <Link href="/account" className="rounded-lg px-3 py-3 text-base hover:bg-ink-100">
                    {t("header.account")}
                  </Link>
                  <Link href="/orders" className="rounded-lg px-3 py-3 text-base hover:bg-ink-100">
                    {t("header.myOrders")}
                  </Link>
                  <Link href="/wishlist" className="rounded-lg px-3 py-3 text-base hover:bg-ink-100">
                    {t("common.wishlist")}
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link href="/admin" className="rounded-lg px-3 py-3 text-base hover:bg-ink-100">
                      {t("header.admin")}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 rounded-full border border-ink-200 px-4 py-2.5 text-sm"
                  >
                    {t("header.signOut")}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link href="/login" className="btn-primary w-full">
                    {t("header.signIn")}
                  </Link>
                  <Link href="/register" className="btn-secondary w-full">
                    {t("header.createAccount")}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MenuLink({
  href,
  icon,
  children
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-700 transition hover:bg-ink-50"
    >
      {icon}
      {children}
    </Link>
  );
}
