import { useLocale } from "../../i18n/locale";
import { BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { focusRing } from "../../components/formStyles";

export default function SiteBrand() {
  const { t } = useLocale();
  return (
    <Link to="/" className={`inline-flex w-fit items-center gap-2.5 rounded-lg text-base font-bold tracking-tight sm:text-lg ${focusRing}`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
        <BookOpen size={18} aria-hidden="true" />
      </span>{t("Dukankhata")}</Link>
  );
}
