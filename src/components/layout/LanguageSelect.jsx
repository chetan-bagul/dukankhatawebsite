// Switch the interface language through the locale provider.

import { Languages, ChevronDown } from "lucide-react";

import { useLocale } from "../../i18n/locale";

const LanguageSelect = () => {
  const { language, setLanguage, t } = useLocale();

  const languages = [
    { code: "en", name: "English" },

    { code: "hi", name: "हिंदी" },

    { code: "mr", name: "मराठी" },
  ];

  return (
    <div className="relative">
      <Languages
        size={18}
        aria-hidden="true"
        className="
                    absolute left-3 top-1/2
                    -translate-y-1/2
                    pointer-events-none
                    text-brand-600
                "
      />

      <select
        aria-label={t("language")}
        value={language}
        onChange={(event) => {
          setLanguage(event.target.value);
        }}
        className="
                    min-h-11 w-32
                    appearance-none
                    rounded-button
                    border border-border
                    bg-white
                    py-2 pl-10 pr-7
                    text-sm font-medium
                    text-heading
                    cursor-pointer
                    focus:outline-none
                    focus:border-brand-500
                    focus:ring-2 focus:ring-brand-100
                "
      >
        {languages.map((item) => (
          <option key={item.code} value={item.code} lang={item.code}>
            {item.name}
          </option>
        ))}
      </select>

      <ChevronDown
        size={15}
        aria-hidden="true"
        className="
                    absolute right-2 top-1/2
                    -translate-y-1/2
                    pointer-events-none
                    text-muted
                "
      />
    </div>
  );
};

export default LanguageSelect;
