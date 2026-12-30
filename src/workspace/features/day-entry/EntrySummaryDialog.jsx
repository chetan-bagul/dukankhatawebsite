// Share the receipt between preview and saved entries. Only a successful save starts the close
// timer.

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ClipboardList, Pencil, X, AlertTriangle } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";

// Keep long groups of Tailwind utilities outside the markup.
const receiptLayoutClasses = [
  "fixed inset-0 m-auto max-w-none max-h-[calc(100dvh_-_24px)] rounded-2xl border",
  "border-slate-200 bg-white p-0 text-slate-900 shadow-[0_14px_48px_#0f172a26]",
  "backdrop:bg-slate-950/40 motion-safe:open:animate-dialog-enter",
  "max-[390px]:w-[calc(100%_-_16px)] [&_:is(button,input,select)]:min-h-10",
  "w-[min(calc(100%_-_24px),46rem)] open:flex flex-col open:overflow-hidden",
  "[&_footer]:flex-none",
].join(" ");

function Metrics({ rows, money, t }) {
  return (
    <dl className="grid grid-cols-2 gap-2">
      {rows.map(([label, value], i) => (
        <div
          key={label}
          className={
            i === 0
              ? "min-w-0 p-3 border border-slate-200 rounded-[10px] max-[390px]:p-[9px] border-brand-200! bg-brand-50"
              : i === 1
                ? "min-w-0 p-3 border border-slate-200 rounded-[10px] max-[390px]:p-[9px]"
                : "col-span-full flex min-w-0 items-baseline justify-between gap-2.5 border-b border-slate-200 py-[7px] px-0.5 [&_dd]:min-w-0"
          }
        >
          <dt className="text-sm text-slate-600">{t(label)}</dt>
          <dd
            className={
              (i < 2 ? "mt-1 text-lg " : "text-sm text-right ") +
              "break-words font-semibold tabular-nums " +
              (value < 0 ? "text-red-700" : "text-slate-900")
            }
          >
            {money(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
function PreviewDetails({ preview, t, money, receipt }) {
  return (
    <section className="space-y-3">
      {receipt && <h3 className="text-base font-semibold">{t("Day entry preview")}</h3>}
      {!preview.sufficientStock && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
          {t("Insufficient stock")}. {t("Nothing has been deducted.")}{" "}
          {(preview.stock ?? [])
            .filter((s) => !s.sufficient)
            .map((s) => s.name)
            .join(", ")}
        </p>
      )}
      {(preview.sales ?? []).map(
        (s) =>
          ["ESTIMATED_COST", "UNKNOWN"].includes(s.costMethod) && (
            <p key={s.productId} className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              {s.productName} ·{" "}
              {s.costMethod === "UNKNOWN"
                ? t("Unknown")
                : t("Estimated cost") + " " + money(s.cogsPaise)}
            </p>
          ),
      )}
      <Metrics
        t={t}
        money={money}
        rows={[
          ["Estimated revenue", preview.estimatedProductionRevenuePaise],
          ["Quantity sales value", preview.quantitySalesRevenuePaise],
          ["Production cost", preview.productionCostPaise],
          ["Cost of goods sold", preview.cogsPaise],
        ]}
      />
      {!!preview.production?.length && (
        <div className="rounded-xl border border-slate-200 p-3">
          <h3 className="mb-2 text-sm font-semibold">{t("Batch-based production")}</h3>
          {preview.production.map((p) => (
            <div
              key={p.productId}
              className="flex justify-between items-start gap-3 py-2.5 border-t border-slate-100 text-sm [&>*]:min-w-0 [&>*]:wrap-anywhere max-[390px]:gap-2"
            >
              <span>
                {p.productName} · {p.estimatedServings} {t("Estimated servings")}
              </span>
              <strong>{money(p.totalCostPaise)}</strong>
            </div>
          ))}
        </div>
      )}
      {!!preview.stock?.length && (
        <div className="rounded-xl border border-slate-200 p-3">
          <h3 className="mb-2 text-sm font-semibold">{t("Stock")}</h3>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t("Stock")}>
            <table className="w-full text-left text-sm">
              <thead className="text-slate-600">
                <tr>
                  <th className="p-2">{t("Item")}</th>
                  <th className="p-2">{t("Available")}</th>
                  <th className="p-2">{t("Required quantity")}</th>
                </tr>
              </thead>
              <tbody>
                {preview.stock.map((s) => (
                  <tr
                    key={s.inventoryItemId}
                    className={"border-t border-slate-100 " + (!s.sufficient ? "text-red-700" : "")}
                  >
                    <td className="p-2">{s.name}</td>
                    <td className="p-2">
                      {s.availableQuantity} {s.baseUnit}
                    </td>
                    <td className="p-2">
                      {s.requiredQuantity} {s.baseUnit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="text-sm text-slate-600">
        {t("Production estimates are not confirmed sales. Unknown costs stay unknown.")}
      </p>
    </section>
  );
}

export default function EntrySummaryDialog({
  mode,
  detail,
  preview,
  onClose,
  onEdit,
  onCancelEntry,
  reason = "",
  onReasonChange,
  locked = false,
  error = "",
  notice = "",
  updated = false,
}) {
  const { t, formatPaise, formatDate } = useLocale();
  const dialog = useRef(null),
    closeRef = useRef(onClose);
  const receipt = mode === "receipt";
  const [autoClose, setAutoClose] = useState(receipt);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);
  useEffect(() => {
    if (!autoClose) return;
    // Allow time to read the receipt. Cleanup cancels this timer when the user keeps the dialog open.
    const timer = setTimeout(() => closeRef.current(), 8000);
    return () => clearTimeout(timer);
  }, [autoClose]);
  const money = (value) => (value == null ? t("Unknown") : formatPaise(Number(value)));
  const title = receipt
    ? t(updated ? "Entry updated" : "Day entry saved successfully.")
    : mode === "history"
      ? t("Details")
      : t("Day entry preview");
  const Icon = receipt
    ? CheckCircle2
    : preview && !preview.sufficientStock
      ? AlertTriangle
      : ClipboardList;
  const tone = receipt
    ? "bg-green-50 text-green-700"
    : preview && !preview.sufficientStock
      ? "bg-red-50 text-red-700"
      : "bg-brand-50 text-brand-700";
  function dismiss() {
    onClose();
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="dk-entry-dialog-title"
      className={receiptLayoutClasses}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
    >
      <header className="flex-none flex items-center gap-3 border-b border-slate-200 p-4">
        <span className={"grid size-11 shrink-0 place-items-center rounded-xl " + tone}>
          <Icon size={23} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="dk-entry-dialog-title" className="text-lg font-bold text-slate-900">
            {title}
          </h2>
          {detail && (
            <p className="mt-1 text-sm text-slate-600">
              {t("Entry no.")} {detail.id} · {formatDate(detail.businessDate)} · {t(detail.status)}
            </p>
          )}
          {autoClose && (
            <p className="mt-1 text-sm text-slate-600">{t("Closes automatically in 8 seconds.")}</p>
          )}
        </div>
        <button
          type="button"
          autoFocus
          aria-label={t("Close")}
          onClick={dismiss}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </header>
      <div
        className="overflow-y-auto min-h-0 [scrollbar-width:thin] overscroll-contain space-y-4 p-4"
        onPointerDown={() => {
          if (autoClose) setAutoClose(false);
        }}
        onWheel={() => {
          if (autoClose) setAutoClose(false);
        }}
      >
        {error && mode === "history" && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {t(error)}
          </p>
        )}
        {notice && mode === "history" && (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {notice}
          </p>
        )}
        {detail && (
          <>
            <Metrics
              t={t}
              money={money}
              rows={[
                ["Reported sales", detail.reportedSalesPaise],
                ["Total Collection", detail.collectionPaise],
                ["Cash Received", detail.cashPaise],
                ["UPI Received", detail.upiPaise],
                ["Credit Given (sales)", detail.creditGivenPaise],
                ["Credit Received", detail.creditReceivedPaise],
                ["Cash given", detail.cashAdvancePaise],
                ["Production cost", detail.productionCostPaise],
                ["COGS", detail.cogsPaise],
              ]}
            />
            {!!detail.production?.length && (
              <section className="rounded-xl border border-slate-200 p-3">
                <h3 className="mb-2 font-semibold">{t("Batch-based production")}</h3>
                {detail.production.map((p, i) => (
                  <div
                    key={p.id ?? i}
                    className="flex justify-between items-start gap-3 py-2.5 border-t border-slate-100 text-sm [&>*]:min-w-0 [&>*]:wrap-anywhere max-[390px]:gap-2"
                  >
                    <div>
                      <p className="font-medium">{p.productName}</p>
                      <p className="text-sm text-slate-500">
                        {p.batchCount} {p.batchUnit} · {p.estimatedServings}{" "}
                        {t("Estimated servings")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{money(p.totalCostPaise)}</p>
                      <p className="text-sm text-slate-500">{t("Production cost")}</p>
                    </div>
                  </div>
                ))}
              </section>
            )}
            {!!detail.sales?.length && (
              <section className="rounded-xl border border-slate-200 p-3">
                <h3 className="mb-2 font-semibold">{t("Quantity-based sales")}</h3>
                {detail.sales.map((s, i) => (
                  <div
                    key={s.id ?? i}
                    className="flex justify-between items-start gap-3 py-2.5 border-t border-slate-100 text-sm [&>*]:min-w-0 [&>*]:wrap-anywhere max-[390px]:gap-2"
                  >
                    <div>
                      <p className="font-medium">{s.productName}</p>
                      <p className="text-sm text-slate-500">
                        {t("Quantity")}: {s.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{money(s.revenuePaise)}</p>
                      <p className="text-sm text-slate-500">
                        {t("COGS")}: {money(s.cogsPaise)}
                      </p>
                    </div>
                  </div>
                ))}
              </section>
            )}
            {detail.notes && (
              <div className="rounded-lg bg-slate-50 p-3">
                <h3 className="text-sm font-semibold">{t("Notes")}</h3>
                <p className="text-sm whitespace-pre-wrap">{detail.notes}</p>
              </div>
            )}
            {detail.cancellationReason && (
              <div className="rounded-lg bg-amber-50 p-3 text-sm">
                <strong>{t("Correction reason")}</strong>
                <p>{detail.cancellationReason}</p>
              </div>
            )}
          </>
        )}
        {preview && <PreviewDetails preview={preview} receipt={receipt} money={money} t={t} />}
        {mode === "history" && detail?.status === "ACTIVE" && (
          <section className="space-y-2 rounded-xl border border-red-200 p-3">
            <label className="block text-sm font-medium">
              {t("Correction reason")}
              <input
                className={fieldClass + " mt-1"}
                maxLength={500}
                value={reason}
                disabled={locked}
                onChange={(e) => onReasonChange(e.target.value)}
              />
            </label>
            <button
              type="button"
              className={secondaryButton + " text-red-700"}
              disabled={locked || !reason.trim()}
              onClick={onCancelEntry}
            >
              {t("Cancel mistaken entry")}
            </button>
          </section>
        )}
      </div>
      <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-white p-3">
        {autoClose && (
          <button type="button" className={secondaryButton} onClick={() => setAutoClose(false)}>
            {t("Keep open")}
          </button>
        )}
        {mode === "history" && detail?.status === "ACTIVE" && (
          <button type="button" disabled={locked} onClick={onEdit} className={primaryButton}>
            <Pencil size={16} />
            {t("Edit entry")}
          </button>
        )}
        <button
          type="button"
          disabled={locked && mode === "history"}
          className={mode === "history" ? secondaryButton : primaryButton}
          onClick={dismiss}
        >
          {t("Close")}
        </button>
      </footer>
    </dialog>
  );
}
