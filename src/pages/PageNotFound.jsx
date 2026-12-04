import { useLocale } from "../i18n/locale";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { secondaryButton } from "../components/formStyles";

export default function PageNotFound() {
  const { t } = useLocale();
  return (
    <main className="min-h-full bg-slate-50 p-4 text-slate-800 lg:p-6">
      <PageHeader title={t("Page not found")} description={t("The page you requested could not be found.")}>
        <Link to="/dashboard" className={secondaryButton}>{t("Back to Dashboard")}</Link>
      </PageHeader>
    </main>
  );
}
