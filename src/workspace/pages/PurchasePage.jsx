// Connect the purchase list and entry dialogs to the selected business.

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useBusiness } from "../context/businessContext";
import { useSession } from "../context/sessionContext";
import { useLocale } from "../i18n/locale";
import { operation } from "../features/operations/operationsApi";
import { today } from "../lib/reportDates";
import { primaryButton } from "../components/formStyles";
import { downloadCsv, spreadsheetCsv } from "../lib/csv";
import useResource from "../features/inventory/useResource";
import {
  newPurchase,
  buildPurchase,
  purchasePaymentStatus,
  purchasePendingKey,
} from "../features/purchases/purchaseModel";
import {
  purchasePage,
  purchaseMetrics,
  loadPurchaseRange,
  filterPurchaseRange,
} from "../features/purchases/purchaseQueries";
import PurchaseDialog from "../features/purchases/PurchaseDialog";
import PurchaseForm from "../features/purchases/PurchaseForm";
import PendingReview from "../components/PendingReview";
import { reservePending, shouldClearRejected, requireSavedRecord } from "../lib/transactionSafety";
import PurchaseDetails from "../features/purchases/PurchaseDetails";
import SuccessToast from "../features/purchases/SuccessToast";

import PurchaseHistory, { PurchaseSummary } from "../features/purchases/PurchaseHistory";

