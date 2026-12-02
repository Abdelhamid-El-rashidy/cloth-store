import type { Locale } from "./config";
import { messages, type MessageKey } from "./messages";

export type { Locale, MessageKey };
export { LOCALE_COOKIE, LOCALES, DEFAULT_LOCALE, isLocale, dirFor, localeNames } from "./config";

export type Vars = Record<string, string | number>;

export function translate(locale: Locale, key: MessageKey, vars?: Vars): string {
  const template = messages[locale]?.[key] ?? messages.en[key] ?? key;
  if (!vars) return template;
  return Object.entries(vars).reduce(
    (value, [name, replacement]) => value.replaceAll(`{${name}}`, String(replacement)),
    template
  );
}

export function getMessages(locale: Locale) {
  return messages[locale] ?? messages.en;
}
