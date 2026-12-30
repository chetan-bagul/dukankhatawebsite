// Switch the interface language through the locale provider.

import { ChevronDown, Languages } from "lucide-react";
import { languages, useLocale } from "../i18n/locale";
import { focusRing } from "./formStyles";

const pickerStyle =
  "supports-[appearance:base-select]:[appearance:base-select] [&::picker-icon]:hidden [&::picker(select)]:[appearance:base-select] [&::picker(select)]:mt-1.5 [&::picker(select)]:rounded-xl [&::picker(select)]:border [&::picker(select)]:border-slate-200 [&::picker(select)]:bg-white [&::picker(select)]:p-1.5 [&::picker(select)]:shadow-lg";
const optionStyle =
  "min-h-10 cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 focus:bg-brand-100 checked:bg-brand-50 checked:text-brand-800 [&::checkmark]:order-last [&::checkmark]:ml-auto [&::checkmark]:text-brand-700";

export default function LanguageSelect() {
  const { language, setLanguage, t } = useLocale();

  return (
    <label className="relative inline-block w-32 max-w-full align-middle text-sm text-slate-700">
      <Languages
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-brand-700"
      />
      <select
        aria-label={t("Language")}
        title={t("Language")}
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        className={`block min-h-11 w-full min-w-0 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-2 pr-8 pl-9 font-medium transition-colors hover:border-brand-300 hover:bg-brand-50 ${focusRing} ${pickerStyle}`}
      >
        {languages.map(({ id, name }) => (
          <option key={id} value={id} lang={id} className={optionStyle}>
            {name}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
      />
    </label>
  );
}
