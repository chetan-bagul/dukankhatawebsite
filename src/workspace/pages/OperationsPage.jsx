import { LoadingState, EmptyState } from "../features/inventory/InventoryUI";
// Coordinate the selected operations view, its filters and record dialogs.

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Wallet, Receipt, Package, Eye, Settings } from "lucide-react";
import ExpenseCategoryManager from "../features/expenses/ExpenseCategoryManager";
import ExpenseDetailsDialog from "../features/expenses/ExpenseDetailsDialog";
import SimpleExpenseForm from "../features/expenses/SimpleExpenseForm";
import { validateExpense } from "../features/expenses/simpleExpenseModel";
import { Link } from "react-router-dom";
import { useBusiness } from "../context/businessContext";
import { useSession } from "../context/sessionContext";
import PendingReview from "../components/PendingReview";
import { pendingOperationKey, readPending, reservePending, shouldClearRejected, requireSavedRecord } from "../lib/transactionSafety";
import { useLocale } from "../i18n/locale";
import { operation, toPaise } from "../features/operations/operationsApi";
import { today } from "../lib/reportDates";
import { useWorkspace } from "../context/workspaceContext";
import { downloadCsv, spreadsheetCsv } from "../lib/csv";

const panel = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm";
const inputStyle =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none";
const btn =
  "rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50";
const secondary =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50";
const perUnit = (line) => {
  try {
    const q = Number(line.quantity);
    return q > 0 && line.total ? Math.round(toPaise(line.total) / q) : null;
  } catch {
    return null;
  }
};
const invoiceTotal = (lines) => {
  try {
    return lines.reduce((sum, line) => sum + (line.total ? toPaise(line.total) : 0), 0);
  } catch {
    return null;
  }
};
const blankLine = () => ({
  itemType: "INGREDIENT",
  itemId: "",
  quantity: "",
  unit: "",
  packageId: "",
  total: "",
});
const methods = ["CASH", "UPI", "CARD", "BANK_TRANSFER"];
const fresh = () => ({
  date: today(),
  name: "",
  categoryId: "",
  amount: "",
  payment: "",
  paymentStatus: "PAID",
  method: "CASH",
  supplierName: "",
  invoiceNumber: "",
  notes: "",
  productId: "",
  batchCount: "1",
  actualServings: "",
  dueDate: "",
});
function Field({ label, children }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {children}
    </label>
  );
}
function val(e) {
  return e.target.value;
}
function csv(rows) {
  return spreadsheetCsv([
    [
      "ID",
      "Date",
      "Name / supplier",
      "Status",
      "Amount (paise)",
      "Paid (paise)",
      "Estimated profit (paise)",
    ],
    ...rows.map((r) => [
      r.id,
      r.expenseDate || r.purchaseDate || r.productionDate,
      r.name || r.supplierName || r.productName,
      r.status,
      r.amountPaise ?? r.totalPaise ?? r.totalCostPaise,
      r.paidPaise,
      r.estimatedProfitPaise,
    ]),
  ]);
}

