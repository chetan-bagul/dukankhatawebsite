// Ask the owner to confirm a change to product availability.

import { useEffect, useId, useRef, useState } from "react";

import { Archive, ArchiveRestore, AlertCircle, LoaderCircle } from "lucide-react";

import { useLocale } from "../../i18n/locale";

export default function ProductStatusDialog({ product, saving = false, onConfirm, onCancel }) {
  const { t } = useLocale();

  const dialogRef = useRef(null);

  const submitLock = useRef(false);

  const titleId = useId();

  const descriptionId = useId();

  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const busy = saving || submitting;

  const isArchiving = Boolean(product?.active);

  const Icon = isArchiving ? Archive : ArchiveRestore;

  // Open the native modal dialog
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  // Confirm archive or restore operation
  async function handleConfirm() {
    if (!product || busy || submitLock.current) {
      return;
    }

    submitLock.current = true;

    setSubmitting(true);

    setError("");

    try {
      await onConfirm(product);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to update product status. Please try again.",
      );
    } finally {
      submitLock.current = false;

      setSubmitting(false);
    }
  }

  // Cancel using button or keyboard
  function handleCancel() {
    if (busy || submitLock.current) {
      return;
    }

    onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={busy}
      onCancel={(event) => {
        event.preventDefault();

        handleCancel();
      }}
      className="
                fixed inset-0 m-auto
                w-[calc(100%-2rem)] max-w-md
                max-h-[90dvh] overflow-y-auto
                rounded-2xl border border-slate-200
                bg-white p-0 text-slate-800
                shadow-xl
                backdrop:bg-slate-950/40
            "
    >
      <div className="p-6">
        {/* Action icon */}
        <div
          className={`
                        mb-4 flex size-12
                        items-center justify-center
                        rounded-xl
                        ${
                          isArchiving
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }
                    `}
        >
          <Icon size={25} aria-hidden="true" />
        </div>

        {/* Confirmation title */}
        <h2
          id={titleId}
          className="
                        text-lg font-semibold
                        text-slate-900
                    "
        >
          {t(isArchiving ? "Archive Product" : "Restore Product")}
        </h2>

        {/* Confirmation message */}
        <p
          id={descriptionId}
          className="
                        mt-2 text-sm leading-relaxed
                        text-slate-500
                    "
        >
          {t(
            isArchiving
              ? "Are you sure you want to archive this product?"
              : "Are you sure you want to restore this product?",
          )}
        </p>

        {/* Selected product details */}
        <div
          className="
                        mt-4 rounded-lg
                        border border-slate-200
                        bg-slate-50 p-4
                    "
        >
          <p className="break-words font-semibold text-slate-900">{product?.name}</p>

          <p className="mt-1 text-xs text-slate-500">
            {t("Current status")}: {t(product?.active ? "Active" : "Archived")}
          </p>
        </div>

        {/* Operation information */}
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          {t(
            isArchiving
              ? "The product will become inactive. Existing records will not be deleted."
              : "The product will become active and available for use again.",
          )}
        </p>

        {/* API error */}
        {error && (
          <div
            role="alert"
            className="
                            mt-4 flex items-start gap-2
                            rounded-lg border border-red-200
                            bg-red-50 p-3
                            text-sm text-red-700
                        "
          >
            <AlertCircle size={18} className="shrink-0" aria-hidden="true" />

            <span>{t(error)}</span>
          </div>
        )}

        {/* Confirmation buttons */}
        <div
          className="
                        mt-6 flex flex-wrap
                        justify-end gap-3
                    "
        >
          <button
            type="button"
            autoFocus
            onClick={handleCancel}
            disabled={busy}
            className="
                            rounded-lg
                            border border-slate-200
                            px-4 py-2.5
                            text-sm font-medium
                            text-slate-700
                            hover:bg-slate-50
                            disabled:opacity-50
                        "
          >
            {t("Cancel")}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className={`
                            inline-flex items-center
                            justify-center gap-2
                            rounded-lg px-4 py-2.5
                            text-sm font-medium text-white
                            transition
                            disabled:cursor-not-allowed
                            disabled:opacity-60
                            ${
                              isArchiving
                                ? "bg-amber-700 hover:bg-amber-800"
                                : "bg-brand-600 hover:bg-brand-700"
                            }
                        `}
          >
            {busy && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}

            {t(busy ? "Processing..." : isArchiving ? "Archive Product" : "Restore Product")}
          </button>
        </div>
      </div>
    </dialog>
  );
}
