// Coordinate product quantities, collections, previews and corrections for the selected shop.

import SavedEntries from "../features/day-entry/SavedEntries";
import DayReconciliation from "../features/day-entry/DayReconciliation";
import { Modal } from "../features/inventory/Controls";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import CustomerDialog from "../features/credit-customers/CustomerDialog";
import InlineCredit from "../features/credit-customers/InlineCredit";
import { Pencil, Save, RotateCcw, ChevronDown, ClipboardPen, Package, Layers } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useBusiness } from "../context/businessContext";
import { useSession } from "../context/sessionContext";
import { useWorkspace } from "../context/workspaceContext";
import { useLocale } from "../i18n/locale";
import { operation } from "../features/operations/operationsApi";
import PendingReview from "../components/PendingReview";
import { reservePending, shouldClearRejected, requireSavedRecord } from "../lib/transactionSafety";
import { blankEntry, entryPayload, pendingKey } from "../features/day-entry/unifiedDay";
import { quickSummary, stepQuantity, quickSavePayload } from "../features/day-entry/quickDay";
import { today } from "../lib/reportDates";
import { downloadCsv, spreadsheetCsv } from "../lib/csv";
import LegacyDayEntry from "./LegacyDayEntry";
import DayDatePicker from "../features/day-entry/DayDatePicker";
import EntrySummaryDialog from "../features/day-entry/EntrySummaryDialog";
import { fieldClass, primaryButton, secondaryButton } from "../components/formStyles";

// Keep long groups of Tailwind utilities outside the markup.
const stepperLayoutClasses = [
  "overflow-hidden min-w-0 [&_button]:grid [&_button]:place-items-center [&_button]:w-11",
  "[&_button]:bg-brand-50 [&_button]:text-brand-700 [&_input]:tabular-nums",
  "focus-within:ring-2 focus-within:ring-brand-100 [&_:focus-visible]:-outline-offset-3!",
  "@max-[341px]/entry:w-full @max-[341px]/entry:max-w-48 flex items-center rounded-lg",
  "border border-slate-200 bg-white focus-within:border-brand-600",
].join(" ");

const entryLayoutClasses = [
  "@container/entry wrap-anywhere bg-slate-50 text-slate-900 max-[481px]:p-3",
  "[&_:is(button,summary,input:not([type=checkbox]),select,header_a)]:min-h-11",
  "[&_.text-xs]:text-sm [&_h2]:text-[1.05rem] [&_:focus-visible]:outline-2",
  "[&_:focus-visible]:outline-brand-600 [&_summary]:flex [&_summary]:items-center",
  "[&_summary]:cursor-pointer [&_summary:not(:has(svg))]:justify-between",
  "[&_summary:not(:has(svg))]:gap-2.5 [&_summary]:list-none",
  "[&_summary::-webkit-details-marker]:hidden [&_summary:not(:has(svg))]:after:size-2",
  "[&_summary:not(:has(svg))]:after:shrink-0 [&_summary:not(:has(svg))]:after:border-r-2",
  "[&_summary:not(:has(svg))]:after:border-b-2",
  "[&_summary:not(:has(svg))]:after:border-slate-500",
  "[&_summary:not(:has(svg))]:after:rotate-45 [&_summary:not(:has(svg))]:after:mr-1",
  "[&_details[open]>summary:not(:has(svg))]:after:rotate-[225deg] mx-auto min-h-full",
  "w-full max-w-[100rem] space-y-4 p-4 lg:p-6",
].join(" ");

const actionsMenuClasses = [
  "relative [&>div]:absolute [&>div]:top-[calc(100%_+_6px)] [&>div]:right-0 [&>div]:z-5",
  "[&>div]:bg-white [&>div]:p-2 [&>div]:border [&>div]:border-slate-200 [&>div]:rounded-xl",
  "[&>div]:w-[min(230px,80vw)] [&>div]:shadow-md [&_a]:w-full",
  "open:[&_summary_svg]:rotate-180 @max-[341px]/entry:[&>div]:static",
  "@max-[341px]/entry:open:w-full",
].join(" ");

const panel =
  "shadow-none @max-[531px]/entry:p-3 min-w-0 rounded-xl border border-slate-200 bg-white p-4";
