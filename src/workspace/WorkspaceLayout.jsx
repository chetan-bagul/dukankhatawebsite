// Connect the active account and language to the signed-in workspace.

import { useMemo } from "react";
import { useLocale } from "../i18n/locale";
import { LocaleContext, localize } from "./i18n/locale";
import { useSession } from "../context/sessionContext";
import WorkspaceShell from "./components/layout/WorkspaceLayout";

// Adapt the existing language preference without introducing another language state.
export default function WorkspaceLayout() {
  const { language, setLanguage } = useLocale();
  const { profile } = useSession();
  const value = useMemo(
    () => ({
      ...localize(language),
      language,
      setLanguage,
    }),
    [language, setLanguage],
  );
  return (
    <LocaleContext.Provider value={value}>
      <WorkspaceShell key={profile.id} />
    </LocaleContext.Provider>
  );
}
