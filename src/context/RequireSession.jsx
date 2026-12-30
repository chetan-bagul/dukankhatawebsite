// Wait for session restoration before deciding whether to redirect to sign-in.

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSession } from "./sessionContext";
import { signInPath } from "../lib/workspaceRoutes";
import { useLocale } from "../i18n/locale";
import { authMessages } from "../i18n/authMessages";
import ScreenLoader from "../components/feedback/ScreenLoader";
import FeedbackPanel from "../components/feedback/FeedbackPanel";
export default function RequireSession() {
  const { profile, loading, sessionError } = useSession();
  const { language } = useLocale();
  const { pathname, search } = useLocation();
  const t = authMessages[language] ?? authMessages.en;
  if (loading) return <ScreenLoader checking />;
  if (!profile && sessionError)
    return (
      <main className="grid min-h-dvh place-items-center bg-background p-4">
        <FeedbackPanel message={t.offline} onRetry={() => window.location.reload()} />
      </main>
    );
  return profile ? <Outlet /> : <Navigate to={signInPath(pathname + search)} replace />;
}
