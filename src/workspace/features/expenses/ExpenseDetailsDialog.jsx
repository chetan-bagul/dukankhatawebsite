// Show payments and any linked purchase lines for the selected expense.

import { useEffect, useRef, useId, useState } from "react";
import { Receipt, Package, X } from "lucide-react";
import { operation } from "../operations/operationsApi";
import { useLocale } from "../../i18n/locale";

// The parent owns all API calls, payment actions and correction validation.
export default function ExpenseDetailsDialog({
  businessId,
  detail,
  categories,
  busy,
  error,
  close,
  children,
}) {
  const { t, formatPaise } = useLocale();
  const dialog = useRef(null);
  const titleId = useId();
  const purchase = detail.sourceType === "PURCHASE";
  const [linked, setLinked] = useState(null);
  const [retry, setRetry] = useState(0);
  const purchaseId = detail.purchaseId;
  const lookupKey = `${businessId}:${purchaseId}:${detail.id}:${retry}`;
  const current = linked?.key === lookupKey ? linked : null;
  const record = current?.record;

  // Fetch only the linked purchase, using the existing business-scoped API.
  useEffect(() => {
    if (!purchase || purchaseId == null) return;
    const controller = new AbortController();
    operation(businessId, `purchases/${purchaseId}`, undefined, "get", controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        if (
          !data ||
          String(data.id) !== String(purchaseId) ||
          String(data.businessId) !== String(businessId)
        ) {
          throw new Error("Unexpected purchase response");
        }
        setLinked({ key: lookupKey, record: data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLinked({ key: lookupKey, failed: true });
      });
    return () => controller.abort();
  }, [businessId, purchase, purchaseId, lookupKey]);

  const Icon = purchase ? Package : Receipt;
  const money = (value) => (value == null ? t("Unknown") : formatPaise(Number(value)));
  const category = categories.find((item) => String(item.id) === String(detail.categoryId));

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  const fields = [
    ["Expense name", detail.name],
    ["Date", detail.expenseDate],
    ["Category", detail.categoryName || category?.name],
    ["Source", detail.sourceType],
    ["Status", detail.status],
    ["Payment status", detail.paymentStatus],
    ["Due date", detail.dueDate],
  ];

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
      className="m-auto max-h-[94dvh] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl bg-white p-4 text-slate-900 shadow-xl backdrop:bg-slate-950/40 sm:p-6"
    >
      <div className="space-y-4">
        <header className="flex items-center gap-3">
          <span className="rounded-xl bg-blue-50 p-3 text-brand-700">
            <Icon size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-xl font-semibold">
              {t("Details")} #{detail.id}
            </h2>
            <p className="break-words text-sm text-slate-500">{detail.name}</p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={close}
            aria-label={t("Close")}
            className="grid size-11 place-items-center rounded-lg hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </header>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <section className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">{t("Total Expenses")}</p>
          <p className="mt-1 break-words text-3xl font-semibold text-red-700">
            {money(detail.amountPaise)}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-red-200 pt-3">
            <div>
              <p className="text-sm text-slate-600">{t("Paid")}</p>
              <strong className="break-words text-green-700">{money(detail.paidPaise)}</strong>
            </div>
            <div>
              <p className="text-sm text-slate-600">{t("Outstanding")}</p>
              <strong className="break-words text-slate-900">
                {money(detail.outstandingPaise)}
              </strong>
            </div>
          </div>
        </section>
        <dl className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
          {fields
            .filter(([, value]) => value != null && value !== "")
            .map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-slate-500">{t(label)}</dt>
                <dd className="mt-1 break-words font-medium">{t(String(value))}</dd>
              </div>
            ))}
        </dl>
        {purchase && (
          <section className="space-y-4 rounded-xl border border-slate-200 p-3 sm:p-4">
            <h3 className="font-semibold">{t("Purchase information")}</h3>
            {purchaseId == null ? (
              <p role="alert" className="text-sm text-red-700">
                {t("Purchase reference unavailable")}
              </p>
            ) : current?.failed ? (
              <div role="alert" className="space-y-2 text-sm text-red-700">
                <p>{t("Unable to load purchase details")}</p>
                <button
                  type="button"
                  onClick={() => setRetry((n) => n + 1)}
                  className="min-h-11 rounded-lg border border-slate-300 px-4 text-slate-700"
                >
                  {t("Retry")}
                </button>
              </div>
            ) : !record ? (
              <p role="status" className="text-sm text-slate-500">
                {t("Loading…")}
              </p>
            ) : (
              <>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["Purchase reference", `#${record.id}`],
                    ["Purchase date", record.purchaseDate],
                    ["Supplier", record.supplierName],
                    ["Invoice number", record.invoiceNumber],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-sm text-slate-500">{t(label)}</dt>
                      <dd className="break-words font-medium">{value || t("Not provided")}</dd>
                    </div>
                  ))}
                </dl>
                <h3 className="border-t border-slate-200 pt-3 font-semibold">
                  {t("Purchased items")} ({record.items?.length ?? 0})
                </h3>
                {!record.items?.length && (
                  <p className="text-sm text-slate-500">{t("No records found")}</p>
                )}
                <div className="hidden md:block">
                  <table className="w-full table-fixed text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        {["Item", "Quantity", "Unit cost", "Amount"].map((label) => (
                          <th key={label} className="p-2">
                            {t(label)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {record.items?.map((item) => (
                        <tr key={item.id} className="border-b border-slate-100">
                          <td className="break-words p-2 font-medium">
                            {item.itemName}
                            <p className="text-xs text-slate-500">
                              {t(item.tracked ? "Tracked" : "Untracked")}
                            </p>
                          </td>
                          <td className="break-words p-2">
                            {item.enteredQuantity} {t(item.enteredUnit)}
                          </td>
                          <td className="break-words p-2">
                            {money(item.unitCost == null ? null : Number(item.unitCost) * 100)} /{" "}
                            {t(item.baseUnit)}
                          </td>
                          <td className="break-words p-2 font-medium text-red-700">
                            {money(item.lineTotalPaise)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="grid gap-2 md:hidden">
                  {record.items?.map((item) => (
                    <article
                      key={item.id}
                      className="min-w-0 space-y-2 rounded-lg border border-slate-200 p-3"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <h4 className="min-w-0 break-words font-medium">{item.itemName}</h4>
                        <strong className="text-red-700">{money(item.lineTotalPaise)}</strong>
                      </div>
                      <dl className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <dt className="text-slate-500">{t("Quantity")}</dt>
                          <dd>
                            {item.enteredQuantity} {t(item.enteredUnit)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">{t("Unit cost")}</dt>
                          <dd>
                            {money(item.unitCost == null ? null : Number(item.unitCost) * 100)} /{" "}
                            {t(item.baseUnit)}
                          </dd>
                        </div>
                      </dl>
                      <p
                        className={`text-xs ${item.tracked ? "text-green-700" : "text-slate-500"}`}
                      >
                        {t(item.tracked ? "Tracked" : "Untracked")}
                      </p>
                    </article>
                  ))}
                </div>
                <div className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 p-3 font-semibold">
                  <span>{t("Total purchase cost")}</span>
                  <span className="text-red-700">{money(record.totalPaise)}</span>
                </div>
              </>
            )}
          </section>
        )}
        <section className="rounded-xl bg-slate-50 p-4">
          <h3 className="font-medium">{t("Notes")}</h3>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
            {detail.notes?.trim() || record?.notes?.trim() || t("No description provided")}
          </p>
          {detail.notes?.trim() &&
            record?.notes?.trim() &&
            detail.notes.trim() !== record.notes.trim() && (
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">
                {t("Purchase notes")}: {record.notes}
              </p>
            )}
        </section>
        <h3 className="font-semibold">{t("Payment history")}</h3>
        <section className="min-w-0 space-y-3">{children}</section>
        <button
          type="button"
          disabled={busy}
          onClick={close}
          className="min-h-11 w-full rounded-lg border border-slate-300 px-4 py-2 font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          {t("Close")}
        </button>
      </div>
    </dialog>
  );
}
