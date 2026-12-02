import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, dirFor, isLocale, type Locale } from "./config";
import { translate, type MessageKey, type Vars } from "./index";

export function getLocale(): Locale {
  const value = cookies().get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function getDirection(locale: Locale) {
  return dirFor(locale);
}

export function getT(locale: Locale) {
  return (key: MessageKey, vars?: Vars) => translate(locale, key, vars);
}

export function t(locale: Locale, key: MessageKey, vars?: Vars) {
  return translate(locale, key, vars);
}
