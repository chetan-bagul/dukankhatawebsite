import { useLocale } from "../i18n/locale";
import { secondaryButton } from "./formStyles";

// This never cancels a server transaction. It is an explicit reconciliation escape hatch,
// only after the owner checks the saved records and confirms the outcome.
export default function PendingReview({ onConfirmed, disabled = false, label }) {
  const { t } = useLocale();
  return (
    <button type="button" disabled={disabled} className={secondaryButton + " mt-2"}
      onClick={() => {
        if (window.confirm(t("Check the saved records and stock or payment history first. Clearing this local warning does not cancel any server transaction. Have you verified the outcome?")))
          onConfirmed();
      }}>
      {t(label || "I verified the previous save")}
    </button>
  );
}
