import { ChevronDown, Languages } from "lucide-react";
import { languages, useLocale } from "../i18n/locale";
import { focusRing } from "./formStyles";

export default function LanguageSelect({ className = "", compact = false }) {
  const { language, setLanguage, t } = useLocale();

  return (
    <label className={`relative min-w-0 text-sm text-slate-700 ${className}`}>
      <Languages size={16} aria-hidden="true" className={`pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 ${compact ? "md:max-lg:left-1/2 md:max-lg:-translate-x-1/2" : ""}`} />
      <select
        aria-label={t("Language")}
        title={t("Language")}
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        className={`block min-h-10 w-full min-w-0 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pr-7 pl-8 font-medium hover:bg-brand-50 ${focusRing} ${compact ? "md:max-lg:px-0 md:max-lg:text-transparent" : ""}`}
      >
        {languages.map(({ id, name }) => <option key={id} value={id} lang={id} className="text-slate-800">{name}</option>)}
      </select>
      <ChevronDown size={14} aria-hidden="true" className={`pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 ${compact ? "md:max-lg:hidden" : ""}`} />
    </label>
  );
}
