// One navigation panel serves both the desktop sidebar and the mobile drawer.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  PanelLeftOpen,
  PanelLeftClose,
  Menu,
  Languages,
  ChevronDown,
  Check,
  X,
  CircleUserRound,
} from "lucide-react";
import BusinessSwitcher from "../../features/business/BusinessSwitcher";
import { languages, useLocale } from "../../i18n/locale";
import { useSession } from "../../context/sessionContext";
import { useBusiness } from "../../context/businessContext";
import { focusRing, secondaryButton } from "../formStyles";
import { AccountActions, Brand, Navigation } from "./SidebarLinks";
import { accountError } from "../../features/account/api/accountError";

const iconButton = `grid size-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 ${focusRing}`;
const desktopQuery = "(min-width: 48rem)";
export default function Sidebar() {
  const { t, language, setLanguage, translateError } = useLocale();
  const { profile, logout } = useSession();
  const { selectedBusiness } = useBusiness();
  const drawer = useRef(null);
  const languageDialog = useRef(null);
  const signOutDialog = useRef(null);
  const logoutLock = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [desktop, setDesktop] = useState(() => window.matchMedia(desktopQuery).matches);
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1024);
  const compact = desktop && collapsed;
  useEffect(() => {
    const media = window.matchMedia(desktopQuery);
    function resize() {
      drawer.current?.close();
      setOpen(false);
      setDesktop(media.matches);
      if (media.matches) setCollapsed(window.innerWidth < 1024);
    }
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  function closeMenu() {
    drawer.current?.close();
  }
  async function handleLogout() {
    if (logoutLock.current) return;
    logoutLock.current = true;
    setPending(true);
    setError("");
    try {
      await logout();
      signOutDialog.current?.close();
      closeMenu();
    } catch (failure) {
      setError(accountError(failure));
    } finally {
      logoutLock.current = false;
      setPending(false);
    }
  }
  const panel = (
    <>
      <div
        className={`flex shrink-0 items-center gap-2 ${compact ? "flex-col py-2" : "h-16 justify-between px-4"}`}
      >
        <Brand compact={compact} onClick={closeMenu} />
        {desktop ? (
          <button
            className={iconButton}
            title={t(compact ? "Expand sidebar" : "Collapse sidebar")}
            aria-label={t(compact ? "Expand sidebar" : "Collapse sidebar")}
            onClick={() => setCollapsed(!collapsed)}
          >
            {compact ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        ) : (
          <button className={iconButton} aria-label={t("Close menu")} onClick={closeMenu}>
            <X size={19} />
          </button>
        )}
      </div>
      <BusinessSwitcher compact={compact} onNavigate={closeMenu} />
      <Navigation compact={compact} onNavigate={closeMenu} />
      <footer className="shrink-0 border-t border-slate-200 p-3">
        <button
          aria-label={t("Language")}
          title={t("Language")}
          aria-haspopup="dialog"
          onClick={() => languageDialog.current.showModal()}
          className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 ${compact ? "justify-center" : ""} ${focusRing}`}
        >
          <Languages size={18} />
          {!compact && (
            <>
              {languages.find((l) => l.id === language)?.name}
              <ChevronDown className="ml-auto" size={16} />
            </>
          )}
        </button>
        <AccountActions
          name={profile.name}
          compact={compact}
          onNavigate={closeMenu}
          onLogout={() => {
            setError("");
            signOutDialog.current.showModal();
          }}
        />
      </footer>
    </>
  );
  // On very short screens allow the entire panel to scroll so every control remains reachable.
  const panelStyle =
    "flex min-h-0 flex-col bg-white text-slate-900 [@media(max-height:500px)]:overflow-y-auto [@media(max-height:500px)]:[&>nav]:flex-none";
  return (
    <>
      {desktop ? (
        <aside
          className={`${panelStyle} sticky top-0 h-dvh self-start shrink-0 border-r border-slate-200 print:hidden ${compact ? "w-[4.5rem]" : "w-64"}`}
        >
          {panel}
        </aside>
      ) : (
        <>
          <header className="sticky top-0 z-30 flex shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 pb-2 pt-[calc(env(safe-area-inset-top)+0.5rem)] print:hidden">
            <button
              className={iconButton}
              aria-label={t("Menu")}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => {
                drawer.current.showModal();
                setOpen(true);
              }}
            >
              <Menu size={21} />
            </button>
            <Link className="min-w-0 flex-1 truncate font-semibold" to="/dashboard">
              {selectedBusiness?.name || "Dukankhata"}
            </Link>
            <Link className={iconButton} to="/profile" aria-label={t("Profile")}>
              <CircleUserRound size={23} />
            </Link>
          </header>
          <dialog
            ref={drawer}
            id="mobile-navigation"
            aria-label={t("Main navigation menu")}
            onClose={() => setOpen(false)}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeMenu();
            }}
            className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-slate-950/40"
          >
            <div
              className={`${panelStyle} h-full w-[min(294px,91vw)] pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-xl motion-safe:transition-transform motion-safe:duration-200 motion-safe:starting:-translate-x-full`}
            >
              {panel}
            </div>
          </dialog>
        </>
      )}
      <dialog
        ref={languageDialog}
        aria-label={t("Language")}
        className="m-auto w-[min(92vw,360px)] rounded-2xl p-5 text-sm shadow-xl backdrop:bg-slate-950/40"
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t("Language")}</h2>
          <button
            className={iconButton}
            aria-label={t("Close")}
            onClick={() => languageDialog.current.close()}
          >
            <X size={18} />
          </button>
        </div>
        {languages.map(({ name, id }) => (
          <button
            key={id}
            lang={id}
            className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 hover:bg-slate-50 aria-pressed:bg-brand-50 aria-pressed:text-brand-700"
            aria-pressed={language === id}
            onClick={() => {
              setLanguage(id);
              languageDialog.current.close();
            }}
          >
            {name}
            {id === language && <Check size={17} />}
          </button>
        ))}
      </dialog>
      <dialog
        ref={signOutDialog}
        aria-label={t("Sign out?")}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        className="m-auto w-[min(92vw,360px)] rounded-2xl p-5 shadow-xl backdrop:bg-slate-950/40"
      >
        <h2 className="text-lg font-semibold">{t("Sign out?")}</h2>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {translateError(error)}
          </p>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            disabled={pending}
            className={secondaryButton}
            onClick={() => signOutDialog.current.close()}
          >
            {t("Cancel")}
          </button>
          <button
            disabled={pending}
            className="min-h-11 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            onClick={handleLogout}
          >
            {t(pending ? "Signing out…" : "Sign out")}
          </button>
        </div>
      </dialog>
    </>
  );
}
