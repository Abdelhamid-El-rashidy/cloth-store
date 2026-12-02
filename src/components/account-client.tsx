"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, MapPin, Plus, Trash2 } from "lucide-react";
import { EGYPT_GOVERNORATES } from "@/lib/constants";
import { useI18n } from "@/components/i18n/i18n-provider";
import { localizeGovernorate } from "@/lib/i18n/catalog-ar";

type Address = {
  id: string;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  phone: string | null;
  isDefault: boolean;
};

export function AccountClient({
  user,
  addresses
}: {
  user: { name: string; email: string; memberSince: string };
  addresses: Address[];
}) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const [name, setName] = useState(user.name);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profilePending, setProfilePending] = useState(false);

  const [showAddress, setShowAddress] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [addressPending, setAddressPending] = useState(false);

  async function updateProfile(event: React.FormEvent) {
    event.preventDefault();
    setProfilePending(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMsg(data.error ?? t("common.somethingWrong"));
        return;
      }
      setProfileMsg(t("account.updated"));
      router.refresh();
    } catch {
      setProfileMsg(t("common.somethingWrong"));
    } finally {
      setProfilePending(false);
    }
  }

  async function addAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddressPending(true);
    setAddressError(null);
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.get("fullName"),
          line1: data.get("line1"),
          line2: data.get("line2"),
          city: data.get("city"),
          state: data.get("state"),
          postalCode: data.get("postalCode"),
          country: data.get("country"),
          phone: data.get("phone")
        })
      });
      const result = await res.json();
      if (!res.ok) {
        setAddressError(result.error ?? t("common.somethingWrong"));
        return;
      }
      form.reset();
      setShowAddress(false);
      router.refresh();
    } catch {
      setAddressError(t("common.somethingWrong"));
    } finally {
      setAddressPending(false);
    }
  }

  async function deleteAddress(id: string) {
    if (!window.confirm(t("account.deleteAddress") + "?")) return;
    await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-ink-100 bg-white p-6">
          <h2 className="font-display text-xl font-semibold">{t("account.profile")}</h2>
          <p className="mt-1 text-xs text-ink-400">{t("account.memberSince", { date: user.memberSince })}</p>
          <form onSubmit={updateProfile} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="name">
                {t("common.fullName")}
              </label>
              <input
                id="name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="email">
                {t("common.email")}
              </label>
              <input id="email" className="input bg-ink-50" value={user.email} disabled />
            </div>
            {profileMsg && (
              <p className="flex items-center gap-1.5 text-sm text-sage-700">
                <Check size={15} /> {profileMsg}
              </p>
            )}
            <button type="submit" className="btn-primary" disabled={profilePending}>
              {profilePending ? t("common.saving") : t("account.saveChanges")}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-ink-100 bg-white p-6">
          <h2 className="font-display text-xl font-semibold">{t("account.quickLinks")}</h2>
          <div className="mt-4 grid gap-2 text-sm">
            <a href="/orders" className="rounded-lg px-3 py-2.5 hover:bg-ink-50">
              {t("header.myOrders")}
            </a>
            <a href="/wishlist" className="rounded-lg px-3 py-2.5 hover:bg-ink-50">
              {t("common.wishlist")}
            </a>
            <a href="/cart" className="rounded-lg px-3 py-2.5 hover:bg-ink-50">
              {t("account.shoppingBag")}
            </a>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-ink-100 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">{t("account.addresses")}</h2>
          <button
            type="button"
            onClick={() => setShowAddress((v) => !v)}
            className="btn-secondary px-4 py-2 text-sm"
          >
            <Plus size={15} /> {showAddress ? t("common.cancel") : t("account.addAddress")}
          </button>
        </div>

        {showAddress && (
          <form onSubmit={addAddress} className="mt-5 grid gap-3 rounded-xl border border-ink-100 bg-ink-50 p-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">{t("common.fullName")}</label>
              <input name="fullName" required className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t("checkout.address1")}</label>
              <input name="line1" required className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t("checkout.address2")}</label>
              <input name="line2" className="input" />
            </div>
            <div>
              <label className="label">{t("common.city")}</label>
              <input name="city" required className="input" />
            </div>
            <div>
              <label className="label">{t("common.governorate")}</label>
              <select name="state" required defaultValue="Cairo" className="input">
                {EGYPT_GOVERNORATES.map((governorate) => (
                  <option key={governorate} value={governorate}>
                    {localizeGovernorate(governorate, locale)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t("checkout.mobile")}</label>
              <input
                name="phone"
                required
                inputMode="tel"
                placeholder="01012345678"
                className="input"
              />
            </div>
            <div>
              <label className="label">{t("common.postalCode")} ({t("common.optional")})</label>
              <input name="postalCode" className="input" />
            </div>
            <input type="hidden" name="country" value="Egypt" />
            {addressError && (
              <p className="sm:col-span-2 text-sm text-red-600">{addressError}</p>
            )}
            <div className="sm:col-span-2">
              <button type="submit" className="btn-primary" disabled={addressPending}>
                {addressPending ? t("common.saving") : t("account.saveAddress")}
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 space-y-3">
          {addresses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
              <MapPin size={22} className="mx-auto mb-2 text-ink-300" />
              {t("account.noAddresses")}
            </div>
          ) : (
            addresses.map((address) => (
              <div key={address.id} className="rounded-xl border border-ink-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm leading-relaxed text-ink-700">
                    <p className="font-medium">
                      {address.fullName}
                      {address.isDefault && (
                        <span className="ml-2 rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-medium text-sage-800">
                          {t("account.default")}
                        </span>
                      )}
                    </p>
                    <p>{address.line1}</p>
                    {address.line2 && <p>{address.line2}</p>}
                    <p>
                      {[address.city, address.state && localizeGovernorate(address.state, locale), address.postalCode].filter(Boolean).join(", ")}
                    </p>
                    <p>{address.country}</p>
                    {address.phone && <p className="text-ink-500">{address.phone}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteAddress(address.id)}
                    className="rounded-full p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                    aria-label={t("account.deleteAddress")}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
