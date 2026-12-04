import { useLocale } from "../../i18n/locale";
import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { focusRing, primaryButton } from "../../components/formStyles";
import LanguageSelect from "../../components/LanguageSelect";
import SiteBrand from "./SiteBrand";

const links = [
  { to: "/", text: "Home" },
  { to: "/about", text: "About Us" },
  { to: "/contact", text: "Contact Us" },
];

export default function SiteNavbar({ signedIn }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);

  return (
    <header
      className="relative z-20 border-b border-slate-200 bg-white"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-4 py-3 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-4 lg:px-12">
        <div className="col-start-1 row-start-1"><SiteBrand /></div>
        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-2 lg:col-start-3 lg:gap-3">
          <LanguageSelect className="hidden lg:inline-flex" />
          {!signedIn && (
            <Link to="/sign-in" className={`hidden min-h-11 items-center rounded-md px-2 text-sm font-semibold text-slate-700 hover:text-brand-600 lg:inline-flex ${focusRing}`}>{t("Sign in")}</Link>
          )}
          <Link to={signedIn ? "/dashboard" : "/sign-up"} className={`${primaryButton} min-h-11 rounded-xl max-sm:px-3`}>{signedIn ? t("Dashboard") : t("Sign up")}</Link>
          <button
            ref={toggle}
            type="button"
            aria-controls="public-navigation"
            aria-expanded={open}
            aria-label={open ? t("Close menu") : t("Open menu")}
            onClick={() => setOpen(!open)}
            className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-slate-200 hover:bg-brand-50 lg:hidden ${focusRing}`}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
        <nav id="public-navigation" aria-label={t("Main navigation")} className={`${open ? "flex" : "hidden"} col-span-2 row-start-2 mt-3 flex-col gap-1 border-t border-slate-200 pt-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:flex lg:flex-row lg:gap-1.5 lg:rounded-xl lg:border lg:bg-slate-50 lg:p-1`}>
          {links.map(({ to, text }) => (
            <NavLink key={to} to={to} end onClick={() => setOpen(false)} className={`inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-white hover:text-brand-700 aria-[current=page]:bg-brand-100 aria-[current=page]:text-brand-800 ${focusRing}`}>{t(text)}</NavLink>
          ))}
          {!signedIn && (
            <Link to="/sign-in" className={`flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-brand-50 lg:hidden ${focusRing}`}>{t("Sign in")}</Link>
          )}
          <div className="p-2 lg:hidden"><LanguageSelect className="w-full max-w-48" /></div>
        </nav>
      </div>
    </header>
  );
}
