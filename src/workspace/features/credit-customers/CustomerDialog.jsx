// Show the selected customer task as a dialog on desktop and a bottom sheet on phones.

import { useLocale } from "../../i18n/locale";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import CustomerForm from "./CustomerForm";
import CustomerHistory from "./CustomerHistory";

// Keep long groups of Tailwind utilities outside the markup.
const customerSheetClasses = [
  "max-md:mx-0 max-md:mt-auto max-md:mb-0 max-md:w-full max-md:max-w-none",
  "max-md:max-h-[95dvh] max-md:rounded-t-[20px] max-md:rounded-b-none max-md:p-4",
  "max-md:overscroll-contain max-md:data-[mode=history]:h-[95dvh]",
  "max-md:data-[mode=credit]:h-[95dvh] max-md:data-[mode=payment]:h-[95dvh]",
  "max-md:[&>header]:sticky max-md:[&>header]:-top-4 max-md:[&>header]:bg-white",
  "max-md:[&>header]:z-2 max-md:[&>header]:py-2 max-md:[&>header_button]:min-w-11",
  "max-md:[&>header_button]:min-h-11",
  "max-md:data-[mode=credit]:[&_button[type=submit]]:bg-[#e8c468]",
  "max-md:data-[mode=credit]:[&_button[type=submit]]:text-[#172f78]",
  "max-md:data-[mode=payment]:[&_button[type=submit]]:bg-green-700",
  "max-md:data-[mode=payment]:[&_button[type=submit]]:text-white m-auto max-h-[90dvh]",
  "w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-slate-200",
  "bg-white p-5 text-slate-800 shadow-xl backdrop:bg-slate-950/50 sm:p-6",
].join(" ");

const titles = {
  add: "Add Customer",
  edit: "Edit Customer",
  credit: "Add Credit",
  payment: "Receive Payment",
};

export default function CustomerDialog({
  initialDate,
  mode,
  customer,
  items,
  save,
  businessId,
  onChangeMode,
  onClose,
  onSaved,
}) {
  const { t } = useLocale();
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const title = mode === "history" ? (customer?.name ?? t("Customer")) : t(titles[mode]);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  useEffect(() => {
    closeButton.current.focus();
  }, [mode]);

  function close() {
    dialog.current?.close();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="credit-dialog-title"
      data-mode={mode}
      className={customerSheetClasses}
      onClose={onClose}
    >
      <header className="mb-5 flex items-center justify-between gap-3">
        <h2 id="credit-dialog-title" className="text-lg font-semibold">
          {title}
        </h2>
        <button
          ref={closeButton}
          type="button"
          aria-label={t("Close")}
          onClick={close}
          className="grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      {mode !== "add" && !customer ? (
        <p role="alert">{t("Customer not found.")}</p>
      ) : mode === "history" ? (
        <CustomerHistory customer={customer} onAction={onChangeMode} />
      ) : (
        <CustomerForm
          initialDate={initialDate}
          key={mode}
          mode={mode}
          customer={customer}
          items={items}
          save={save}
          businessId={businessId}
          onCancel={close}
          onSaved={(message, result) => {
            onSaved(message, result);
            close();
          }}
        />
      )}
    </dialog>
  );
}
