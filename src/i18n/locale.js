// Expose language helpers to components that need translated labels.

import { createContext, useContext } from "react";

export const LocaleContext = createContext(null);

export const useLocale = () => {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error("useLocale must be used inside LocaleProvider");
  }

  return context;
};