const field = fieldClass + " mt-1 min-h-11";
const button = primaryButton + " min-h-11";
const secondary = secondaryButton + " min-h-11";
const readPending = (key) => {
  try {
    const value = JSON.parse(sessionStorage.getItem(key) || "null");
    return value === null || typeof value?.requestId === "string" ? value : { invalid: true };
  } catch {
    return { invalid: true };
  }
};
function Field({ label, children }) {
  return (
    <label className="block min-w-0 text-sm font-medium text-slate-700">
      {label}
      {children}
    </label>
  );
}
// Keep customer forms outside the Day Entry form. Each transaction has its own save request.
function CreditAction({ mode, date, businessId, close, onSaved }) {
  const { customers, items } = useWorkspace();
  const { t, formatDate } = useLocale();
  const [id, setId] = useState("");
  const [adding, setAdding] = useState(false);
  const active = customers.records.filter((customer) => customer.active);
  const customer = active.find((customer) => String(customer.id) === id);

  if (adding || customer) {
    return (
      <CustomerDialog
        key={adding ? "add" : mode}
        mode={adding ? "add" : mode}
        initialDate={date}
        businessId={businessId}
        customer={adding ? null : customer}
        items={items.records}
        save={customers.save}
        onClose={close}
        onSaved={onSaved}
      />
    );
  }

  return (
    <Modal title={t(mode === "credit" ? "Add Credit" : "Receive Payment")} close={close}>
      <p className="mb-3 text-sm text-slate-600">{formatDate(date)}</p>
      <Field label={t("Customer")}>
        <select className={field} value={id} onChange={(event) => setId(event.target.value)}>
          <option value="">{t("Customer")}</option>
          {active.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} · {c.phone}
            </option>
          ))}
        </select>
      </Field>
      <p className="my-3 text-sm text-slate-600">
        {t("Customer entries save immediately. Repeat for each customer.")}
      </p>
      <button type="button" className={secondary} onClick={() => setAdding(true)}>
        {t("Add Customer")}
      </button>
    </Modal>
  );
}

