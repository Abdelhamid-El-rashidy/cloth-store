"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { dirFor, type Locale } from "@/lib/i18n/config";
import { translate, type MessageKey, type Vars } from "@/lib/i18n";

type I18nValue = {
  locale: Locale;
  dir: "ltr" | "rtl";
  isRTL: boolean;
  t: (key: MessageKey, vars?: Vars) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = useCallback(
    (key: MessageKey, vars?: Vars) => translate(locale, key, vars),
    [locale]
  );

  const value = useMemo<I18nValue>(
    () => ({ locale, dir: dirFor(locale), isRTL: locale === "ar", t }),
    [locale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
