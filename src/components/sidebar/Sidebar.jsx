import { useLocale } from "../../i18n/locale";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { useSession } from "../../context/sessionContext";
import { focusRing } from "../formStyles";
import LanguageSelect from "../LanguageSelect";
import { AccountActions, Brand, Navigation } from "./SidebarLinks";

export default function Sidebar() {
  const { t } = useLocale();
  const { profile, logout } = useSession();
  const drawer = useRef(null);
  const closeButton = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const persistentNav = window.matchMedia("(min-width: 48rem)");
    const closeOnLargerScreen = (event) => {
      if (event.matches) drawer.current?.close();
    };
    persistentNav.addEventListener("change", closeOnLargerScreen);
    return () => persistentNav.removeEventListener("change", closeOnLargerScreen);
  }, []);

  function openMenu() {
    if (!drawer.current || drawer.current.open) return;
    drawer.current.showModal();
    setIsOpen(true);
    closeButton.current?.focus();
  }

  function closeMenu() {
    drawer.current?.close();
  }

  return (
    <>
      <header className="shrink-0 border-b border-slate-200 bg-slate-50 text-slate-950 pt-[env(safe-area-inset-top)] md:hidden">
        <div className="flex min-h-16 items-center justify-between gap-3 px-4 py-2">
          <Brand />
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls="mobile-navigation"
            aria-expanded={isOpen}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 ${focusRing}`}
            onClick={openMenu}
          >
            <Menu size={18} aria-hidden="true" />{t("Menu")}</button>
        </div>
      </header>

      <aside className="hidden w-[4.5rem] shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-slate-50 text-slate-950 md:flex lg:w-60">
        <div className="border-b border-slate-200 px-3 py-4 lg:px-5">
          <Brand compact />
        </div>
        <Navigation compact />
        <LanguageSelect compact className="mx-3 mb-3 block" />
        <AccountActions name={profile.name} onLogout={logout} compact />
      </aside>

      <dialog
        ref={drawer}
        id="mobile-navigation"
        aria-labelledby="mobile-navigation-title"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-slate-700/35"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <div className="flex h-full w-[85vw] max-w-xs flex-col overflow-y-auto border-r border-slate-200 bg-slate-50 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-slate-950 shadow-2xl">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <h2 id="mobile-navigation-title" className="sr-only">{t("Main navigation menu")}</h2>
            <Brand onClick={closeMenu} />
            <button
              ref={closeButton}
              type="button"
              aria-label={t("Close menu")}
              className={`inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-200 hover:text-slate-950 ${focusRing}`}
              onClick={closeMenu}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <Navigation onNavigate={closeMenu} />
          <LanguageSelect className="mx-3 mb-3 block" />
          <AccountActions
            name={profile.name}
            onNavigate={closeMenu}
            onLogout={() => {
              closeMenu();
              logout();
            }}
          />
        </div>
      </dialog>
    </>
  );
}
