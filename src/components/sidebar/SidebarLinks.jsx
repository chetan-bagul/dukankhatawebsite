import { useLocale } from "../../i18n/locale";
import { Link, NavLink } from "react-router-dom";
import { BookOpen, CircleUserRound, ClipboardPen, LayoutDashboard, LogOut, Package, Receipt, Users } from "lucide-react";
import { focusRing } from "../formStyles";

const navigation = [
  { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { name: "Add Day Entry", path: "/day-entry", icon: ClipboardPen },
  { name: "Credit Customers", path: "/credit-customers", icon: Users },
  { name: "Items List", path: "/items", icon: Package },
  { name: "Expenses", path: "/expenses", icon: Receipt },
];

export function Brand({ compact = false, onClick }) {
  const { t } = useLocale();
  return (
    <Link
      to="/"
      aria-label={t("Dukankhata dashboard")}
      title={compact ? t("Dukankhata") : undefined}
      onClick={onClick}
      className={`inline-flex min-h-11 min-w-0 items-center gap-3 rounded-lg ${focusRing} ${compact ? "w-full justify-center lg:w-auto lg:justify-start" : ""}`}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
        <BookOpen size={19} aria-hidden="true" />
      </span>
      <span className={`truncate text-base font-semibold tracking-tight ${compact ? "hidden lg:block" : ""}`}>{t("Dukankhata")}</span>
    </Link>
  );
}

export function Navigation({ compact = false, onNavigate }) {
  const { t } = useLocale();
  return (
    <nav aria-label={t("Main navigation")} className="px-3 py-5">
      <ul className="space-y-1.5">
        {navigation.map(({ name, path, icon: Icon }) => (
          <li key={path}>
            <NavLink
              to={path}
              end
              aria-label={t(name)}
              title={compact ? t(name) : undefined}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${focusRing} ${
                  compact ? "justify-center lg:justify-start" : ""
                } ${isActive ? "bg-brand-100 text-brand-800" : "text-slate-700 hover:bg-slate-200 hover:text-slate-950"}`
              }
            >
              <Icon size={19} className="shrink-0" aria-hidden="true" />
              <span className={compact ? "hidden lg:block" : ""}>{t(name)}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AccountActions({ name, onNavigate, onLogout, compact = false }) {
  const { t } = useLocale();
  const layout = compact ? "justify-center lg:justify-start" : "";
  const label = compact ? "hidden lg:block" : "";

  return (
    <div aria-label={t("Account")} role="group" className="mt-auto space-y-1 border-t border-slate-200 px-3 py-3">
      <NavLink
        to="/profile"
        aria-label={t("Profile")}
        title={compact ? t("Profile") : undefined}
        onClick={onNavigate}
        className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${layout} ${focusRing} ${isActive ? "bg-brand-100 text-brand-800" : "text-slate-700 hover:bg-slate-200 hover:text-slate-950"}`}
      >
        <CircleUserRound size={19} className="shrink-0" aria-hidden="true" />
        <span className={`min-w-0 ${label}`}>
          <span className="block truncate font-semibold">{name || t("Profile")}</span>
          {name && <span className="block text-xs text-slate-600">{t("Profile")}</span>}
        </span>
      </NavLink>
      <button
        type="button"
        aria-label={t("Log out")}
        title={compact ? t("Log out") : undefined}
        onClick={onLogout}
        className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-red-50 hover:text-red-700 ${layout} ${focusRing}`}
      >
        <LogOut size={19} className="shrink-0" aria-hidden="true" />
        <span className={label}>{t("Log out")}</span>
      </button>
    </div>
  );
}
