// Group feature links behind one control in the public header.

import { useLocale } from "../../i18n/locale";
import { landingMessages } from "../../i18n/landingMessages";
import { financialReportsEnabled } from "../../featureFlags";
import { useState, useRef, useEffect, useId } from "react";

import { Link } from "react-router-dom";

import {
  ChevronDown,
  Receipt,
  Users,
  Wallet,
  Package,
  Coffee,
  BarChart3,
  ArrowRight,
} from "lucide-react";

const FeaturesDropdown = () => {
  const { language, t } = useLocale();
  const text = landingMessages[language] ?? landingMessages.en;
  const items = [
    ["daily-sales", Receipt],
    ["customer-credit", Users],
    ["inventory", Package],
    ["expenses", Wallet],
    ["recipes", Coffee],
    ["reports", BarChart3],
  ].map(([id, icon], i) => ({
    name: text.features[i][0],
    description: text.features[i][1],
    icon,
    path: "/#" + id,
  }));
  const featureGroups = [
    { title: text.dailyGroup, items: [items[0], items[1], items[3]] },
    { title: text.productGroup, items: [items[2], items[4], items[5]] },
  ];
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef(null);

  const triggerRef = useRef(null);

  const dropdownId = useId();

  /* Close when clicking outside */

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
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
      ref={dropdownRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);

          triggerRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      {/* Dropdown Trigger */}

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={dropdownId}
        onClick={() => setOpen((previous) => !previous)}
        className="
                    inline-flex items-center gap-1.5
                    text-sm font-medium
                    text-slate-600
                    hover:text-brand-600
                    transition-colors
                    focus-visible:outline-2
                    focus-visible:outline-brand-500
                "
      >
        {t("features")}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`
                        motion-safe:transition-transform
                        duration-200
                        ${open ? "rotate-180" : ""}
                    `}
        />
      </button>

      {/* Dropdown Content */}

      {open && (
        <div
          id={dropdownId}
          className="
                        absolute left-1/2 top-full max-h-[calc(100dvh-6rem)] overflow-y-auto
                        mt-5 w-[580px]
                        max-w-[calc(100vw-2rem)]
                        -translate-x-1/2
                        rounded-card border border-border
                        bg-white p-5
                        shadow-dropdown
                        motion-safe:animate-page-enter
                    "
        >
          <div className="grid grid-cols-2 gap-5">
            {featureGroups.map((group) => (
              <section key={group.title}>
                <h3
                  className="
                                    mb-3 text-xs font-semibold
                                    uppercase tracking-wider
                                    text-muted
                                "
                >
                  {group.title}
                </h3>

                <div className="space-y-1">
                  {group.items
                    .filter((item) => financialReportsEnabled || item.path !== "/#reports")
                    .map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setOpen(false)}
                          className="
                                                    flex items-start gap-3
                                                    rounded-lg p-2.5
                                                    hover:bg-brand-50
                                                    transition-colors
                                                "
                        >
                          <div
                            className="
                                                    flex size-10 shrink-0
                                                    items-center justify-center
                                                    rounded-lg
                                                    bg-brand-50 text-brand-600
                                                "
                          >
                            <Icon size={19} aria-hidden="true" />
                          </div>

                          <div>
                            <p className="text-sm font-semibold">{item.name}</p>

                            <p className="mt-1 text-xs text-muted">{item.description}</p>
                          </div>
                        </Link>
                      );
                    })}
                </div>
              </section>
            ))}
          </div>

          {/* Explore All Features */}

          <Link
            to="/#features"
            onClick={() => setOpen(false)}
            className="
                            mt-4 flex items-center
                            justify-between gap-3
                            rounded-lg bg-brand-50
                            p-4 text-brand-700
                            hover:bg-brand-100
                            transition-colors
                        "
          >
            <div>
              <p className="text-sm font-semibold">{t("features")}</p>

              <p className="mt-1 text-xs">{text.featureHeading}</p>
            </div>

            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default FeaturesDropdown;
