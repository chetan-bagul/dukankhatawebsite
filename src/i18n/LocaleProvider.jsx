import { useEffect, useMemo, useState } from "react";
import { languageStorageKey, languages, LocaleContext, localize } from "./locale";

function readLanguage() {
  try {
    const saved = localStorage.getItem(languageStorageKey);
    return languages.some(({ id }) => id === saved) ? saved : "en";
  } catch {
    return "en";
  }
}

export default function LocaleProvider({ children }) {
  const [language, setLanguage] = useState(readLanguage);
  const value = useMemo(() => ({ ...localize(language), language, setLanguage }), [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.querySelector('meta[name="description"]')?.setAttribute(
      "content",
      value.t("Dukankhata helps you record daily sales, track customer credit, log expenses, and review your shop’s accounts."),
    );
    try {
      localStorage.setItem(languageStorageKey, language);
    } catch {
      // The language still works for this session when storage is unavailable.
    }
  }, [language, value]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
