import { useLocale } from "../../i18n/locale";
import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { focusRing } from "../../components/formStyles";
import { useSession } from "../../context/sessionContext";
import SiteFooter from "./SiteFooter";
import SiteNavbar from "./SiteNavbar";

export default function PublicLayout() {
  const { t } = useLocale();
  const { profile } = useSession();
  const { pathname, hash } = useLocation();
  const main = useRef(null);
  const previousPath = useRef(pathname);
  const signedIn = Boolean(profile);

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else if (previousPath.current !== pathname) {
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    previousPath.current = pathname;
  }, [pathname, hash]);

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-950">
      <a href="#main-content" className={`sr-only z-30 rounded-lg bg-white px-4 py-3 focus:not-sr-only focus:absolute focus:top-3 focus:left-3 ${focusRing}`}>{t("Skip to content")}</a>
      <SiteNavbar key={pathname} signedIn={signedIn} />
      <main ref={main} id="main-content" tabIndex={-1} className="flex-1">
        <Outlet context={{ signedIn }} />
      </main>
      <SiteFooter signedIn={signedIn} />
    </div>
  );
}
