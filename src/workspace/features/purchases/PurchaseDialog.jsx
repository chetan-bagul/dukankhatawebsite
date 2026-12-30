// Keep the purchase task in a dialog so closing it returns to the current list.

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { useLocale } from "../../i18n/locale";
export default function PurchaseDialog({ title, close, busy, children }) {
  const ref = useRef(null),
    id = useId();
  const { t } = useLocale();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      className="overscroll-contain m-0 mt-auto max-h-[96dvh] w-full max-w-none sm:m-auto sm:max-h-[92dvh] sm:w-[min(94vw,55rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-xl backdrop:bg-slate-950/45"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <h2 id={id} className="text-xl font-semibold">
          {title}
        </h2>
        <button
          type="button"
          disabled={busy}
          onClick={close}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          aria-label={t("Close")}
        >
          <X size={20} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
