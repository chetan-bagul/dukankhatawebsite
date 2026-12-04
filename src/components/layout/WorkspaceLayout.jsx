import { useLocale } from "../../i18n/locale";
import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../sidebar/Sidebar";
import WorkspaceProvider from "../../context/WorkspaceProvider";
import DataCard from "../DataCard";

export default function WorkspaceLayout() {
  return (
    <WorkspaceProvider>
      <div className="flex h-dvh flex-col overflow-hidden bg-slate-50 md:flex-row">
        <Sidebar />
        <div className="min-h-0 min-w-0 flex-1 overflow-auto">
          <Suspense fallback={<WorkspacePageLoading />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </WorkspaceProvider>
  );
}

function WorkspacePageLoading() {
  const { t } = useLocale();
  return (
    <main className="p-4 lg:p-6">
      <p role="status" className="sr-only">{t("Loading page…")}</p>
      <DataCard loading className="rounded-xl border border-slate-200 bg-white p-5" skeletonClassName="min-h-36" />
    </main>
  );
}
