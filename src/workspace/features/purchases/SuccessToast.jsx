// Acknowledge a completed purchase action without navigating away.

import { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";
import { useLocale } from "../../i18n/locale";
const PURCHASE_TOAST_DURATION = 2000;
export default function SuccessToast({ notice, dismiss }) {
  const { t } = useLocale();
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(dismiss, PURCHASE_TOAST_DURATION);
    return () => clearTimeout(timer);
  }, [notice, dismiss]);
  if (!notice) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="purchase-success-toast"
      className="fixed inset-x-3 top-4 z-[100] mx-auto flex max-w-sm items-start gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-emerald-800 shadow-xl sm:inset-x-auto sm:right-5 sm:mx-0"
    >
      <CheckCircle2 className="mt-0.5 shrink-0" size={25} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t("Purchase saved successfully")}</p>
        <p className="mt-0.5 text-xs">
          {t("Purchase")} {notice.id} · {t("Purchase recorded.")}
        </p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t("Close")}
        className="rounded p-1 hover:bg-emerald-50"
      >
        <X size={16} />
      </button>
    </div>
  );
}
