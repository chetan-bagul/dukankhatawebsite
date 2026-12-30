// Place the brand, links and account controls in the shared public header.

import { NavLink, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import Logo from "../brand/Logo";
import FeaturesDropdown from "./FeaturesDropdown";
import LanguageSelect from "./LanguageSelect";
import { useLocale } from "../../i18n/locale";
import { landingMessages } from "../../i18n/landingMessages";
import MobileMenu from "./MobileMenu";

const Navbar = () => {
  const { t, language } = useLocale();
  const text = landingMessages[language] ?? landingMessages.en;

  const navLinks = [
    { name: t("about"), path: "/about" },
    { name: t("contact"), path: "/contact" },
  ];

  const navLinkStyles = ({ isActive }) => `
        rounded-sm text-sm font-medium
        transition-colors hover:text-brand-600
        focus-visible:outline-2
        focus-visible:outline-brand-500
        ${isActive ? "text-brand-600" : "text-slate-600"}
    `;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-18 items-center justify-between gap-4">
          {/* Brand Logo */}
          <Logo />

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-4 xl:flex 2xl:gap-7">
            <NavLink to="/" end className={navLinkStyles}>
              {t("home")}
            </NavLink>

            <FeaturesDropdown />
            <Link className="text-sm font-medium text-slate-600 hover:text-brand-600" to="/#how">
              {text.howLink}
            </Link>
            <Link className="text-sm font-medium text-slate-600 hover:text-brand-600" to="/#faq">
              {text.faqLink}
            </Link>

            {navLinks.map((link) => (
              <NavLink key={link.path} to={link.path} className={navLinkStyles}>
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Language and Authentication Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden xl:block">
              <LanguageSelect />
            </div>

            <Link
              to="/sign-in"
              className="
                               hidden xl:inline-flex
                                min-h-11 items-center rounded-lg px-4
                                text-sm font-semibold text-heading
                                hover:bg-slate-100 transition-colors
                            "
            >
              {t("signIn")}
            </Link>

            <Link
              to="/sign-up"
              className="
                                hidden min-[480px]:inline-flex min-h-11
                                items-center justify-center
                                gap-2 rounded-button
                                bg-accent-500 px-4 py-2
                                text-sm font-semibold text-brand-950
                                hover:bg-accent-600 transition-colors
                            "
            >
              {t("getStarted")}

              <ArrowRight size={17} className="hidden sm:block" aria-hidden="true" />
            </Link>
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
