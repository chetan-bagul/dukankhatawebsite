import { useLocale } from "../../i18n/locale";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import CustomerForm from "./CustomerForm";
import CustomerHistory from "./CustomerHistory";

const titles = { add: "Add Customer", edit: "Edit Customer", credit: "Add Credit", payment: "Receive Payment" };

export default function CustomerDialog({ mode, customer, items, commit, onChangeMode, onClose, onSaved }) {
  const { t } = useLocale();
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const title = mode === "history" ? customer?.name ?? t("Customer") : t(titles[mode]);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  useEffect(() => {
    closeButton.current.focus();
  }, [mode]);

  function close() {
    dialog.current.close();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="credit-dialog-title"
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-xl backdrop:bg-slate-950/50 sm:p-6"
      onClose={onClose}
    >
      <header className="mb-5 flex items-center justify-between gap-3">
        <h2 id="credit-dialog-title" className="text-lg font-semibold">{title}</h2>
        <button ref={closeButton} type="button" aria-label={t("Close")} onClick={close} className="grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600">
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      {mode !== "add" && !customer ? <p role="alert">{t("Customer not found.")}</p> : mode === "history" ? (
        <CustomerHistory customer={customer} onAction={onChangeMode} />
      ) : (
        <CustomerForm key={mode} mode={mode} customer={customer} items={items} commit={commit} onCancel={close} onSaved={(message) => { onSaved(message); close(); }} />
      )}
    </dialog>
  );
}