export default function OperationsPage({ mode, embedded = false, historyOnly = false }) {
  const { businessId } = useBusiness();
  const { profile } = useSession();
  return (
    <Operations
      key={`${profile.id}-${businessId}-${mode}`}
      owner={profile.id}
      businessId={businessId}
      mode={mode}
      embedded={embedded}
      historyOnly={historyOnly}
    />
  );
}
function Operations({ owner, businessId, mode, embedded, historyOnly }) {
  const { t, formatPaise, translateError } = useLocale();
  const { expenses: legacy } = useWorkspace();
  const [form, setForm] = useState(fresh);
  const [lines, setLines] = useState([blankLine()]);
  const [catalog, setCatalog] = useState({ ingredients: [], products: [], packages: [] });
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ content: [], totalElements: 0 });
  const [summary, setSummary] = useState(null);
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({
    from: "",
    to: "",
    source: "",
    paymentStatus: "",
    status: "",
    categoryId: "",
    categoryType: "",
  });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const [detail, setDetail] = useState(null);
  const [editing, setEditing] = useState(null);
  const [expectedVersion, setExpectedVersion] = useState(null);
  const [expenseOpen, setExpenseOpen] = useState(
    () => mode === "expenses" && new URLSearchParams(window.location.search).get("add") === "1",
  );
  const [preview, setPreview] = useState(null);
  const [reason, setReason] = useState("");
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [payment, setPayment] = useState({ amount: "", method: "CASH", date: today() });
  const journalKey = pendingOperationKey(owner, businessId, mode);
  const [pendingSave, setPendingSave] = useState(() => {
    try { return readPending(sessionStorage, journalKey); }
    catch { return { invalid: true }; }
  });
  const inFlight = useRef(false);
  function assertNoPending() {
    if (readPending(sessionStorage, journalKey)) throw new Error("Resolve the previous pending save first.");
  }
  function acknowledgePending() {
    try {
      sessionStorage.removeItem(journalKey);
      setPendingSave(null);
      setDetail(null);
      setExpenseOpen(false);
      setEditing(null);
      setError("");
      setForm(fresh());
      refresh();
    } catch (error) { setError(errorText(error)); }
  }
  async function sendPending(entry) {
    // Restrict persisted paths to known ledger endpoints and preserve nested payment IDs.
    if (!entry || !entry.payload?.requestId || !(
      (entry.kind === "save" && entry.method === "post" && ["expenses", "purchases", "production"].includes(entry.path)) ||
      (entry.kind === "save" && entry.method === "put" && /^expenses\/\d+$/.test(entry.path)) ||
      (entry.kind === "payment" && entry.method === "post" && /^expenses\/\d+\/payments$/.test(entry.path))
    )) throw new Error("Pending transaction is unreadable. Contact support before saving.");
    const replaying = reservePending(sessionStorage, journalKey, entry);
    setPendingSave(entry);
    try {
      const data = requireSavedRecord(await operation(businessId, entry.path, entry.payload, entry.method));
      sessionStorage.removeItem(journalKey);
      setPendingSave(null);
      if (entry.kind === "payment") {
        setPayment({ amount: "", method: "CASH", date: today() });
        if (mode === "expenses") setDetail(data);
        else setDetail(null);
      } else {
        setDetail(data);
        setExpenseOpen(false);
        setForm(fresh());
        setLines([blankLine()]);
        setEditing(null);
        setExpectedVersion(null);
        setPreview(null);
        setPage(0);
      }
      refresh();
    } catch (error) {
      if (shouldClearRejected(error.response?.status, replaying)) {
        sessionStorage.removeItem(journalKey);
        setPendingSave(null);
      } else {
        // Give the owner a visible, single retry action outside any modal.
        setExpenseOpen(false);
        setDetail(null);
      }
      throw error;
    }
  }
  const errorText = useCallback(
    (e) => translateError(e.response?.data?.message || e.message || "Request failed"),
    [translateError],
  );
  const query = new URLSearchParams(
    Object.entries(filters).filter(
      ([k, v]) => v && (mode === "expenses" || ["from", "to"].includes(k)),
    ),
  ).toString();
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      operation(
        businessId,
        `${mode}?page=${page}&size=20&${query}`,
        undefined,
        "get",
        controller.signal,
      ),
      mode === "expenses"
        ? operation(businessId, "expenses/categories", undefined, "get", controller.signal)
        : Promise.resolve([]),
      mode === "expenses"
        ? operation(businessId, `expenses/summary?${query}`, undefined, "get", controller.signal)
        : Promise.resolve(null),
      mode !== "expenses" && !historyOnly
        ? operation(businessId, "purchases/catalog", undefined, "get", controller.signal)
        : Promise.resolve(null),
    ])
      .then(([rows, cats, totals, items]) => {
        if (controller.signal.aborted) return;
        setResult(rows);
        setCategories(cats);
        setSummary(totals);
        if (items) setCatalog(items);
        setLoading(false);
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setError(errorText(e));
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [businessId, mode, page, query, revision, errorText, historyOnly]);
  const update = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setPreview(null);
  };
  const updateLine = (i, patch) =>
    setLines((rows) => rows.map((r, n) => (n === i ? { ...r, ...patch } : r)));
  const changeFilter = (key, value) => {
    setPage(0);
    setLoading(true);
    setFilters((f) => ({ ...f, [key]: value }));
  };
  const refresh = () => {
    setLoading(true);
    setRevision((n) => n + 1);
  };
  async function execute(fn, message) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
      if (message) setNotice(t(message));
    } catch (e) {
      setError(errorText(e));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  function initialPayment() {
    const amountPaise =
      mode === "expenses" ? validateExpense(form).paid : form.payment ? toPaise(form.payment) : 0;
    if (!amountPaise) return null;
    const p = { amountPaise, paymentMethod: form.method, paymentDate: form.date };
    return {
      ...p,
      requestId: crypto.randomUUID(),
    };
  }
  function buildPayload() {
    if (mode === "expenses") {
      validateExpense(form, !!editing);
      return {
        categoryId: Number(form.categoryId),
        name: form.name,
        expenseDate: form.date,
        amountPaise: toPaise(form.amount),
        dueDate: form.dueDate || null,
        notes: form.notes,
        initialPayment: editing ? null : initialPayment(),
        ...(editing ? { expectedVersion } : {}),
      };
    }
    if (mode === "purchases")
      return {
        purchaseDate: form.date,
        supplierName: form.supplierName,
        invoiceNumber: form.invoiceNumber,
        notes: form.notes,
        items: lines.map((l) => ({
          itemType: l.itemType,
          itemId: Number(l.itemId),
          quantity: Number(l.quantity),
          unit: l.unit,
          packageId: l.packageId ? Number(l.packageId) : null,
          lineTotalPaise: toPaise(l.total),
        })),
        initialPayment: initialPayment(),
      };
    return {
      productId: Number(form.productId),
      productionDate: form.date,
      batchCount: Number(form.batchCount),
      actualServings: form.actualServings === "" ? null : Number(form.actualServings),
      notes: form.notes,
    };
  }
  const save = (e) => {
    e.preventDefault();
    execute(async () => {
      assertNoPending();
      if (editing && (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0))
        throw new Error("Reopen this expense in the updated app before saving");
      let payload = buildPayload();
      if (mode === "production") {
        if (!preview?.sufficientStock) throw new Error("Preview production before confirming.");
        payload = { ...payload, expectedRecipeVersion: preview.recipeVersion };
      }
      await sendPending({
        kind: "save",
        path: editing ? `expenses/${editing}` : mode,
        method: editing ? "put" : "post",
        payload: { ...payload, requestId: crypto.randomUUID() },
      });
    }, "Saved successfully.");
  };
  const show = (id) =>
    execute(async () => {
      setDetail(await operation(businessId, `${mode}/${id}`));
      setReason("");
      setCorrectionOpen(false);
    });
  const runPreview = () =>
    execute(async () => {
      const payload = buildPayload();
      setPreview(
        await operation(businessId, "production/preview", {
          ...payload,
          requestId: crypto.randomUUID(),
        }),
      );
    });
  const cancel = () =>
    execute(async () => {
      assertNoPending();
      if (!reason.trim()) throw new Error("Cancellation reason is required.");
      if (!window.confirm(t("Cancel mistaken entry?"))) return;
      setDetail(await operation(businessId, `${mode}/${detail.id}/cancel`, { reason }));
      setReason("");
      refresh();
    }, "Saved successfully.");
  const selectedExpense =
    mode === "expenses" ? detail : mode === "purchases" ? detail?.expense : null;
  const addPayment = () =>
    execute(async () => {
      const p = {
        amountPaise: toPaise(payment.amount),
        paymentMethod: payment.method,
        paymentDate: payment.date,
      };
      assertNoPending();
      await sendPending({
        kind: "payment", path: `expenses/${selectedExpense.id}/payments`, method: "post",
        payload: { ...p, requestId: crypto.randomUUID() },
      });
    }, "Saved successfully.");
  const voidPayment = (id) =>
    execute(async () => {
      assertNoPending();
      if (!reason.trim()) throw new Error("Enter the reason for correcting this payment.");
      if (!window.confirm(t("Void mistaken payment? This does not refund money."))) return;
      const updated = await operation(
        businessId,
        `expenses/${selectedExpense.id}/payments/${id}/void`,
        { reason },
      );
      setDetail((d) => (mode === "expenses" ? updated : { ...d, expense: updated }));
      setReason("");
      refresh();
    }, "Saved successfully.");
  const edit = () => {
    if (pendingSave) return;
    setExpenseOpen(true);
    setError("");
    setEditing(detail.id);
    setExpectedVersion(detail.version);
    setForm({
      ...fresh(),
      date: detail.expenseDate,
      categoryId: detail.categoryId,
      name: detail.name,
      amount: String(detail.amountPaise / 100),
      dueDate: detail.dueDate || "",
      notes: detail.notes || "",
    });
  };
  const money = (value) => (value == null ? t("Unknown") : formatPaise(Number(value)));
  const closeExpense = () => {
    if (inFlight.current) return;
    setExpenseOpen(false);
    setEditing(null);
    setForm(fresh());
    setError("");
  };
  const openExpense = () => {
    if (pendingSave) return;
    setError("");
    setEditing(null);
    setForm(fresh());
    setExpenseOpen(true);
  };
  const title =
    mode === "expenses" ? "Expenses" : mode === "purchases" ? "Purchases" : "Production history";
  return (
    <section
      className={
        embedded
          ? "space-y-4 text-slate-800"
          : "w-full min-w-0 space-y-4 bg-slate-50 p-3 text-slate-800 sm:p-4 lg:p-6"
      }
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t(title)}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {t(
              mode === "expenses"
                ? "Manage expenses and payments."
                : mode === "purchases"
                  ? "Record supplier purchases and update inventory."
                  : "View recorded batches and ingredients consumed.",
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {mode === "expenses" && (
            <button
              type="button"
              disabled={busy || loading}
              className={btn + " inline-flex items-center gap-2"}
              onClick={openExpense}
            >
              <Plus size={16} />
              {t("Add Expense")}
            </button>
          )}
          {!embedded && (
            <Link className={secondary} to="/inventory">
              {t("Inventory")}
            </Link>
          )}
          {historyOnly && (
            <Link className={secondary} to="/day-entry">
              {t("Add Day Entry")}
            </Link>
          )}
          <button
            className={secondary}
            onClick={() => downloadCsv(`${mode}-page-${page + 1}.csv`, csv(result.content))}
          >
            {t("Export page")}
          </button>
        </div>
      </header>
      {pendingSave && (
        <section role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <p className="font-semibold">{t("A previous save has an unknown result.")}</p>
          <p>{t("Retry the exact same request safely.")}</p>
          {!pendingSave.invalid && <button type="button" disabled={busy} className={btn + " mt-2 mr-2"}
            onClick={() => execute(() => sendPending(pendingSave), "Saved successfully.")}>{t("Retry pending save")}</button>}
          <PendingReview disabled={busy} onConfirmed={acknowledgePending} />
        </section>
      )}
      {error && !expenseOpen && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
          {error}{" "}
          <button className="underline" onClick={refresh}>
            {t("Try again")}
          </button>
        </div>
      )}
      {notice && (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-green-700">
          {notice}
        </p>
      )}
      {summary && (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            ["Total Expenses", summary.totalPaise, Wallet],
            ["Operating expenses", summary.operatingPaise, Receipt],
            ["Inventory Purchase", summary.purchasePaise, Package],
            ["Outstanding", summary.outstandingPaise, Wallet],
          ].map(([label, value, Icon], index) => (
            <div
              key={label}
              className={
                "min-w-0 rounded-xl border p-3 sm:p-4 " +
                (index === 0 ? "border-red-200 bg-red-50" : "border-slate-200 bg-white")
              }
            >
              <div className="flex items-center justify-between gap-2 text-sm text-slate-600">
                <span>{t(label)}</span>
                <Icon
                  size={18}
                  className={index < 2 ? "shrink-0 text-red-700" : "shrink-0 text-slate-500"}
                />
              </div>
              <div
                className={
                  "mt-2 break-words text-xl font-semibold tabular-nums " +
                  (index < 2 ? "text-red-700" : "text-slate-900")
                }
              >
                {money(value)}
              </div>
            </div>
          ))}
        </div>
      )}
      {mode === "expenses" && legacy.records.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
          <p>
            {t(
              "Previous local expenses are retained. Export them before reconciling them with the new server ledger.",
            )}{" "}
            ({legacy.records.length})
          </p>
          <button
            className={secondary}
            onClick={() =>
              downloadCsv(
                "legacy-expenses.csv",
                spreadsheetCsv([
                  ["ID", "Date", "Name", "Category", "Method", "Amount"],
                  ...legacy.records.map((r) => [
                    r.id,
                    r.date,
                    r.name,
                    r.category,
                    r.method,
                    r.amountPaise ?? r.amount,
                  ]),
                ]),
              )
            }
          >
            {t("Export legacy expenses")}
          </button>
        </div>
      )}
      {mode === "expenses" && expenseOpen && (
        <SimpleExpenseForm
          form={form}
          update={update}
          editing={editing}
          categories={categories}
          busy={busy || !!pendingSave}
          loading={loading}
          error={error}
          close={closeExpense}
          save={save}
        />
      )}
      {!historyOnly && mode !== "expenses" && (
        <section className={panel}>
          <h2 className="mb-4 font-semibold">
            {t(
              editing
                ? "Edit expense"
                : mode === "expenses"
                  ? "Add Expense"
                  : mode === "purchases"
                    ? "New purchase"
                    : "New production batch",
            )}
          </h2>
          <form onSubmit={save} className="space-y-4">
            <fieldset disabled={busy || loading} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field label={t("Date")}>
                  <input
                    required
                    type="date"
                    className={inputStyle}
                    value={form.date}
                    onChange={(e) => update("date", val(e))}
                  />
                </Field>
                {mode === "expenses" && (
                  <>
                    <Field label={t("Expense name")}>
                      <input
                        required
                        maxLength={150}
                        className={inputStyle}
                        value={form.name}
                        onChange={(e) => update("name", val(e))}
                      />
                    </Field>
                    <Field label={t("Category")}>
                      <select
                        required
                        className={inputStyle}
                        value={form.categoryId}
                        onChange={(e) => update("categoryId", val(e))}
                      >
                        <option value="">{t("Select category")}</option>
                        {categories
                          .filter((c) => c.active && c.categoryType !== "INVENTORY_PURCHASE")
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </Field>
                    <Field label={t("Amount (₹)")}>
                      <input
                        required
                        min="0.01"
                        step="0.01"
                        type="number"
                        className={inputStyle}
                        value={form.amount}
                        onChange={(e) => update("amount", val(e))}
                      />
                    </Field>
                    <Field label={t("Due date")}>
                      <input
                        type="date"
                        min={form.date}
                        className={inputStyle}
                        value={form.dueDate}
                        onChange={(e) => update("dueDate", val(e))}
                      />
                    </Field>
                  </>
                )}
                {mode === "purchases" && (
                  <>
                    <Field label={t("Supplier")}>
                      <input
                        className={inputStyle}
                        maxLength={150}
                        value={form.supplierName}
                        onChange={(e) => update("supplierName", val(e))}
                      />
                    </Field>
                    <Field label={t("Invoice number")}>
                      <input
                        className={inputStyle}
                        maxLength={100}
                        value={form.invoiceNumber}
                        onChange={(e) => update("invoiceNumber", val(e))}
                      />
                    </Field>
                  </>
                )}
                {mode === "production" && (
                  <>
                    <Field label={t("Product")}>
                      <select
                        required
                        className={inputStyle}
                        value={form.productId}
                        onChange={(e) => update("productId", val(e))}
                      >
                        <option value="">{t("Select product")}</option>
                        {catalog.products
                          .filter((p) => p.trackingType === "BATCH_BASED")
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                      </select>
                    </Field>
                    <Field label={t("Number of batches")}>
                      <input
                        required
                        type="number"
                        min="0.001"
                        step="0.001"
                        className={inputStyle}
                        value={form.batchCount}
                        onChange={(e) => update("batchCount", val(e))}
                      />
                    </Field>
                    <Field label={t("Actual servings (optional)")}>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        className={inputStyle}
                        value={form.actualServings}
                        onChange={(e) => update("actualServings", val(e))}
                      />
                    </Field>
                  </>
                )}
                {mode !== "production" && !editing && (
                  <>
                    <Field label={t("Initial payment (₹)")}>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className={inputStyle}
                        value={form.payment}
                        onChange={(e) => update("payment", val(e))}
                      />
                    </Field>
                    <Field label={t("Payment method")}>
                      <select
                        className={inputStyle}
                        value={form.method}
                        onChange={(e) => update("method", val(e))}
                      >
                        {methods.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </Field>
                  </>
                )}
                <Field label={t("Notes")}>
                  <input
                    maxLength={1000}
                    className={inputStyle}
                    value={form.notes}
                    onChange={(e) => update("notes", val(e))}
                  />
                </Field>
              </div>
              {mode === "purchases" && (
                <div className="space-y-3">
                  {lines.map((line, i) => {
                    const items =
                      line.itemType === "PRODUCT"
                        ? catalog.products.filter((p) => p.trackingType === "QUANTITY_BASED")
                        : catalog.ingredients;
                    const chosen = items.find((x) => String(x.id) === line.itemId);
                    const base = line.itemType === "PRODUCT" ? "PIECE" : chosen?.baseUnit;
                    const units =
                      base === "ML"
                        ? ["ML", "LITRE", "PACKAGE"]
                        : base === "GRAM"
                          ? ["GRAM", "KG", "PACKAGE"]
                          : base === "PIECE"
                            ? ["PIECE", ...(line.itemType === "INGREDIENT" ? ["PACKAGE"] : [])]
                            : [];
                    return (
                      <div
                        key={i}
                        className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-3 lg:grid-cols-6"
                      >
                        <Field label={t("Item type")}>
                          <select
                            className={inputStyle}
                            value={line.itemType}
                            onChange={(e) => updateLine(i, { ...blankLine(), itemType: val(e) })}
                          >
                            <option value="INGREDIENT">{t("Ingredient")}</option>
                            <option value="PRODUCT">{t("Product")}</option>
                          </select>
                        </Field>
                        <Field label={t("Item")}>
                          <select
                            required
                            className={inputStyle}
                            value={line.itemId}
                            onChange={(e) => {
                              const item = items.find((x) => String(x.id) === val(e));
                              updateLine(i, {
                                itemId: val(e),
                                unit: line.itemType === "PRODUCT" ? "PIECE" : item?.baseUnit || "",
                                packageId: "",
                              });
                            }}
                          >
                            <option value="">{t("Select item")}</option>
                            {items.map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.name}
                              </option>
                            ))}
                          </select>
                        </Field>
                        <Field label={t("Quantity")}>
                          <input
                            required
                            type="number"
                            min="0.001"
                            step="0.001"
                            className={inputStyle}
                            value={line.quantity}
                            onChange={(e) => updateLine(i, { quantity: val(e) })}
                          />
                        </Field>
                        <Field label={t("Unit")}>
                          <select
                            required
                            value={line.unit}
                            className={inputStyle}
                            onChange={(e) => updateLine(i, { unit: val(e), packageId: "" })}
                          >
                            <option value="">{t("Select unit")}</option>
                            {units.map((u) => (
                              <option key={u}>{u}</option>
                            ))}
                          </select>
                        </Field>
                        {line.unit === "PACKAGE" && (
                          <Field label={t("Package")}>
                            <select
                              required
                              className={inputStyle}
                              value={line.packageId}
                              onChange={(e) => updateLine(i, { packageId: val(e) })}
                            >
                              <option value="">{t("Select package")}</option>
                              {catalog.packages
                                .filter((p) => String(p.ingredientId) === line.itemId)
                                .map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.packageName}
                                  </option>
                                ))}
                            </select>
                          </Field>
                        )}
                        <Field label={t("Total Purchase Cost (₹)")}>
                          <input
                            required
                            type="number"
                            min="0.01"
                            step="0.01"
                            className={inputStyle}
                            value={line.total}
                            onChange={(e) => updateLine(i, { total: val(e) })}
                          />
                        </Field>
                        <p className="self-end text-xs text-slate-600">
                          {t("Cost per entered unit")}:{" "}
                          {perUnit(line) == null ? "—" : money(perUnit(line))}
                        </p>
                        <button
                          type="button"
                          className={secondary + " self-end"}
                          disabled={lines.length === 1}
                          onClick={() => setLines((a) => a.filter((_, n) => n !== i))}
                        >
                          {t("Remove")}
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    className={secondary}
                    disabled={lines.length >= 100}
                    onClick={() => setLines((l) => [...l, blankLine()])}
                  >
                    {t("Add item")}
                  </button>
                  <p className="font-semibold">
                    {t("Invoice total")}:{" "}
                    {invoiceTotal(lines) == null ? "—" : money(invoiceTotal(lines))}
                  </p>
                </div>
              )}
              {mode === "production" && (
                <>
                  <button
                    type="button"
                    className={secondary}
                    disabled={!form.productId || busy}
                    onClick={runPreview}
                  >
                    {t("Production preview")}
                  </button>
                  {preview && (
                    <div className="space-y-2 rounded-lg bg-slate-50 p-3">
                      <div className="grid gap-2 sm:grid-cols-4">
                        {[
                          ["Total servings", preview.estimatedServings],
                          ["Estimated revenue", money(preview.estimatedRevenuePaise)],
                          ["Production cost", money(preview.totalCostPaise)],
                          ["Estimated profit", money(preview.estimatedProfitPaise)],
                        ].map(([k, v]) => (
                          <div key={k}>
                            <p className="text-xs text-slate-600">{t(k)}</p>
                            <strong>{v}</strong>
                          </div>
                        ))}
                      </div>
                      {preview.ingredients.map((l) => (
                        <p
                          key={l.ingredientId}
                          className={l.sufficient ? "text-sm" : "text-sm text-red-700"}
                        >
                          {l.name}: {l.requiredQuantity} {l.baseUnit} ·{" "}
                          {l.tracked
                            ? `${t("Available")}: ${l.availableQuantity ?? 0}`
                            : t("Untracked — cost unknown")}
                        </p>
                      ))}
                      {!preview.sufficientStock && (
                        <p className="text-red-700">{t("Insufficient stock")}</p>
                      )}
                      <p className="text-xs text-slate-500">
                        {t("Estimated profit assumes all servings sell at the configured price.")}
                      </p>
                    </div>
                  )}
                </>
              )}
              <div className="flex gap-2">
                <button
                  className={btn}
                  disabled={mode === "production" && !preview?.sufficientStock}
                >
                  {t(busy ? "Saving…" : "Save")}
                </button>
                {editing && (
                  <button
                    className={secondary}
                    type="button"
                    onClick={() => {
                      setEditing(null);
                      setForm(fresh());
                    }}
                  >
                    {t("Cancel")}
                  </button>
                )}
              </div>
            </fieldset>
          </form>
        </section>
      )}
      {mode === "expenses" && categoryOpen && (
        <ExpenseCategoryManager
          categories={categories}
          busy={busy}
          loading={loading}
          error={error}
          onClose={() => {
            if (!inFlight.current) {
              setCategoryOpen(false);
              setError("");
            }
          }}
          onAdd={async (name) => {
            let success = false;
            await execute(async () => {
              await operation(businessId, "expenses/categories", { name });
              success = true;
              refresh();
            });
            return success;
          }}
          onArchive={async (id) => {
            let success = false;
            await execute(async () => {
              await operation(businessId, `expenses/categories/${id}/archive`, {});
              success = true;
              refresh();
            });
            return success;
          }}
        />
      )}
      <section className={panel}>
        {mode === "expenses" ? (
          <div className="mb-4 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold">{t("Expense records")}</h2>
              <p className="mt-2 text-sm text-slate-500">
                {result.totalElements} {t("Transactions")}
              </p>
            </div>
            <button
              type="button"
              className={secondary + " inline-flex min-h-11 shrink-0 items-center gap-2"}
              onClick={() => {
                setError("");
                setCategoryOpen(true);
              }}
            >
              <Settings size={16} />
              {t("Categories")}
            </button>
          </div>
        ) : (
          <h2 className="mb-3 font-semibold">{t("History")}</h2>
        )}
        {mode === "expenses" && (
          <div className="mb-4 flex flex-wrap gap-2">
            {[
              ["", "All Expenses"],
              ["INVENTORY_PURCHASE", "Inventory Purchase"],
              ["OPERATING_EXPENSE", "Operating expenses"],
              ["UNCLASSIFIED_COST", "Unclassified expenses"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filters.categoryType === key && !filters.paymentStatus}
                onClick={() => {
                  setFilters((f) => ({
                    ...f,
                    categoryType: key,
                    source: "",
                    categoryId: "",
                    paymentStatus: "",
                  }));
                  setPage(0);
                  setLoading(true);
                }}
                className={filters.categoryType === key && !filters.paymentStatus ? btn : secondary}
              >
                {t(label)}
              </button>
            ))}
            <button
              type="button"
              className={filters.paymentStatus === "OUTSTANDING" ? btn : secondary}
              onClick={() => {
                setFilters((f) => ({
                  ...f,
                  categoryType: "",
                  source: "",
                  categoryId: "",
                  status: "",
                  paymentStatus: "OUTSTANDING",
                }));
                setPage(0);
                setLoading(true);
              }}
            >
              {t("Outstanding")}
            </button>
            <button
              type="button"
              className={secondary}
              onClick={() => {
                setFilters((f) => ({
                  ...f,
                  categoryType: "",
                  source: "",
                  categoryId: "",
                  paymentStatus: "PARTIAL",
                }));
                setPage(0);
                setLoading(true);
              }}
            >
              {t("Partial payments")}
            </button>
            <button
              type="button"
              className={secondary}
              onClick={() => {
                setFilters((f) => ({
                  ...f,
                  categoryType: "",
                  source: "",
                  categoryId: "",
                  paymentStatus: "UNPAID",
                }));
                setPage(0);
                setLoading(true);
              }}
            >
              {t("Unpaid")}
            </button>
          </div>
        )}
        <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
          {["from", "to"].map((k) => (
            <Field key={k} label={t(k === "from" ? "From" : "To")}>
              <input
                type="date"
                className={inputStyle}
                value={filters[k]}
                onChange={(e) => changeFilter(k, val(e))}
              />
            </Field>
          ))}
          {mode === "expenses" && (
            <Field label={t("Category")}>
              <select
                className={inputStyle}
                value={filters.categoryId}
                onChange={(e) => changeFilter("categoryId", val(e))}
              >
                <option value="">{t("All")}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {mode === "expenses" &&
            [
              ["source", ["MANUAL", "PURCHASE"]],
              ["paymentStatus", ["OUTSTANDING", "UNPAID", "PARTIAL", "PAID"]],
              ["status", ["ACTIVE", "CANCELLED"]],
            ].map(([k, options]) => (
              <Field
                key={k}
                label={t(
                  k === "source" ? "Source" : k === "paymentStatus" ? "Payment status" : "Status",
                )}
              >
                <select
                  className={inputStyle}
                  value={filters[k]}
                  onChange={(e) => changeFilter(k, val(e))}
                >
                  <option value="">{t("All")}</option>
                  {options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </Field>
            ))}
        </div>
        <div
          className={mode === "expenses" ? "hidden overflow-x-auto md:block" : "overflow-x-auto"}
        >
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-b bg-slate-50 text-slate-600">
              <tr>
                {["Date", "Name", "Status", "Amount", "Details"].map((k) => (
                  <th className="p-3" key={k}>
                    {t(k)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.content.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="p-3">{r.expenseDate || r.purchaseDate || r.productionDate}</td>
                  <td className="p-3 font-medium">
                    {r.name || r.supplierName || r.productName || "#" + r.id}
                  </td>
                  <td className="p-3">
                    {r.status}
                    {r.paymentStatus && ` · ${r.paymentStatus}`}
                  </td>
                  <td className="p-3">
                    {money(r.amountPaise ?? r.totalPaise ?? r.totalCostPaise)}
                  </td>
                  <td className="p-3">
                    <button className={secondary} onClick={() => show(r.id)}>
                      {t("View")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {mode === "expenses" && (
          <div className="grid gap-3 md:hidden">
            {result.content.map((record) => (
              <article
                key={record.id}
                className="min-w-0 rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="flex items-start gap-3">
                  <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
                    {record.sourceType === "PURCHASE" ? (
                      <Package size={20} />
                    ) : (
                      <Receipt size={20} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold">{record.name || `#${record.id}`}</p>
                    <p className="text-xs text-slate-500">{record.expenseDate}</p>
                  </div>
                  <strong className="break-all text-right text-red-700">
                    {money(record.amountPaise)}
                  </strong>
                </div>
                <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3 text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{t("Status")}</span>
                    <span>{t(record.status)}</span>
                  </div>
                  {record.paymentStatus && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{t("Payment status")}</span>
                      <span>{t(record.paymentStatus)}</span>
                    </div>
                  )}
                  {record.sourceType && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{t("Source")}</span>
                      <span>{t(record.sourceType)}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    className={
                      secondary + " flex min-h-11 items-center justify-center gap-2 text-brand-700"
                    }
                    onClick={() => show(record.id)}
                  >
                    <Eye size={16} />
                    {t("View")}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        {loading ? (
          <LoadingState label={t("Loading…")} />
        ) : (
          !result.content.length && (
            <EmptyState>{t("No records found")}</EmptyState>
          )
        )}
        <div className="mt-3 flex items-center justify-end gap-2 text-sm">
          <button
            className={secondary}
            disabled={page === 0 || loading}
            onClick={() => {
              setLoading(true);
              setPage((p) => p - 1);
            }}
          >
            {t("Previous")}
          </button>
          <span>
            {page + 1} / {Math.max(1, Math.ceil(result.totalElements / 20))}
          </span>
          <button
            className={secondary}
            disabled={(page + 1) * 20 >= result.totalElements || loading}
            onClick={() => {
              setLoading(true);
              setPage((p) => p + 1);
            }}
          >
            {t("Next")}
          </button>
        </div>
      </section>
      {detail && mode === "expenses" && !expenseOpen && !pendingSave && (
        <ExpenseDetailsDialog
          businessId={businessId}
          detail={detail}
          categories={categories}
          busy={busy}
          error={error}
          close={() => {
            setDetail(null);
            setReason("");
            setCorrectionOpen(false);
          }}
        >
          {detail.items?.map((l) => (
            <div key={l.id} className="mt-2 border-b py-2 text-sm">
              {l.itemName}: {l.baseQuantity} {l.baseUnit} · {money(l.lineTotalPaise)} ·{" "}
              {l.tracked ? t("Tracked") : t("Untracked")}
            </div>
          ))}
          {detail.ingredients?.map((l) => (
            <div key={l.id} className="mt-2 border-b py-2 text-sm">
              {l.ingredientName}: {l.consumedQuantity} {l.baseUnit} ·{" "}
              {money(l.consumptionCostPaise)}
            </div>
          ))}
          {mode === "production" && (
            <p className="mt-2">
              {t("Estimated revenue")}: {money(detail.estimatedRevenuePaise)} ·{" "}
              {t("Production cost")}: {money(detail.totalCostPaise)} · {t("Estimated profit")}:{" "}
              {money(detail.estimatedProfitPaise)}
            </p>
          )}
          {selectedExpense && (
            <div className="mt-3 space-y-3">
              {mode !== "expenses" && (
                <p>
                  {t("Total Expenses")}: {money(selectedExpense.amountPaise)} · {t("Paid")}:{" "}
                  {money(selectedExpense.paidPaise)} · {t("Outstanding")}:{" "}
                  {money(selectedExpense.outstandingPaise)}
                </p>
              )}
              {selectedExpense.payments?.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-2 text-sm"
                >
                  <span>
                    {p.paymentDate || t("Unknown")} · {p.paymentMethod} · {money(p.amountPaise)} ·{" "}
                    {p.status}
                  </span>
                  {p.status === "POSTED" && selectedExpense.status === "ACTIVE" && (
                    <button
                      className={secondary}
                      disabled={busy}
                      onClick={() => {
                        if (!correctionOpen) {
                          setCorrectionOpen(true);
                          return;
                        }
                        voidPayment(p.id);
                      }}
                    >
                      {t("Void payment")}
                    </button>
                  )}
                </div>
              ))}
              {selectedExpense.status === "ACTIVE" && selectedExpense.outstandingPaise > 0 && (
                <div className="grid items-end gap-2 sm:grid-cols-4">
                  <Field label={t("Amount (₹)")}>
                    <input
                      type="number"
                      min=".01"
                      step=".01"
                      className={inputStyle}
                      value={payment.amount}
                      onChange={(e) => setPayment((p) => ({ ...p, amount: val(e) }))}
                    />
                  </Field>
                  <Field label={t("Payment method")}>
                    <select
                      className={inputStyle}
                      value={payment.method}
                      onChange={(e) => setPayment((p) => ({ ...p, method: val(e) }))}
                    >
                      {methods.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t("Date")}>
                    <input
                      type="date"
                      className={inputStyle}
                      value={payment.date}
                      onChange={(e) => setPayment((p) => ({ ...p, date: val(e) }))}
                    />
                  </Field>
                  <button className={btn} disabled={busy || !payment.amount} onClick={addPayment}>
                    {t("Record payment")}
                  </button>
                </div>
              )}
            </div>
          )}
          {detail.dayEntryId && (
            <Link className={secondary} to={`/day-entry?entry=${detail.dayEntryId}`}>
              {t("View linked day entry")}
            </Link>
          )}
          {detail.status === "ACTIVE" && !(mode === "production" && detail.dayEntryId) && (
            <div className="mt-3 space-y-2">
              {correctionOpen && (
                <Field label={t("Correction reason")}>
                  <input
                    maxLength={500}
                    className={inputStyle}
                    value={reason}
                    onChange={(e) => setReason(val(e))}
                  />
                </Field>
              )}
              <div className="flex flex-wrap gap-2">
                {mode === "expenses" && detail.sourceType === "MANUAL" && (
                  <button className={secondary} onClick={edit}>
                    {t("Edit")}
                  </button>
                )}
                {(mode !== "expenses" || detail.sourceType === "MANUAL") &&
                  !(mode === "production" && detail.dayEntryId) && (
                    <button
                      className={secondary + " text-red-700"}
                      disabled={busy}
                      onClick={() => {
                        if (!correctionOpen) {
                          setCorrectionOpen(true);
                          return;
                        }
                        cancel();
                      }}
                    >
                      {t("Cancel mistaken entry")}
                    </button>
                  )}
                {mode === "expenses" && detail.sourceType === "PURCHASE" && (
                  <Link to="/inventory?view=purchases" className={secondary}>
                    {t("View purchases")}
                  </Link>
                )}
              </div>
            </div>
          )}
        </ExpenseDetailsDialog>
      )}
      {detail && mode !== "expenses" && (
        <section className={panel}>
          <div className="flex justify-between">
            <h2 className="font-semibold">
              {t("Details")} #{detail.id}
            </h2>
            <button onClick={() => setDetail(null)} className={secondary}>
              {t("Close")}
            </button>
          </div>
          <p className="mt-2 font-medium">
            {detail.name || detail.supplierName || detail.productName || title} · {detail.status}
          </p>
          {detail.items?.map((l) => (
            <div key={l.id} className="mt-2 border-b py-2 text-sm">
              {l.itemName}: {l.baseQuantity} {l.baseUnit} · {money(l.lineTotalPaise)} ·{" "}
              {l.tracked ? t("Tracked") : t("Untracked")}
            </div>
          ))}
          {detail.ingredients?.map((l) => (
            <div key={l.id} className="mt-2 border-b py-2 text-sm">
              {l.ingredientName}: {l.consumedQuantity} {l.baseUnit} ·{" "}
              {money(l.consumptionCostPaise)}
            </div>
          ))}
          {mode === "production" && (
            <p className="mt-2">
              {t("Estimated revenue")}: {money(detail.estimatedRevenuePaise)} ·{" "}
              {t("Production cost")}: {money(detail.totalCostPaise)} · {t("Estimated profit")}:{" "}
              {money(detail.estimatedProfitPaise)}
            </p>
          )}
          {selectedExpense && (
            <div className="mt-3 space-y-3">
              <p>
                {t("Total Expenses")}: {money(selectedExpense.amountPaise)} · {t("Paid")}:{" "}
                {money(selectedExpense.paidPaise)} · {t("Outstanding")}:{" "}
                {money(selectedExpense.outstandingPaise)}
              </p>
              {selectedExpense.payments?.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-2 text-sm"
                >
                  <span>
                    {p.paymentDate || t("Unknown")} · {p.paymentMethod} · {money(p.amountPaise)} ·{" "}
                    {p.status}
                  </span>
                  {p.status === "POSTED" && selectedExpense.status === "ACTIVE" && (
                    <button className={secondary} disabled={busy} onClick={() => voidPayment(p.id)}>
                      {t("Void payment")}
                    </button>
                  )}
                </div>
              ))}
              {selectedExpense.status === "ACTIVE" && selectedExpense.outstandingPaise > 0 && (
                <div className="grid items-end gap-2 sm:grid-cols-4">
                  <Field label={t("Amount (₹)")}>
                    <input
                      type="number"
                      min=".01"
                      step=".01"
                      className={inputStyle}
                      value={payment.amount}
                      onChange={(e) => setPayment((p) => ({ ...p, amount: val(e) }))}
                    />
                  </Field>
                  <Field label={t("Payment method")}>
                    <select
                      className={inputStyle}
                      value={payment.method}
                      onChange={(e) => setPayment((p) => ({ ...p, method: val(e) }))}
                    >
                      {methods.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t("Date")}>
                    <input
                      type="date"
                      className={inputStyle}
                      value={payment.date}
                      onChange={(e) => setPayment((p) => ({ ...p, date: val(e) }))}
                    />
                  </Field>
                  <button className={btn} disabled={busy || !payment.amount} onClick={addPayment}>
                    {t("Record payment")}
                  </button>
                </div>
              )}
            </div>
          )}
          {detail.dayEntryId && (
            <Link className={secondary} to={`/day-entry?entry=${detail.dayEntryId}`}>
              {t("View linked day entry")}
            </Link>
          )}
          {detail.status === "ACTIVE" && !(mode === "production" && detail.dayEntryId) && (
            <div className="mt-3 space-y-2">
              <Field label={t("Correction reason")}>
                <input
                  maxLength={500}
                  className={inputStyle}
                  value={reason}
                  onChange={(e) => setReason(val(e))}
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                {mode === "expenses" && detail.sourceType === "MANUAL" && (
                  <button className={secondary} onClick={edit}>
                    {t("Edit")}
                  </button>
                )}
                {(mode !== "expenses" || detail.sourceType === "MANUAL") &&
                  !(mode === "production" && detail.dayEntryId) && (
                    <button
                      className={secondary + " text-red-700"}
                      disabled={busy || !reason.trim()}
                      onClick={cancel}
                    >
                      {t("Cancel mistaken entry")}
                    </button>
                  )}
                {mode === "expenses" && detail.sourceType === "PURCHASE" && (
                  <Link to="/inventory?view=purchases" className={secondary}>
                    {t("View purchases")}
                  </Link>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </section>
  );
}
