// Keep navigation accessible when the desktop links no longer fit.

import { financialReportsEnabled } from "../../featureFlags";
import { useState, useRef, useEffect, useId } from "react";

import { NavLink, Link } from "react-router-dom";

import {
  ListChecks,
  CircleHelp,
  Menu,
  X,
  Home,
  LayoutGrid,
  Info,
  Mail,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Receipt,
  Users,
  Wallet,
  Package,
  Coffee,
  BarChart3,
} from "lucide-react";

import { landingMessages } from "../../i18n/landingMessages";
import LanguageSelect from "./LanguageSelect";

import { useLocale } from "../../i18n/locale";

const MobileMenu = () => {
  const [open, setOpen] = useState(false);

  const menuRef = useRef(null);

  const triggerRef = useRef(null);

  const menuId = useId();

  const { t, language } = useLocale();
  const text = landingMessages[language] ?? landingMessages.en;

  const navLinks = [
    { name: t("home"), path: "/", icon: Home },

    {
      name: t("features"),
      path: "/#features",
      icon: LayoutGrid,
    },

    { name: text.howLink, path: "/#how", icon: ListChecks },
    { name: text.faqLink, path: "/#faq", icon: CircleHelp },
    {
      name: t("about"),
      path: "/about",
      icon: Info,
    },

    {
      name: t("contact"),
      path: "/contact",
      icon: Mail,
    },
  ];

  const featureLinks = [
    {
      name: t("dailySales"),
      path: "/#daily-sales",
      icon: Receipt,
    },

    {
      name: t("customerCredit"),
      path: "/#customer-credit",
      icon: Users,
    },

    {
      name: t("expenses"),
      path: "/#expenses",
      icon: Wallet,
    },

    {
      name: t("inventory"),
      path: "/#inventory",
      icon: Package,
    },

    {
      name: t("recipes"),
      path: "/#recipes",
      icon: Coffee,
    },

    {
      name: t("financialReports"),
      path: "/#reports",
      icon: BarChart3,
    },
  ];

  /* Close when clicking outside */

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [open]);

  return (
    <div
      ref={menuRef}
      className="relative xl:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);

          triggerRef.current?.focus();
        }
      }}
    >
      {/* Menu Toggle */}

      <button
        ref={triggerRef}
        type="button"
        aria-label={open ? t("closeMenu") : t("openMenu")}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((previous) => !previous)}
        className="
                    flex size-11 items-center justify-center
                    rounded-button border border-border
                    bg-white text-heading
                    hover:bg-brand-50
                    transition-colors
                    focus-visible:outline-2
                    focus-visible:outline-brand-500
                "
      >
        {open ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
      </button>

      {/* Floating Menu */}

      {open && (
        <div
          id={menuId}
          className="
                        absolute right-0 top-full
                        z-50 mt-4
                        w-[330px] max-w-[calc(100vw-2rem)]
                        max-h-[calc(100dvh-6rem)]
                        overflow-y-auto
                        rounded-card
                        border border-border
                        bg-white p-3
                        shadow-dropdown
                        motion-safe:animate-page-enter
                    "
        >
          {/* Navigation Links */}

          <nav aria-label={t("mobileNavigation")} className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;

              /* Expandable Features Section */

              if (link.path === "/#features") {
                return (
                  <details key={link.path} className="group">
                    <summary
                      className="
                        flex min-h-12
                        cursor-pointer list-none
                        items-center gap-3
                        rounded-lg px-3 py-2
                        text-sm font-medium
                        text-slate-700
                        hover:bg-brand-50
                        group-open:bg-brand-50
                        group-open:text-brand-600
                        [&::-webkit-details-marker]:hidden
                    "
                    >
                      <LayoutGrid size={19} />

                      <span className="flex-1">{link.name}</span>

                      <ChevronDown
                        size={16}
                        className="
                                motion-safe:transition-transform
                                group-open:rotate-180
                            "
                        aria-hidden="true"
                      />
                    </summary>

                    {/* Feature Submenu */}

                    <div
                      className="
                        mt-2 ml-4 space-y-1
                        border-l border-slate-200 pl-3
                    "
                    >
                      {featureLinks
                        .filter((item) => financialReportsEnabled || item.path !== "/#reports")
                        .map((feature) => {
                          const FeatureIcon = feature.icon;

                          return (
                            <Link
                              key={feature.path}
                              to={feature.path}
                              onClick={() => setOpen(false)}
                              className="
                                        flex min-h-11
                                        items-center gap-3
                                        rounded-lg px-3 py-2
                                        text-sm text-slate-600
                                        hover:bg-brand-50
                                        hover:text-brand-600
                                    "
                            >
                              <FeatureIcon size={17} aria-hidden="true" />

                              {feature.name}
                            </Link>
                          );
                        })}
                    </div>
                  </details>
                );
              }

              if (link.path.startsWith("/#"))
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Icon size={19} />
                    {link.name}
                  </Link>
                );
              /* Normal Navigation Links */

              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `

                    flex min-h-12
                    items-center gap-3
                    rounded-lg px-3 py-2
                    text-sm font-medium
                    transition-colors

                    ${isActive ? "bg-brand-50 text-brand-600" : "text-slate-700 hover:bg-slate-50"}

                `}
                >
                  <Icon size={19} aria-hidden="true" />

                  <span className="flex-1">{link.name}</span>

                  <ChevronRight size={16} aria-hidden="true" />
                </NavLink>
              );
            })}
          </nav>

          {/* Language Selector */}

          <div
            className="
                        my-3 border-t border-border
                        pt-3
                    "
          >
            <LanguageSelect />
          </div>

          {/* Authentication Buttons */}

          <div className="flex flex-col gap-2">
            <Link
              to="/sign-in"
              onClick={() => setOpen(false)}
              className="
                                flex min-h-11
                                items-center justify-center
                                rounded-button
                                border border-slate-300
                                bg-white px-4 py-2
                                text-sm font-semibold
                                text-brand-600
                                hover:bg-brand-50
                            "
            >
              {t("signIn")}
            </Link>

            <Link
              to="/sign-up"
              onClick={() => setOpen(false)}
              className="
                                flex min-h-11
                                items-center justify-center
                                gap-2 rounded-button
                                bg-accent-500 px-4 py-2
                                text-sm font-semibold
                                text-brand-950
                                hover:bg-accent-600
                            "
            >
              {t("getStarted")}

              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileMenu;
