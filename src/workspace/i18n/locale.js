// Expose language helpers to components that need translated labels.

import { createContext, useContext } from "react";
import { messages } from "./messages";

export const languages = [
  { id: "en", name: "English", locale: "en-IN" },
  { id: "mr", name: "मराठी", locale: "mr-IN" },
  { id: "hi", name: "हिन्दी", locale: "hi-IN" },
];

export const languageStorageKey = "dukankhata.language";
export const LocaleContext = createContext(null);

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used within LocaleProvider.");
  return value;
}

export function localize(language) {
  const index = languages.findIndex(({ id }) => id === language);
  const locale = languages[index]?.locale ?? languages[0].locale;
  const currency = new Intl.NumberFormat(locale, { style: "currency", currency: "INR" });
  const number = new Intl.NumberFormat(locale);
  const ungroupedNumber = new Intl.NumberFormat(locale, { useGrouping: false });
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });
  const chartDate = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const asDate = (value) => new Date(`${value}T00:00:00`);
  function formatDateWith(formatter, value) {
    const parsed = asDate(value);
    return Number.isNaN(parsed.getTime()) ? String(value ?? "") : formatter.format(parsed);
  }

  function t(key, values = {}) {
    if (typeof key !== "string") return String(key ?? "");
    const message = Object.hasOwn(messages, key) ? (messages[key][index - 1] ?? key) : key;
    return message.replace(/\{(\w+)\}/g, (token, name) => {
      if (!Object.hasOwn(values, name)) return token;
      const value = values[name];
      return typeof value === "number" ? number.format(value) : String(value);
    });
  }

  function translateError(message) {
    return t(
      Object.hasOwn(messages, message) ? message : "An unexpected error occurred. Try again.",
    );
  }

  return {
    t,
    translateError,
    formatPaise: (paise) => paise == null || !Number.isSafeInteger(Number(paise)) || paise === "" ? "—" : currency.format(Number(paise) / 100),
    formatRupees: currency.format,
    formatNumber: number.format,
    formatYear: ungroupedNumber.format,
    formatDate: (value) => formatDateWith(date, value),
    formatChartDate: (value) => formatDateWith(chartDate, value),
    formatDateRange: (start, end) => date.formatRange(asDate(start), asDate(end)),
  };
}