export default function DayEntry() {
  const [params] = useSearchParams();
  const { businessId } = useBusiness();
  const { profile } = useSession();
  if (params.has("edit"))
    return (
      <>
        <div className="bg-amber-50 px-5 py-3 text-sm">
          <LegacyNotice />
        </div>
        <LegacyDayEntry />
      </>
    );
  const directEdit = params.get("mode") === "edit";
  return (
    <Unified
      directEdit={directEdit}
      showSaved={params.get("saved") === "1"}
      key={`${businessId}:${profile.id}:${params.toString()}`}
      businessId={businessId}
      owner={profile.id}
      entryParam={params.get("entry")}
    />
  );
}
function LegacyNotice() {
  const { t } = useLocale();
  return <>{t("Legacy browser record — no stock movement is posted by editing it.")}</>;
}
function Unified({ businessId, owner, entryParam, directEdit, showSaved }) {
  const { t, formatDate, formatPaise, translateError } = useLocale();
  const { dayEntries: legacy } = useWorkspace();
  const key = pendingKey(owner, businessId);
  const [form, setForm] = useState(() => blankEntry(today()));
  const [savedView, setSavedView] = useState(!!entryParam || showSaved);
  const [creditAction, setCreditAction] = useState(null);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editReason, setEditReason] = useState("");
  const heading = useRef(null);
  const correctionReasonRef = useRef(null);
  function top() {
    requestAnimationFrame(() => heading.current?.focus());
  }
  // Load the saved record before prefilling the form so corrections refer to the original entry.
  function beginEdit(id) {
    run(async () => {
      const original = await operation(businessId, `day-entries/${id}`);
      startEditing(original);
    });
  }
  function startEditing(original) {
    if (original.status !== "ACTIVE") throw new Error("Entry is no longer active.");
    const quantities = {};
    for (const line of original.production)
      quantities[line.productId] = {
        quantity: String(Number(line.batchCount)),
        actualServings: line.actualServings ?? "",
        actualSoldServings: line.actualSoldServings ?? "",
      };
    for (const line of original.sales)
      quantities[line.productId] = { quantity: String(Number(line.quantity)) };
    const initial = {
      ...blankEntry(original.businessDate),
      quantities,
      notes: original.notes ?? "",
      cash: (original.cashPaise / 100).toFixed(2),
      upi: (original.upiPaise / 100).toFixed(2),
    };
    setEditing({ original, initial, draft: form });
    setForm(initial);
    setEditReason("");
    setDetail(null);
    setSavedView(false);
    refresh();
    top();
  }
  function exitEdit() {
    setForm(editing.draft);
    setEditing(null);
    setError("");
    setSavedView(true);
    refresh();
    top();
  }
  const [pending, setPending] = useState(() => readPending(key));
  const [catalog, setCatalog] = useState(null);
  const [day, setDay] = useState(null);
  const [summary, setSummary] = useState(null);
  const [historyDate, setHistoryDate] = useState("");
  // A new filter must not export or display the previous date's entries.
  const [historyResult, setHistory] = useState(null);

  const [page, setPage] = useState(0);

  const [revision, setRevision] = useState(0);
  const [preview, setPreview] = useState(null);
  const [detail, setDetail] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [legacyConfirmed, setLegacyConfirmed] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const flight = useRef(false);
  const activeRef = useRef(true);
  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);
  const text = (e) => translateError(e.response?.data?.message || e.message || "Request failed");
  const money = (value) => (value == null ? t("Unknown") : formatPaise(Number(value)));
  useEffect(() => {
    const abort = new AbortController();
    operation(businessId, "day-entries/catalog", undefined, "get", abort.signal)
      .then((data) => {
        if (!abort.signal.aborted) setCatalog({ ...data, loadRevision: revision });
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.response?.data?.message || e.message);
      });
    return () => abort.abort();
  }, [businessId, revision]);
  useEffect(() => {
    const abort = new AbortController(),
      date = encodeURIComponent(form.date);
    Promise.all([
      operation(businessId, `day-entries/day?date=${date}`, undefined, "get", abort.signal),
      operation(
        businessId,
        `day-entries/summary?from=${date}&to=${date}`,
        undefined,
        "get",
        abort.signal,
      ),
    ])
      .then(([data, total]) => {
        if (!abort.signal.aborted) {
          setDay({ ...data, date: form.date, loadRevision: revision });
          setSummary({ ...total, date: form.date, loadRevision: revision });
        }
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.response?.data?.message || e.message);
      });
    return () => abort.abort();
  }, [businessId, form.date, revision]);
  const historyKey = JSON.stringify([businessId, historyDate, page, revision]);
  const history =
    historyResult?.key === historyKey ? historyResult.data : { content: [], totalElements: 0 };
  const historyQuery = historyDate ? `&from=${historyDate}&to=${historyDate}` : "";
  useEffect(() => {
    const abort = new AbortController();
    operation(
      businessId,
      `day-entries?page=${page}&size=20${historyQuery}`,
      undefined,
      "get",
      abort.signal,
    )
      .then((data) => {
        if (!abort.signal.aborted) setHistory({ key: historyKey, data });
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.response?.data?.message || e.message);
      });
    return () => abort.abort();
  }, [businessId, page, historyQuery, historyKey]);
  const handleLinkedEntry = useEffectEvent((data) => {
    if (directEdit && savedView && !pending && !busy && !editing && data.status === "ACTIVE") {
      startEditing(data);
    } else if (savedView && !editing && !busy) {
      setDetail(data);
    }
  });
  useEffect(() => {
    if (!/^\d+$/.test(entryParam || "")) return;
    const abort = new AbortController();
    operation(businessId, `day-entries/${entryParam}`, undefined, "get", abort.signal)
      .then((data) => {
        if (!abort.signal.aborted) handleLinkedEntry(data);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.response?.data?.message || e.message);
      });
    return () => abort.abort();
  }, [businessId, entryParam]);
  const todayData = day?.date === form.date && day.loadRevision === revision ? day : null;
  const todaySummary =
    summary?.date === form.date && summary.loadRevision === revision ? summary : null;
  const products = catalog?.products || [];
  const legacyForDate = legacy.records.some((r) => r.date === form.date);
  const creditLedger = editing
    ? { ...editing.original, token: todayData?.creditLedger?.token }
    : todayData?.creditLedger;
  const unavailable =
    editing &&
    catalog?.loadRevision === revision &&
    Object.keys(editing.initial.quantities).some(
      (id) => !products.some((p) => String(p.id) === id),
    );
  const ready = catalog?.loadRevision === revision && !!creditLedger?.token;
  const totals = quickSummary(form, products, creditLedger);
  const batchProducts = products.filter((p) => p.trackingType === "BATCH_BASED");
  const quantityProducts = products.filter((p) => p.trackingType === "QUANTITY_BASED");
  const blocked =
    !ready ||
    busy ||
    !!pending ||
    unavailable ||
    (!editing && ((todayData?.revision > 0 && !confirmed) || (legacyForDate && !legacyConfirmed)));
  function edit(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setPreview(null);
    setNotice("");
    setError("");
    if (key === "date") {
      setConfirmed(false);
      setLegacyConfirmed(false);
    }
  }
  function quantity(id, k, v) {
    setForm((f) => {
      const item = { ...f.quantities[id], [k]: v };
      if (k === "quantity" && !Number(v)) {
        delete item.actualServings;
        delete item.actualSoldServings;
      }
      return { ...f, quantities: { ...f.quantities, [id]: item } };
    });
    setPreview(null);
    setNotice("");
    setError("");
  }
  function reset() {
    setForm((f) => (editing ? editing.initial : blankEntry(f.date)));
    setPreview(null);
    setConfirmed(false);
    setLegacyConfirmed(false);
    setError("");
    setNotice("");
  }
  // Keep request errors and busy state in one place for the actions below.
  async function run(fn) {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      if (activeRef.current) {
        if (e.response?.status === 409) refresh();
        setError(text(e));
        top();
      }
    } finally {
      flight.current = false;
      if (activeRef.current) setBusy(false);
    }
  }
  function refresh() {
    setRevision((x) => x + 1);
    setPreview(null);
    setConfirmed(false);
    setLegacyConfirmed(false);
  }
  // One primary action: validate on the server, then save only the same valid payload.
  // A manual review remains available, but Save always requests a fresh preview.
  function submit(e, reviewOnly = false) {
    e.preventDefault();
    if (!ready || busy || pending || unavailable || (!reviewOnly && blocked)) return;
    // Keep correction reasons mandatory, but let the action guide the user to the field.
    if (editing && !editReason.trim()) {
      const input = correctionReasonRef.current;
      input?.setCustomValidity(t("Enter a correction reason before previewing or saving."));
      input?.reportValidity();
      input?.focus();
      return;
    }
    // A secondary button must not bypass native number/date constraints.
    if (!e.currentTarget.closest("form")?.reportValidity()) return;
    run(async () => {
      const req = entryPayload(
        form,
        products,
        crypto.randomUUID(),
        todayData.revision,
        creditLedger,
      );
      const correction = (entry) => ({
        originalId: editing.original.id,
        reason: editReason.trim(),
        entry,
      });
      const result = editing
        ? await operation(
            businessId,
            `day-entries/${editing.original.id}/edit/preview`,
            correction(req),
          )
        : await operation(businessId, "day-entries/preview", req);
      if (!activeRef.current) return;
      if (reviewOnly || !result.sufficientStock) setPreview({ request: req, data: result });
      // A different save may have changed this date while the owner was entering quantities.
      if (result.revision !== req.expectedDailyRevision) {
        refresh();
        throw new Error("Day has changed. Preview again; enter only additional quantities.");
      }
      if (!result.sufficientStock || reviewOnly) return;
      let payload;
      try {
        payload = quickSavePayload(req, result);
      } catch (e) {
        refresh();
        throw e;
      }
      if (editing) payload = correction(payload);
      persist(payload);
      await post(payload, result);
    });
  }
  // Store the pending request before posting. If the connection drops, retry with the same request ID.
  function persist(value) {
    // A failed write disables submit in the current tab; memory retry is still possible.
    // If storage is unavailable, fail closed instead of risking a duplicate after refresh.
    reservePending(sessionStorage, key, value);
    setPending(value);
  }
  function clearPending() {
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* committed request may still be safely replayed */
    }
    setPending(null);
  }
  async function post(payload, previewData = null, replaying = false) {
    try {
      const saved = await operation(
        businessId,
        payload.originalId ? `day-entries/${payload.originalId}/edit` : "day-entries",
        payload,
      );
      requireSavedRecord(saved);
      clearPending();
      if (!activeRef.current) return;
      setDetail(null);
      setReceipt({ detail: saved, preview: previewData, updated: !!payload.originalId });
      setReason("");
      setNotice(t(payload.originalId ? "Entry updated" : "Day entry saved successfully."));
      setForm(editing?.draft ?? blankEntry(saved.businessDate));
      setEditing(null);
      setSavedView(!!payload.originalId);
      setPage(0);
      setHistoryDate("");
      refresh();
    } catch (e) {
      const status = e.response?.status;
      if (shouldClearRejected(status, replaying)) {
        clearPending();
        refresh();
      }
      throw e;
    }
  }
  function retry() {
    if (pending?.requestId && !pending.invalid) run(() => post(pending, null, true));
  }
  function open(id) {
    run(async () => {
      setDetail(await operation(businessId, `day-entries/${id}`));
      setReason("");
    });
  }
  function cancel() {
    run(async () => {
      if (
        !reason.trim() ||
        !window.confirm(
          t(
            "Cancel only a mistaken entry. This restores recorded stock, not goods actually consumed or sold.",
          ),
        )
      )
        return;
      setDetail(
        await operation(businessId, `day-entries/${detail.id}/cancel`, { reason: reason.trim() }),
      );
      setReason("");
      setNotice(t("Saved successfully."));
      refresh();
    });
  }
  const exportHistory = () =>
    downloadCsv(
      "day-entries-page.csv",
      spreadsheetCsv([
        [
          "ID",
          "Date",
          "Revision",
          "Status",
          "Reported sales INR",
          "Collections INR",
          "Production cost INR",
          "Known COGS INR",
        ],
        ...history.content.map((r) => [
          r.id,
          r.businessDate,
          r.revision,
          r.status,
          r.reportedSalesPaise / 100,
          r.collectionPaise / 100,
          r.productionCostPaise == null ? "" : r.productionCostPaise / 100,
          r.knownCogsPaise / 100,
        ]),
      ]),
    );
  // Render both sales types here so quantity controls behave consistently for cups and batches.
  function entryRow(p, isBatch) {
    const item = form.quantities[p.id] || {},
      hasRecipe = !isBatch || p.recipeVersion != null;
    const value = item.quantity ?? "",
      line = totals.lines[p.id];
    return (
      <div
        key={p.id}
        className="grid min-w-0 grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-x-3 gap-y-1 border-b border-slate-100 py-3 last:border-0 @min-[32rem]/items:grid-cols-[minmax(0,1fr)_9rem_minmax(6rem,auto)]"
      >
        <div className="min-w-0 break-words">
          <p className="font-medium text-slate-900">{p.name}</p>
          {creditLedger?.products?.find((x) => x.productId === p.id) && (
            <p className="text-xs font-medium text-brand-700">
              {t("Credit quantity")}:{" "}
              {creditLedger.products.find((x) => x.productId === p.id).quantity}
            </p>
          )}
          <p className="text-sm text-slate-600">
            {money(line.price)} / {p.sellingUnit}
          </p>
          {isBatch ? (
            !hasRecipe ? (
              <Link className="text-xs font-medium text-amber-700 underline" to="/recipes">
                {t("Configure a recipe first.")}
              </Link>
            ) : (
              <p className="text-xs text-slate-500">
                {p.batchUnit} · {line.servings == null ? "—" : line.servings}{" "}
                {t(
                  String(item.actualServings ?? "").trim() !== ""
                    ? "Actual servings"
                    : "Estimated servings",
                )}
              </p>
            )
          ) : (
            <p className="text-xs text-slate-500">
              {p.inventoryPolicy === "NO_TRACKING"
                ? t("Made to order")
                : p.inventoryPolicy === "RECIPE_BASED"
                  ? t("Made to order with ingredients")
                  : t("Available") + ": " + (p.availableQuantity ?? 0)}
            </p>
          )}
        </div>

        <div className={stepperLayoutClasses}>
          <button
            type="button"
            disabled={!hasRecipe || !(Number(value) > 0)}
            className="shrink-0 rounded-l-lg text-lg font-semibold hover:bg-brand-100 disabled:opacity-40"
            aria-label={p.name + " " + t("Decrease quantity")}
            onClick={() => quantity(p.id, "quantity", stepQuantity(value, -1, isBatch))}
          >
            −
          </button>
          <input
            aria-label={p.name + " " + t("Quantity")}
            type="number"
            min="0"
            max="1000000"
            step={isBatch ? ".001" : "1"}
            inputMode={isBatch ? "decimal" : "numeric"}
            disabled={!hasRecipe}
            value={value}
            placeholder="0"
            className="min-w-0 flex-1 bg-white px-0.5 text-center text-sm tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            onChange={(e) => quantity(p.id, "quantity", e.target.value)}
          />
          <button
            type="button"
            disabled={!hasRecipe || Number(value) >= 1000000}
            className="shrink-0 rounded-r-lg text-lg font-semibold hover:bg-brand-100 disabled:opacity-40"
            aria-label={p.name + " " + t("Increase quantity")}
            onClick={() => quantity(p.id, "quantity", stepQuantity(value, 1, isBatch))}
          >
            +
          </button>
        </div>
        <p className="col-span-2 @min-[32rem]/items:col-span-1 break-words text-right text-sm font-semibold tabular-nums text-brand-700">
          <span className="@min-[32rem]/items:hidden mr-2 text-xs font-normal text-slate-500">
            {t("Amount")}
          </span>
          {money(line.amount)}
        </p>
      </div>
    );
  }
  function entryGroup(items, isBatch) {
    const total = items.reduce(
      (sum, p) =>
        sum === null || totals.lines[p.id].amount === null ? null : sum + totals.lines[p.id].amount,
      0,
    );
    return (
      <section className="@container/items min-w-0">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex min-w-0 items-center gap-2 font-semibold">
            {isBatch ? (
              <Layers size={18} aria-hidden="true" className="shrink-0 text-brand-600" />
            ) : (
              <Package size={18} aria-hidden="true" className="shrink-0 text-brand-600" />
            )}
            {t(isBatch ? "Batch-based production" : "Quantity-based sales")}
          </h2>
          <span className="text-sm font-semibold text-brand-700">{money(total)}</span>
        </div>
        {items.length > 0 ? (
          <>{items.map((p) => entryRow(p, isBatch))}</>
        ) : (
          <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
            {t(isBatch ? "No batch-based products." : "No quantity-based products.")}
          </p>
        )}
      </section>
    );
  }
  return (
    <main className={entryLayoutClasses}>
      <header className="@max-[341px]/entry:[&_h1]:text-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700 @max-[341px]/entry:size-9"
            aria-hidden="true"
          >
            <ClipboardPen size={22} />
          </span>
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight outline-none"
          >
            {t(editing ? "Edit entry" : "Add Day Entry")}
          </h1>
        </div>
        <details className={actionsMenuClasses}>
          <summary className={secondary + " cursor-pointer gap-1 list-none"}>
            {t("Actions")}
            <ChevronDown size={16} />
          </summary>
          <div className="flex flex-wrap gap-2">
            <Link className={secondary} to="/items">
              {t("Manage Items")}
            </Link>
            <Link className={secondary} to="/inventory?view=production">
              {t("Production history")}
            </Link>
          </div>
        </details>
      </header>
      {editing ? (
        <section className={panel + " space-y-3"}>
          <div className="flex flex-wrap justify-between items-center gap-2">
            <strong>
              {t("Entry no.")} {editing.original.id} · {formatDate(editing.original.businessDate)}
            </strong>
            <button
              type="button"
              className={secondary}
              disabled={busy || !!pending}
              onClick={reset}
            >
              <RotateCcw size={16} aria-hidden="true" />
              {t("Reset")}
            </button>
          </div>
          <p className="text-sm">
            {t(
              "Saving replaces this entry using current prices and recipes. The original stays in history. Customer credit stays unchanged.",
            )}
          </p>

          {unavailable && (
            <p role="alert" className="text-red-700">
              {t("A saved item is unavailable. This entry cannot be edited.")}
            </p>
          )}
        </section>
      ) : (
        <nav className="flex gap-4 border-b border-slate-200 text-sm font-semibold">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              className="min-h-11 border-b-2 border-transparent px-2 text-slate-600 hover:text-brand-700 aria-pressed:border-brand-600 aria-pressed:text-brand-700"
              aria-pressed={savedView === value}
              disabled={busy}
              onClick={() => {
                setSavedView(value);
                if (!value) setDetail(null);
              }}
            >
              {t(value ? "Saved entries" : "New entry")}
            </button>
          ))}
        </nav>
      )}
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {t(error)}{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              setError("");
              refresh();
            }}
          >
            {t("Try again")}
          </button>
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
          {notice}
        </p>
      )}
      {pending && (
        <section className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <p className="font-semibold">{t("A previous save has an unknown result.")}</p>
          <p className="text-sm">
            {t("Retry the exact same request safely before entering more quantities.")} ·{" "}
            {pending.entry?.businessDate ?? pending.businessDate}
          </p>
          <button disabled={busy || pending.invalid} className={button + " mt-2"} onClick={retry}>
            {t("Retry pending save")}
          </button>
          <PendingReview disabled={busy} onConfirmed={() => { clearPending(); refresh(); }} />
        </section>
      )}
      <div hidden={savedView} className="space-y-4">
        <div
          className={
            editing ? "" : "grid gap-3 @min-[48rem]:grid-cols-[minmax(0,1.55fr)_minmax(21rem,1fr)]"
          }
        >
          <section className={panel + " flex flex-wrap items-center justify-between gap-3"}>
            <div className="flex items-center gap-3 flex-[1_1_240px] max-w-[21rem] @max-[531px]/entry:max-w-none [&>*]:flex-1">
              <DayDatePicker
                label={t("Entry Date")}
                form="day-form"
                disabled={busy || !!pending || !catalog}
                required
                readOnly={!!editing}
                value={form.date}
                onChange={(value) => edit("date", value)}
              />
            </div>
            {!editing && todayData?.revision > 0 && (
              <button
                type="button"
                className={secondary + " gap-2"}
                disabled={busy || !!pending || !catalog}
                onClick={() => {
                  setHistoryDate(form.date);
                  setPage(0);
                  setDetail(null);
                  setSavedView(true);
                  top();
                }}
              >
                <Pencil size={15} />
                {t("Saved entries")} · {form.date}
              </button>
            )}
          </section>
          {!editing && (
            <InlineCredit
              key={form.date}
              date={form.date}
              businessId={businessId}
              disabled={busy || !!pending}
              onSaved={refresh}
            />
          )}
        </div>
        <form
          id="day-form"
          onSubmit={(e) => submit(e)}
          onInvalidCapture={(e) => {
            const details = e.target.closest("details");
            if (details) details.open = true;
          }}
          className="space-y-4"
          aria-busy={busy}
        >
          <fieldset disabled={busy || !!pending || !catalog} className="min-w-0 space-y-4">
            <div className="grid min-w-0 items-start gap-4 @min-[58rem]:grid-cols-[minmax(0,1.55fr)_minmax(21rem,1fr)]">
              <div className="min-w-0 space-y-4">
                <section className={panel + " space-y-4"}>
                  {!editing && todayData?.revision > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                      <label className="flex gap-2">
                        <input
                          type="checkbox"
                          checked={confirmed}
                          onChange={(e) => setConfirmed(e.target.checked)}
                        />
                        <span>
                          {t(
                            "This date already has entries. These are additional quantities only.",
                          )}
                        </span>
                      </label>
                    </div>
                  )}
                  {!editing && legacyForDate && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                      <label className="flex gap-2">
                        <input
                          type="checkbox"
                          checked={legacyConfirmed}
                          onChange={(e) => setLegacyConfirmed(e.target.checked)}
                        />
                        <span>
                          {t(
                            "I checked the legacy entry. These quantities have not already been recorded or deducted.",
                          )}
                        </span>
                      </label>
                    </div>
                  )}
                  {catalog ? (
                    entryGroup(batchProducts, true)
                  ) : (
                    <p role="status" className="text-sm text-slate-500">
                      {t("Loading records…")}
                    </p>
                  )}
                  {batchProducts.some((p) => Number(form.quantities[p.id]?.quantity) > 0) && (
                    <details className="rounded-lg border border-slate-200 p-3">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium">
                        {t("Optional production details")}
                        <ChevronDown size={16} />
                      </summary>
                      <p className="mt-1 text-xs text-slate-500">
                        {t(
                          "Leave blank to use the recipe estimate. Enter actual yield and sold servings only if measured.",
                        )}
                      </p>
                      <div className="mt-3 space-y-3">
                        {batchProducts
                          .filter((p) => Number(form.quantities[p.id]?.quantity) > 0)
                          .map((p) => {
                            const item = form.quantities[p.id] || {};
                            return (
                              <div
                                className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2"
                                key={p.id}
                              >
                                <p className="font-medium sm:col-span-2">{p.name}</p>
                                <Field label={t("Actual servings (optional)")}>
                                  <input
                                    aria-label={p.name + " " + t("Actual servings (optional)")}
                                    type="number"
                                    inputMode="numeric"
                                    min="0"
                                    max="1000000000"
                                    step="1"
                                    value={item.actualServings ?? ""}
                                    className={field}
                                    onChange={(e) =>
                                      quantity(p.id, "actualServings", e.target.value)
                                    }
                                  />
                                </Field>
                                <Field label={t("Actual sold servings (optional)")}>
                                  <input
                                    aria-label={p.name + " " + t("Actual sold servings (optional)")}
                                    type="number"
                                    inputMode="numeric"
                                    min="0"
                                    max="1000000000"
                                    step="1"
                                    value={item.actualSoldServings ?? ""}
                                    className={field}
                                    onChange={(e) =>
                                      quantity(p.id, "actualSoldServings", e.target.value)
                                    }
                                  />
                                </Field>
                              </div>
                            );
                          })}
                      </div>
                    </details>
                  )}
                  <div className="border-t border-slate-200" />
                  {catalog && entryGroup(quantityProducts, false)}
                </section>
                <div className={panel + " space-y-3"}>
                  <h2 className="font-semibold">{t("Actual Collection Details")}</h2>
                  <p className="text-xs text-slate-600">
                    {t(
                      "Cash and UPI are today's sales receipts only; record old credit recovery separately.",
                    )}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      ["cash", "Cash Received"],
                      ["upi", "UPI Received"],
                    ].map(([k, label]) => (
                      <Field key={k} label={t(label) + " (₹)"}>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step=".01"
                          value={form[k]}
                          placeholder="0.00"
                          className={field}
                          onChange={(e) => edit(k, e.target.value)}
                        />
                      </Field>
                    ))}
                    {/* The ledger owns these totals. Typing them again would duplicate customer activity. */}
                    {[
                      ["creditGivenPaise", "Credit Given", "credit", "Add Credit"],
                      ["creditReceivedPaise", "Credit Received", "payment", "Receive Payment"],
                    ].map(([key, label, mode, action]) => (
                      <div key={key} className="min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-x-2 text-sm font-medium">
                          <label htmlFor={key}>{t(label)} (₹)</label>
                          {!editing && (
                            <button
                              type="button"
                              aria-haspopup="dialog"
                              disabled={!ready || busy || !!pending}
                              className="min-h-8! rounded text-sm font-semibold text-brand-700 hover:underline disabled:opacity-50"
                              onClick={() => setCreditAction(mode)}
                            >
                              {t(action)}
                            </button>
                          )}
                        </div>
                        <input
                          id={key}
                          type="text"
                          readOnly
                          className={
                            field +
                            " bg-slate-50! font-semibold tabular-nums " +
                            (mode === "credit" ? "text-amber-800!" : "text-emerald-700!")
                          }
                          value={creditLedger?.[key] == null ? "—" : money(creditLedger[key])}
                        />
                      </div>
                    ))}
                  </div>
                  <Field label={t("Notes")}>
                    <textarea
                      className={field}
                      rows="2"
                      maxLength={1000}
                      value={form.notes}
                      onChange={(e) => edit("notes", e.target.value)}
                    />
                  </Field>
                </div>
                {editing && (
                  <section className={panel + " space-y-2"}>
                    <Field label={t("Correction reason") + " *"}>
                      <input
                        ref={correctionReasonRef}
                        required
                        maxLength={450}
                        className={field}
                        aria-describedby="correction-reason-help"
                        value={editReason}
                        onInvalid={(e) => {
                          if (!e.currentTarget.value.trim())
                            e.currentTarget.setCustomValidity(
                              t("Enter a correction reason before previewing or saving."),
                            );
                        }}
                        onChange={(e) => {
                          e.currentTarget.setCustomValidity("");
                          setEditReason(e.target.value);
                          setPreview(null);
                        }}
                      />
                    </Field>
                    <p id="correction-reason-help" className="text-sm text-slate-600">
                      {t("Enter a correction reason before previewing or saving.")}
                    </p>
                  </section>
                )}
              </div>
              <DayReconciliation
                totals={totals}
                ledger={creditLedger}
                expenses={todayData?.expenses}
                ready={ready}
                money={money}
                editing={editing}
                refresh={refresh}
              >
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-4">
                  {editing ? (
                    <button
                      type="button"
                      disabled={busy || !!pending}
                      onClick={() => setDiscardOpen(true)}
                      className="min-h-11 rounded-lg border border-red-200 px-2 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      {t("Discard changes")}
                    </button>
                  ) : (
                    <button type="button" className={secondary} onClick={reset}>
                      <RotateCcw size={16} aria-hidden="true" />
                      {t("Reset")}
                    </button>
                  )}
                  <button
                    type="button"
                    className={secondary}
                    disabled={!ready || busy || !!pending || unavailable}
                    onClick={(e) => submit(e, true)}
                  >
                    {t("Preview day entry")}
                  </button>
                  <button type="submit" className={button + " col-span-2"} disabled={blocked}>
                    <Save size={16} aria-hidden="true" />
                    {t(busy ? "Saving…" : editing ? "Save changes" : "Save Day Entry")}
                  </button>
                </div>
              </DayReconciliation>
            </div>
          </fieldset>
        </form>
      </div>
      {creditAction && !editing && (
        <CreditAction
          mode={creditAction}
          date={form.date}
          businessId={businessId}
          close={() => setCreditAction(null)}
          onSaved={(message) => {
            setCreditAction(null);
            refresh();
            setNotice(t(message));
          }}
        />
      )}
      {discardOpen && editing && (
        <Modal
          title={t("Discard unsaved edits?")}
          close={() => setDiscardOpen(false)}
          busy={busy || !!pending}
        >
          <p className="text-sm text-slate-600">{t("The saved entry will stay unchanged.")}</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" className={secondary} onClick={() => setDiscardOpen(false)}>
              {t("Keep editing")}
            </button>
            <button
              type="button"
              disabled={busy || !!pending}
              className="min-h-11 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
              onClick={() => {
                setDiscardOpen(false);
                exitEdit();
              }}
            >
              {t("Discard changes")}
            </button>
          </div>
        </Modal>
      )}
      {!savedView && (
        <details className={panel}>
          <summary className="font-semibold cursor-pointer">
            {t("Saved totals for selected date")} · {form.date}
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Reported sales", "reportedSalesPaise"],
              ["Total Collection", "collectionPaise"],
              ["Credit Sales", "creditGivenPaise"],
              ["Credit Received", "creditReceivedPaise"],
              ["Cash given", "cashAdvancePaise"],
              ["Net collection after cash given", "netCollectionPaise"],
            ].map(([label, k]) => (
              <div className="rounded-lg bg-slate-50 p-3" key={k}>
                <p className="text-xs text-slate-600">{t(label)}</p>
                <strong className="text-lg">{money(todaySummary?.[k])}</strong>
              </div>
            ))}
          </div>
        </details>
      )}
      {savedView && (
        <>
          <SavedEntries
            loading={historyResult?.key !== historyKey && !error}
            history={history}
            date={historyDate}
            changeDate={(value) => {
              setHistoryDate(value);
              setPage(0);
            }}
            exportHistory={exportHistory}
            open={open}
            beginEdit={beginEdit}
            locked={busy || !!pending}
            page={page}
            setPage={setPage}
          />
          {legacy.records.length > 0 && (
            <section className={panel}>
              <div className="flex justify-between gap-2">
                <h2 className="font-semibold">{t("Legacy browser day entries")}</h2>
                <button
                  className={secondary}
                  onClick={() =>
                    downloadCsv(
                      "legacy-day-entries.csv",
                      spreadsheetCsv([
                        ["ID", "Date", "Cash", "UPI", "Credit", "Notes"],
                        ...legacy.records.map((r) => [
                          r.id,
                          r.date,
                          r.cash,
                          r.upi,
                          r.credit,
                          r.notes,
                        ]),
                      ]),
                    )
                  }
                >
                  {t("Export legacy entries")}
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {t(
                  "Legacy records are separate from server history; no automatic stock deduction or import.",
                )}
              </p>
              {legacy.records.slice(-10).map((r) => (
                <div className="flex justify-between border-b py-2 text-sm" key={r.id}>
                  <span>
                    {r.date} · {money(Math.round(Number(r.totalCollection || 0) * 100))}
                  </span>
                  <Link
                    className="text-brand-700 underline"
                    to={`/day-entry?edit=${encodeURIComponent(r.id)}`}
                  >
                    {t("View legacy entry")}
                  </Link>
                </div>
              ))}
            </section>
          )}
        </>
      )}
      {receipt ? (
        <EntrySummaryDialog
          key="receipt"
          mode="receipt"
          detail={receipt.detail}
          preview={receipt.preview}
          updated={receipt.updated}
          onClose={() => setReceipt(null)}
        />
      ) : preview ? (
        <EntrySummaryDialog
          key="preview"
          mode="preview"
          preview={preview.data}
          onClose={() => setPreview(null)}
        />
      ) : savedView && detail ? (
        <EntrySummaryDialog
          key={"history-" + detail.id}
          mode="history"
          detail={detail}
          locked={busy || !!pending}
          reason={reason}
          onReasonChange={setReason}
          error={error}
          notice={notice}
          onEdit={() => beginEdit(detail.id)}
          onCancelEntry={cancel}
          onClose={() => setDetail(null)}
        />
      ) : null}
    </main>
  );
}
