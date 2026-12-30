// Share inventory controls across stock management screens.

import { useEffect, useRef, useId } from "react";
import { X } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { inventoryField } from "./InventoryUI";

export function Select({ label, options, value, change, ...props }) {
  const { t } = useLocale();
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
      {t(label)}
      <select
        aria-label={t(label)}
        className={inventoryField}
        value={value}
        onChange={(e) => change(e.target.value)}
        {...props}
      >
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Input({ label, value, change, ...props }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
      {label}
      <input
        aria-label={label}
        className={inventoryField}
        value={value}
        onChange={(e) => change(e.target.value)}
        {...props}
      />
    </label>
  );
}

export function Modal({ title, close, busy, children, inventory = false, subtitle }) {
  const { t } = useLocale();
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      className={
        inventory
          ? "m-0 mt-auto max-h-[94dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl border border-slate-200 bg-white text-slate-900 shadow-lg backdrop:bg-slate-950/45 sm:m-auto sm:max-h-[90dvh] sm:w-[min(94vw,34rem)] sm:rounded-2xl"
          : "m-0 mt-auto max-h-[94dvh] w-full max-w-none overflow-y-auto rounded-t-2xl sm:m-auto sm:max-h-[90dvh] sm:w-[min(94vw,34rem)] sm:rounded-2xl bg-white p-5 text-slate-900 shadow-xl backdrop:bg-slate-950/45"
      }
    >
      <div
        className={
          inventory
            ? "sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-4 py-4 sm:px-5"
            : "mb-4 flex items-center justify-between gap-3"
        }
      >
        <div className="min-w-0">
          <h2
            id={titleId}
            className={inventory ? "break-words text-lg font-bold" : "text-lg font-semibold"}
          >
            {title}
          </h2>
          {subtitle && <p className="mt-1 break-words text-sm text-slate-500">{subtitle}</p>}
        </div>
        <button
          type="button"
          className={
            inventory
              ? "grid size-11 shrink-0 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-brand-600 disabled:opacity-50"
              : "rounded-lg p-2 hover:bg-slate-100"
          }
          disabled={busy}
          onClick={close}
          aria-label={t("Close")}
        >
          <X size={18} />
        </button>
      </div>
      {inventory ? <div className="min-w-0 p-4 sm:p-5">{children}</div> : children}
    </dialog>
  );
}
