// Keep the selected language available across public and signed-in pages.

import { useState, useEffect, useMemo } from "react";

import { LocaleContext } from "./locale";

import { messages } from "./messages";

const STORAGE_KEY = "dukankhata.language";

const supportedLanguages = ["en", "hi", "mr"];

const LocaleProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    try {
      const savedLanguage = localStorage.getItem(STORAGE_KEY);

      return supportedLanguages.includes(savedLanguage) ? savedLanguage : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;

    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Language selection still works
      // if browser storage is unavailable.
    }
  }, [language]);

  const value = useMemo(
    () => ({
      language,

      setLanguage,

      t: (key) => {
        return messages[language]?.[key] ?? messages.en[key] ?? key;
      },
    }),
    [language],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export default LocaleProvider;