const readPending = (key) => {
  try {
    const value = JSON.parse(sessionStorage.getItem(key) || "null");
    return value === null || (value?.requestId && Array.isArray(value.items)) ? value : { invalid: true };
  } catch {
    return { invalid: true };
  }
};
export default function PurchasePage({ embedded = false }) {
  const { businessId, selectedBusiness } = useBusiness(),
    { profile } = useSession();
  return (
    <Purchases
      key={`${profile.id}:${businessId}`}
      businessId={businessId}
      business={selectedBusiness}
      owner={profile.id}
      embedded={embedded}
    />
  );
}
function Purchases({ businessId, business, owner, embedded }) {
  const { t, formatPaise, translateError } = useLocale();
  const [params, setParams] = useSearchParams();
  const formOpen = params.get("add") === "1";
  const detailId =
    !formOpen && /^\d+$/.test(params.get("purchaseId") || "") ? params.get("purchaseId") : null;
  const [form, setForm] = useState(() => newPurchase(today()));
  const key = purchasePendingKey(owner, businessId);
  const [pending, setPending] = useState(() => readPending(key));
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(null);
  const [page, setPage] = useState(0),
    [filters, setFilters] = useState({ from: "", to: "" }),
    [revision, setRevision] = useState(0),
    [catalogRevision, setCatalogRevision] = useState(0),
    [detailRevision, setDetailRevision] = useState(0);
  const flight = useRef(false),
    active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const invalid = !!(filters.from && filters.to && filters.from > filters.to);
  const { from, to } = filters;
  const filtering = Boolean(filters.status || filters.search?.trim());
  const requestedPage = filtering ? 0 : page;
  const loadPage = useCallback(
    (signal) => {
      void revision;
      const get = (path) => operation(businessId, path, undefined, "get", signal);
      return filtering
        ? loadPurchaseRange(get, { from, to }, signal)
        : purchasePage(get, requestedPage, { from, to });
    },
    [businessId, requestedPage, filtering, from, to, revision],
  );
  const loadMetrics = useCallback(
    async (signal) => {
      void revision;
      return purchaseMetrics(
        (path) => operation(businessId, path, undefined, "get", signal),
        today(),
      );
    },
    [businessId, revision],
  );
  const loadCatalog = useCallback(
    (signal) => {
      void catalogRevision;
      return operation(businessId, "purchases/catalog", undefined, "get", signal);
    },
    [businessId, catalogRevision],
  );
  const loadDetail = useCallback(
    (signal) => {
      void detailRevision;
      return operation(businessId, "purchases/" + detailId, undefined, "get", signal);
    },
    [businessId, detailId, detailRevision],
  );
  const source = useResource(invalid ? null : loadPage),
    metrics = useResource(loadMetrics),
    catalog = useResource(formOpen ? loadCatalog : null),
    detail = useResource(detailId ? loadDetail : null);
  const history =
    filtering && source.data ? { data: filterPurchaseRange(source.data, filters, page) } : source;
  const dismiss = useCallback(() => setNotice(null), []);
  const refresh = () => setRevision((n) => n + 1);
  const close = () => {
    if (flight.current) return;
    setError("");
    setParams((p) => {
      const next = new URLSearchParams(p);
      next.delete("add");
      next.delete("purchaseId");
      return next;
    });
  };
  const open = () => {
    setError("");
    setParams({ view: "purchases", add: "1" });
  };
  const openDetail = (id) => {
    setError("");
    setParams({ view: "purchases", purchaseId: String(id) });
  };
  function changeFilter(k, value) {
    setPage(0);
    setFilters((f) => ({ ...f, [k]: value }));
  }
  function resetFilters() {
    setPage(0);
    setFilters({ from: "", to: "" });
  }
  const money = (v) => (v == null ? "—" : formatPaise(Number(v)));
  async function post(payload) {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setError("");
    setNotice(null);
    let replaying = true;
    try {
      // Reserve exact idempotency payload before the HTTP call. Fail closed if storage is unavailable.
      replaying = reservePending(sessionStorage, key, payload);
      setPending(payload);
      const saved = await operation(businessId, "purchases", payload);
      requireSavedRecord(saved);
      try {
        sessionStorage.removeItem(key);
      } catch {
        /* exact request may safely replay */
      }
      if (!active.current) return;
      setPending(null);
      setForm(newPurchase(today()));
      setPage(0);
      setFilters({ from: "", to: "" });
      setParams({ view: "purchases" });
      setRevision((n) => n + 1);
      setCatalogRevision((n) => n + 1);
      setNotice({ id: saved.id });
    } catch (e) {
      if (shouldClearRejected(e.response?.status, replaying)) {
        try {
          sessionStorage.removeItem(key);
        } catch {
          /* safe replay */
        }
        if (active.current) setPending(null);
      }
      if (active.current) setError(translateError(e.response?.data?.message || e.message));
    } finally {
      flight.current = false;
      if (active.current) setBusy(false);
    }
  }
  function save(e) {
    e.preventDefault();
    if (flight.current || pending || !catalog.data) return;
    try {
      const payload = buildPurchase(form, catalog.data, crypto.randomUUID(), crypto.randomUUID());
      post(payload);
    } catch (e) {
      setError(translateError(e.message));
    }
  }
  // Reuse the pending payload so a connection failure does not create a new purchase ID.
  function retry() {
    if (pending?.requestId && !pending.invalid) post(pending);
  }
  const exportPage = () =>
    downloadCsv(
      "purchase-page-" + (page + 1) + ".csv",
      spreadsheetCsv([
        ["ID", "Date", "Supplier", "Items", "Status", "Total INR", "Paid INR"],
        ...(history.data?.content || []).map((row) => [
          row.id,
          row.purchaseDate,
          row.supplierName || "",
          row.detail?.items?.map((l) => l.itemName).join(", ") || "",
          purchasePaymentStatus(row),
          Number(row.totalPaise) / 100,
          Number(row.paidPaise ?? 0) / 100,
        ]),
      ]),
    );
  return (
    <section
      className={
        embedded
          ? "@container min-w-0 space-y-5"
          : "@container mx-auto max-w-[100rem] space-y-5 p-4 lg:p-6"
      }
    >
      <SuccessToast notice={notice} dismiss={dismiss} />
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {embedded ? (
            <h2 className="text-xl font-bold tracking-tight">{t("Purchases")}</h2>
          ) : (
            <>
              <p className="text-sm font-medium text-brand-600">{business.name}</p>
              <h1 className="text-3xl font-bold tracking-tight">{t("Purchases")}</h1>
            </>
          )}
          <p className="mt-1 text-sm text-slate-500">
            {t("Record supplier purchases and update inventory.")}
          </p>
        </div>
        {!embedded && (
          <button className={primaryButton + " min-h-11"} onClick={open}>
            <Plus size={17} />
            {t("Add Purchase")}
          </button>
        )}
      </header>
      {pending && !formOpen && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
          <p>
            {t(
              "A previous purchase save has an unknown result. Retry the same purchase before adding another.",
            )}
          </p>
          <button type="button" className={primaryButton + " mt-2"} disabled={busy || pending.invalid} onClick={retry}>
            {t("Retry pending save")}
          </button>
          <PendingReview disabled={busy} onConfirmed={() => {
            try { sessionStorage.removeItem(key); setPending(null); setRevision((n) => n + 1); }
            catch (e) { setError(translateError(e.message)); }
          }} />
        </div>
      )}
      {error && !formOpen && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <PurchaseSummary metrics={metrics} money={money} refresh={refresh} />
      <PurchaseHistory
        {...{
          history,
          filters,
          changeFilter,
          resetFilters,
          invalid,
          refresh,
          open,
          openDetail,
          exportPage,
          money,
          page,
          setPage,
        }}
      />
      {formOpen && (
        <PurchaseDialog title={t("Add Purchase")} close={close} busy={busy}>
          <PurchaseForm
            business={business}
            catalog={catalog.data}
            catalogLoading={catalog.loading}
            catalogError={catalog.error}
            reloadCatalog={() => setCatalogRevision((n) => n + 1)}
            form={form}
            setForm={setForm}
            submit={save}
            busy={busy}
            pending={pending}
            error={error}
            close={close}
            retry={retry}
          />
        </PurchaseDialog>
      )}
      {detailId && (
        <PurchaseDetails
          key={detailId}
          businessId={businessId}
          detail={detail.data}
          loading={detail.loading}
          error={detail.error}
          close={close}
          refresh={refresh}
          reload={() => setDetailRevision((n) => n + 1)}
        />
      )}
    </section>
  );
}
