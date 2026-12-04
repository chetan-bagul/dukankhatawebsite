import { useLocale } from "../../i18n/locale";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { fieldClass } from "../../components/formStyles";

export default function PasswordField({ value, registering, onChange }) {
  const { t } = useLocale();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <label htmlFor="account-password" className="mb-1.5 block text-sm font-medium">{t("Password")}</label>
      <div className="relative">
        <input
          id="account-password"
          type={showPassword ? "text" : "password"}
          name="password"
          autoComplete={registering ? "new-password" : "current-password"}
          aria-describedby={registering ? "password-requirements" : undefined}
          className={`${fieldClass} h-11 pr-12`}
          minLength={registering ? 12 : undefined}
          maxLength={128}
          required
          value={value}
          onChange={onChange}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? t("Hide password") : t("Show password")}
          aria-controls="account-password"
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-slate-600 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-600"
        >
          {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      </div>
      {registering && <p id="password-requirements" className="mt-1.5 text-xs text-slate-600">{t("Use at least 12 characters.")}</p>}
    </div>
  );
}
