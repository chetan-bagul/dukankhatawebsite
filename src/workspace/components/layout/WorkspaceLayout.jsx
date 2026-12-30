// Keep navigation mounted while the document is the main vertical scroll area.

import BusinessProvider from "../../context/BusinessProvider";
import { useBusiness } from "../../context/businessContext";
import { useSession } from "../../context/sessionContext";
import { useLocale } from "../../i18n/locale";
import { Suspense, useLayoutEffect } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";
import Sidebar from "../sidebar/Sidebar";
import WorkspaceProvider from "../../context/WorkspaceProvider";
import PageLoader from "../PageLoader";
import FeedbackPanel from "../../../components/feedback/FeedbackPanel";
import ErrorBoundary from "../../../components/feedback/ErrorBoundary";

// Keep long groups of Tailwind utilities outside the markup.
const scrollLayoutClasses = [
  "wrap-anywhere [&_:is(input,select,textarea,fieldset)]:min-w-0",
  "[&_:is(input,select,textarea,fieldset)]:max-w-full",
  "[&_:is(.overflow-x-auto,.overflow-auto)]:max-w-full",
  "[&_:is(.overflow-x-auto,.overflow-auto)]:overscroll-x-contain",
  "[&_:focus-visible]:outline-offset-2",
  "max-md:[&_:is(input:not([type=checkbox],[type=radio]),select,textarea)]:text-base",
  "max-md:[&_main]:min-w-0 min-w-0 flex-1",
].join(" ");

export default function WorkspaceLayout() {
  const { profile } = useSession();
  return (
    <BusinessProvider key={profile.id}>
      <WorkspaceContent />
    </BusinessProvider>
  );
}

function WorkspaceContent() {
  const { businessId, loading, error, retry } = useBusiness();
  const { t } = useLocale();
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  const isProfile = pathname.replace(/\/$/, "") === "/profile";
  return (
    <>
      {/* Document scrolling keeps long pages usable without nested page scrollbars. */}
      <div className="flex min-h-dvh min-w-0 flex-col bg-slate-50 md:flex-row print:block">
        <Sidebar />
        <div data-workspace-content className={scrollLayoutClasses}>
          <Suspense fallback={<PageLoader />}>
            {isProfile ? (
              <ErrorBoundary key={pathname}>
                <div className="min-w-0 motion-safe:animate-fade-in">
                  <Outlet />
                </div>
              </ErrorBoundary>
            ) : loading ? (
              <PageLoader />
            ) : error ? (
              <div className="p-4 sm:p-6">
                <FeedbackPanel title={t("Unable to load businesses.")} onRetry={retry} />
              </div>
            ) : businessId == null ? (
              <div className="p-6">
                <p>{t("Create your first business to continue.")}</p>
                <Link className="text-brand-700 underline" to="/profile?tab=businesses">
                  {t("My businesses")}
                </Link>
              </div>
            ) : (
              <WorkspaceProvider key={businessId} businessId={businessId}>
                <ErrorBoundary key={pathname}>
                  <div className="min-w-0 motion-safe:animate-fade-in">
                    <Outlet />
                  </div>
                </ErrorBoundary>
              </WorkspaceProvider>
            )}
          </Suspense>
        </div>
      </div>
    </>
  );
}
