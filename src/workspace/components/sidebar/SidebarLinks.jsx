// Use the active route to highlight the current destination and expose profile and logout
// controls.

import { useLocale } from "../../i18n/locale";
import { Link, NavLink } from "react-router-dom";
import {
  BookOpen,
  Store,
  ClipboardPen,
  LayoutDashboard,
  LogOut,
  Package,
  Receipt,
  Users,
  Warehouse,
} from "lucide-react";
import { focusRing } from "../formStyles";

const navigation = [
  { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { name: "Add Day Entry", path: "/day-entry", icon: ClipboardPen },
  { name: "Credit Customers", path: "/credit-customers", icon: Users },
  { name: "Items List", path: "/items", icon: Package },
  { name: "Recipes", path: "/recipes", icon: BookOpen },
  { name: "Inventory Management", path: "/inventory", icon: Warehouse },
  { name: "Expenses", path: "/expenses", icon: Receipt },
];

export function Brand({ compact = false, onClick }) {
  const { t } = useLocale();
  return (
    <Link
      to="/dashboard"
      aria-label={t("Dukankhata dashboard")}
      title={compact ? t("Dukankhata") : undefined}
      onClick={onClick}
      className={`inline-flex min-h-11 min-w-0 items-center gap-3 rounded-lg ${focusRing} ${compact ? "w-full justify-center" : ""}`}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
        <Store size={19} aria-hidden="true" />
      </span>
      <span
        className={`truncate text-base font-semibold tracking-tight ${compact ? "hidden" : ""}`}
      >
        Dukan<span className="text-brand-600">khata</span>
      </span>
    </Link>
  );
}

// Only the link icon gets a solid fill. React Router keeps the tile in sync with browser history.
export function Navigation({ compact = false, onNavigate }) {
  const { t } = useLocale();
  return (
    <nav
      aria-label={t("Main navigation")}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3"
    >
      {["Daily work", "Stock & costs"].map((group, index) => (
        <section key={group} aria-label={t(group)}>
          {compact ? (
            index === 1 && <hr className="my-3 border-slate-200" />
          ) : (
            <h2 className="mt-4 ml-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 devanagari:tracking-normal">
              {t(group)}
            </h2>
          )}
          <ul className="space-y-1">
            {(index === 0 ? navigation.slice(0, 3) : navigation.slice(3)).map(
              ({ name, path, icon: Icon }) => (
                <li key={path}>
                  <NavLink
                    end
                    to={path}
                    aria-label={t(name)}
                    title={compact ? t(name) : undefined}
                    onClick={onNavigate}
                    className={`group flex min-h-11 items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 aria-[current=page]:bg-slate-100 aria-[current=page]:font-semibold aria-[current=page]:text-brand-700 ${focusRing} ${compact ? "justify-center" : ""}`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg transition-colors group-aria-[current=page]:bg-brand-600 group-aria-[current=page]:text-white group-aria-[current=page]:shadow-sm">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    {!compact && <span>{t(name)}</span>}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
        </section>
      ))}
    </nav>
  );
}
export function AccountActions({ name, onNavigate, onLogout, compact = false }) {
  const { t } = useLocale();
  const initials = name
    ?.trim()
    .split(/\s+/)
    .filter((_, i, parts) => i === 0 || i === parts.length - 1)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <div className={`flex items-center gap-1 ${compact ? "flex-col" : ""}`}>
      <NavLink
        to="/profile"
        title={name || t("Profile")}
        aria-label={t("Profile")}
        onClick={onNavigate}
        className={`group flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg p-2 hover:bg-slate-50 aria-[current=page]:bg-slate-100 ${focusRing}`}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-semibold text-brand-800 group-aria-[current=page]:rounded-lg group-aria-[current=page]:bg-brand-600 group-aria-[current=page]:text-white">
          {initials || "·"}
        </span>
        {!compact && (
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{name}</span>
            <span className="block text-xs text-slate-500">{t("Profile")}</span>
          </span>
        )}
      </NavLink>
      <button
        type="button"
        aria-label={t("Log out")}
        title={t("Log out")}
        onClick={onLogout}
        className={`grid size-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-700 ${focusRing}`}
      >
        <LogOut size={18} />
      </button>
    </div>
  );
}
