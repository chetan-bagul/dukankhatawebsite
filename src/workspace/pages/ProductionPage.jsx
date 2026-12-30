import { LoadingState } from "../features/inventory/InventoryUI";
// Inspect batch history and ingredient consumption for the selected period.

import useResource from "../features/inventory/useResource";
import { InlineCosting } from "../features/ingredients/IngredientCosting";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Factory,
  RefreshCw,
  Download,
  Search,
  Eye,
  IndianRupee,
  TrendingUp,
  Package,
  Coffee,
} from "lucide-react";
import { useBusiness } from "../context/businessContext";
import { useLocale } from "../i18n/locale";
import { operation } from "../features/operations/operationsApi";
import { Modal } from "../features/inventory/Controls";
import {
  inventoryPanel,
  inventoryField,
  inventorySecondary,
  inventoryPrimary,
  inventoryDanger,
  StatusBadge,
  IconTile,
} from "../features/inventory/InventoryUI";
import { downloadCsv, spreadsheetCsv } from "../lib/csv";
import {
  filterProduction,
  productionTotals,
  loadProduction,
  servings,
} from "../features/production/productionModel";

export default function ProductionPage() {
  const { businessId } = useBusiness();
  const { t, formatPaise, translateError } = useLocale();
  const [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState("");
  const [page, setPage] = useState(0),
    [revision, setRevision] = useState(0);
  const [detail, setDetail] = useState(null),
    [detailError, setDetailError] = useState(""),
    [busy, setBusy] = useState(false),
    [reason, setReason] = useState(""),
    [confirm, setConfirm] = useState(false);
  const lock = useRef(false),
    detailRequest = useRef(null);
  const money = (v) => (v == null ? t("Unknown") : formatPaise(Number(v)));
  const number = (v) => (v == null ? "—" : Number(v).toLocaleString());
  const message = (e) => translateError(e.response?.data?.message || e.message || "Request failed");

  // The date filters and refresh counter identify one request. useResource cancels
  // a previous request and hides its results when another shop or period is selected.
  const invalid = Boolean(from && to && from > to);
  const query = useMemo(
    () => ({ businessId, from, to, revision }),
    [businessId, from, to, revision],
  );
  const load = useMemo(() => {
    if (invalid) return null;
    return (signal) =>
      loadProduction(
        (path) => operation(query.businessId, path, undefined, "get", signal),
        query.from,
        query.to,
      );
  }, [invalid, query]);
  const { data: rows = [], loading = false, error: requestError } = useResource(load);
  const error = requestError?.response?.data?.message || requestError?.message;

  function refreshHistory() {
    setPage(0);
    setRevision((value) => value + 1);
  }
  useEffect(() => () => detailRequest.current?.abort(), []);
  const filtered = useMemo(() => filterProduction(rows, search, status), [rows, search, status]);
  const totals = useMemo(() => productionTotals(filtered), [filtered]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10)),
    current = Math.min(page, pageCount - 1),
    visible = filtered.slice(current * 10, current * 10 + 10);
  const ready = !loading && !error && !invalid;
  function reset() {
    setFrom("");
    setTo("");
    setSearch("");
    setStatus("");
    setPage(0);
  }
  async function show(id) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setDetailError("");
    setReason("");
    setConfirm(false);
    const controller = new AbortController();
    detailRequest.current = controller;
    try {
      const data = await operation(
        businessId,
        `production/${id}`,
        undefined,
        "get",
        controller.signal,
      );
      if (!controller.signal.aborted) setDetail(data);
    } catch (e) {
      if (!controller.signal.aborted) setDetailError(message(e));
    } finally {
      lock.current = false;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  async function cancel() {
    if (
      lock.current ||
      !detail ||
      detail.dayEntryId ||
      detail.status !== "ACTIVE" ||
      !reason.trim()
    )
      return;
    if (!window.confirm(t("Cancel mistaken entry?"))) return;
    lock.current = true;
    setBusy(true);
    setDetailError("");
    try {
      setDetail(
        await operation(businessId, `production/${detail.id}/cancel`, { reason: reason.trim() }),
      );
      setConfirm(false);
      setReason("");
      refreshHistory();
    } catch (e) {
      setDetailError(message(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function exportRows() {
    downloadCsv(
      "production.csv",
      spreadsheetCsv([
        [
          "ID",
          "Date",
          "Product",
          "Status",
          "Batches",
          "Batch unit",
          "Estimated servings",
          "Actual servings",
          "Cost (paise)",
          "Estimated revenue (paise)",
          "Estimated profit (paise)",
        ],
        ...filtered.map((r) => [
          r.id,
          r.productionDate,
          r.productName,
          r.status,
          r.batchCount,
          r.batchUnit,
          r.estimatedServings,
          r.actualServings,
          r.totalCostPaise,
          r.estimatedRevenuePaise,
          r.estimatedProfitPaise,
        ]),
      ]),
    );
  }
  const badge = (r) => (
    <StatusBadge tone={r.status === "ACTIVE" ? "green" : "neutral"}>{t(r.status)}</StatusBadge>
  );
  const view = (r) => (
    <button
      type="button"
      disabled={busy}
      className={inventorySecondary + " gap-2"}
      onClick={() => show(r.id)}
    >
      <Eye size={16} />
      {t("View")}
    </button>
  );
  const metric = (label, value, tone = "text-slate-900") => (
    <div className="min-w-0 rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{t(label)}</p>
      <p className={"mt-1 break-words font-semibold " + tone}>{value}</p>
    </div>
  );
  return (
    <section className="min-w-0 space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t("Production history")}</h2>
          <p className="text-sm text-slate-500">
            {t("Preview recipe costs and deduct tracked ingredients.")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={inventorySecondary} disabled={loading} onClick={refreshHistory}>
            <RefreshCw size={16} />
            {t("Refresh")}
          </button>
          <Link className={inventoryPrimary} to="/day-entry">
            {t("Day Entry")}
          </Link>
        </div>
      </header>
      <div className="grid grid-cols-2 gap-3 @min-[54rem]:grid-cols-5">
        {[
          ["Number of batches", totals.batches, Factory, "blue"],
          ["Total servings", totals.servings, Coffee, "blue"],
          ["Production cost", totals.cost, Package, "amber"],
          ["Estimated revenue", totals.revenue, IndianRupee, "blue"],
          [
            "Estimated profit",
            totals.profit,
            TrendingUp,
            totals.profit == null ? "neutral" : totals.profit < 0 ? "red" : "green",
          ],
        ].map(([label, value, Icon, tone], i) => (
          <article
            key={label}
            className={
              inventoryPanel + " p-3 " + (i === 4 ? "col-span-2 @min-[54rem]:col-span-1" : "")
            }
          >
            <IconTile icon={Icon} tone={tone} />
            <p className="mt-2 text-sm text-slate-500">{t(label)}</p>
            <p className="mt-1 break-words text-xl font-bold tabular-nums">
              {ready ? (i < 2 ? number(value) : money(value)) : "—"}
            </p>
          </article>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        {t("Active production only. Unknown costs are not treated as zero.")}
      </p>
      <section className={inventoryPanel + " space-y-4 p-3 sm:p-4"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">{t("Production history")}</h3>
          <button
            className={inventorySecondary}
            disabled={!ready || !filtered.length}
            onClick={exportRows}
          >
            <Download size={16} />
            {t("Export CSV")}
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 @min-[54rem]:grid-cols-4">
          <label className="min-w-0 text-sm font-medium">
            {t("Search")}
            <div className="relative mt-1">
              <Search className="absolute left-3 top-3 text-slate-400" size={18} />
              <input
                className={inventoryField + " pl-10"}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                placeholder={t("Product")}
              />
            </div>
          </label>
          {[
            ["From date", from, setFrom],
            ["To date", to, setTo],
          ].map(([label, value, set]) => (
            <label key={label} className="min-w-0 text-sm font-medium">
              {t(label)}
              <input
                type="date"
                className={inventoryField + " mt-1"}
                value={value}
                onChange={(e) => {
                  set(e.target.value);
                  setPage(0);
                }}
              />
            </label>
          ))}
          <label className="min-w-0 text-sm font-medium">
            {t("Status")}
            <select
              className={inventoryField + " mt-1"}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(0);
              }}
            >
              <option value="">{t("All")}</option>
              <option value="ACTIVE">{t("ACTIVE")}</option>
              <option value="CANCELLED">{t("CANCELLED")}</option>
            </select>
          </label>
        </div>
        <button className={inventorySecondary} onClick={reset}>
          {t("Reset filters")}
        </button>
        {invalid && (
          <p role="alert" className="text-red-700">
            {t("From date must not be after to date.")}
          </p>
        )}
        {error && (
          <p role="alert" className="text-red-700">
            {translateError(error)}
          </p>
        )}
        {detailError && !detail && (
          <p role="alert" className="text-red-700">
            {detailError}
          </p>
        )}
        {loading ? (
          <LoadingState label={t("Loading…")} rows={2} />
        ) : ready && !visible.length ? (
          <p className="py-6 text-center text-slate-500">{t("No records found")}</p>
        ) : null}
        {ready && visible.length > 0 && (
          <>
            <div className="hidden @min-[54rem]:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    {[
                      "Product",
                      "Number of batches",
                      "Total servings",
                      "Production cost",
                      "Estimated revenue",
                      "Estimated profit",
                      "Status",
                      "Details",
                    ].map((k) => (
                      <th className="break-words p-2" key={k}>
                        {t(k)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r.id} className="border-b border-slate-100">
                      <td className="break-words p-2 font-semibold">
                        {r.productName}
                        <p className="text-xs font-normal text-slate-500">{r.productionDate}</p>
                      </td>
                      <td className="break-words p-2">
                        {number(r.batchCount)} {r.batchUnit}
                      </td>
                      <td className="p-2">{number(servings(r))}</td>
                      <td className="break-words p-2">{money(r.totalCostPaise)}</td>
                      <td className="break-words p-2">{money(r.estimatedRevenuePaise)}</td>
                      <td className="break-words p-2">{money(r.estimatedProfitPaise)}</td>
                      <td className="p-2">{badge(r)}</td>
                      <td className="p-2">{view(r)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid gap-3 @min-[54rem]:hidden">
              {visible.map((r) => (
                <article key={r.id} className={inventoryPanel + " space-y-3 p-3"}>
                  <div className="flex items-start gap-2">
                    <IconTile icon={Factory} tone="blue" />
                    <div className="min-w-0 flex-1">
                      <h4 className="break-words font-semibold">{r.productName}</h4>
                      <p className="text-xs text-slate-500">{r.productionDate}</p>
                    </div>
                    {badge(r)}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {metric("Number of batches", `${number(r.batchCount)} ${r.batchUnit || ""}`)}
                    {metric("Total servings", number(servings(r)))}
                    {metric("Production cost", money(r.totalCostPaise))}
                    {metric("Estimated revenue", money(r.estimatedRevenuePaise))}
                    {metric(
                      "Estimated profit",
                      money(r.estimatedProfitPaise),
                      r.estimatedProfitPaise == null
                        ? "text-slate-600"
                        : r.estimatedProfitPaise < 0
                          ? "text-red-700"
                          : "text-green-700",
                    )}
                  </div>
                  <div className="flex justify-end">{view(r)}</div>
                </article>
              ))}
            </div>
          </>
        )}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            className={inventorySecondary}
            disabled={!ready || current === 0}
            onClick={() => setPage(current - 1)}
          >
            {t("Previous")}
          </button>
          <span className="text-sm">
            {current + 1} / {pageCount}
          </span>
          <button
            className={inventorySecondary}
            disabled={!ready || current + 1 >= pageCount}
            onClick={() => setPage(current + 1)}
          >
            {t("Next")}
          </button>
        </div>
      </section>
      {detail && (
        <Modal
          inventory
          title={detail.productName || t("Details")}
          subtitle={`${detail.productionDate} · #${detail.id}`}
          busy={busy}
          close={() => {
            setDetail(null);
            setDetailError("");
          }}
        >
          <div className="space-y-4">
            {badge(detail)}
            <div className="grid grid-cols-2 gap-2">
              {metric(
                "Number of batches",
                `${number(detail.batchCount)} ${detail.batchUnit || ""}`,
              )}
              {metric("Recipe version", number(detail.recipeVersion))}
              {metric("Estimated servings", number(detail.estimatedServings))}
              {metric("Actual servings", number(detail.actualServings))}
              {metric("Production cost", money(detail.totalCostPaise))}
              {metric("Estimated revenue", money(detail.estimatedRevenuePaise))}
              {metric("Estimated profit", money(detail.estimatedProfitPaise))}
              {metric("Known ingredient cost", money(detail.knownCostPaise))}
            </div>
            <p className="text-xs text-slate-500">
              {t("Estimated profit assumes all servings sell at the configured price.")}
            </p>
            <BatchCosts
              key={businessId + ":" + detail.id}
              {...{ detail, businessId, busy, setBusy, money, number }}
            />
            {detail.notes && (
              <p className="break-words text-sm">
                {t("Notes")}: {detail.notes}
              </p>
            )}
            {detail.cancellationReason && (
              <p className="break-words text-sm text-red-700">
                {t("Correction reason")}: {detail.cancellationReason}
              </p>
            )}
            {detailError && (
              <p role="alert" className="text-red-700">
                {detailError}
              </p>
            )}
            {detail.dayEntryId ? (
              <Link className={inventoryPrimary} to={`/day-entry?entry=${detail.dayEntryId}`}>
                {t("View linked day entry")}
              </Link>
            ) : (
              detail.status === "ACTIVE" && (
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  {confirm ? (
                    <>
                      <label className="block text-sm">
                        {t("Correction reason")}
                        <textarea
                          className={inventoryField + " mt-1"}
                          maxLength={500}
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                        />
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          className={inventorySecondary}
                          disabled={busy}
                          onClick={() => {
                            setConfirm(false);
                            setReason("");
                          }}
                        >
                          {t("Cancel")}
                        </button>
                        <button
                          className={inventoryDanger}
                          disabled={busy || !reason.trim()}
                          onClick={cancel}
                        >
                          {t("Cancel mistaken entry")}
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      className={inventoryDanger}
                      disabled={busy}
                      onClick={() => setConfirm(true)}
                    >
                      {t("Cancel mistaken entry")}
                    </button>
                  )}
                </div>
              )
            )}
          </div>
        </Modal>
      )}
    </section>
  );
}

// Keep original amounts. Only fill gaps in a separate, read-only estimate.
// Keep ingredient cost details with the selected batch so the list can stay compact.
function BatchCosts({ detail, businessId, busy, setBusy, money, number }) {
  const { t } = useLocale();
  const lines = detail.ingredients ?? [];
  const [overrides, setOverrides] = useState({});
  const ids = [
    ...new Set(
      lines
        .filter((l) => l.consumptionCostPaise == null && l.ingredientId)
        .map((l) => l.ingredientId),
    ),
  ].join(",");
  const [rates, setRates] = useState(null);
  useEffect(() => {
    if (!ids) return;
    const controller = new AbortController();
    Promise.all(
      ids.split(",").map(async (id) => {
        try {
          return [
            id,
            await operation(
              businessId,
              "ingredient-costs/" + id,
              undefined,
              "get",
              controller.signal,
            ),
          ];
        } catch {
          return [id, null];
        }
      }),
    ).then((entries) => {
      if (!controller.signal.aborted) setRates(Object.fromEntries(entries));
    });
    return () => controller.abort();
  }, [businessId, ids]);

  if (!lines.length) return <p>{t("No records found")}</p>;
  const amounts = lines.map((line) => {
    if (line.consumptionCostPaise != null) return Number(line.consumptionCostPaise);
    const record = overrides[line.ingredientId] ?? rates?.[line.ingredientId];
    const rate = record?.ratePerBaseUnit;
    if (
      !record?.active ||
      record.baseUnit !== line.baseUnit ||
      rate == null ||
      rate === "" ||
      !Number.isFinite(Number(rate)) ||
      rate < 0 ||
      !(line.consumedQuantity > 0)
    )
      return null;
    return Math.round((Number(line.consumedQuantity) * Number(rate) + 1e-9) * 100);
  });
  const complete = amounts.every((value) => value != null && Number.isSafeInteger(value));
  const total = detail.totalCostPaise ?? (complete ? amounts.reduce((sum, n) => sum + n, 0) : null);
  const sales = detail.estimatedRevenuePaise;
  const profit =
    detail.estimatedProfitPaise ?? (total != null && sales != null ? sales - total : null);
  const count = servings(detail);
  const metric = (key, value) => (
    <div className="flex flex-wrap justify-between gap-2 border-b border-blue-100 py-2 last:border-0">
      <span>{t(key)}</span>
      <strong>{value}</strong>
    </div>
  );
  return (
    <>
      <section className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-slate-900">
        <h3 className="font-bold text-brand-800">{t("Production preview")}</h3>
        {ids && (
          <p className="my-2 text-slate-700">
            {t("Only missing costs use current prices. Recorded values above stay unchanged.")}
          </p>
        )}
        {ids && !rates ? (
          <LoadingState label={t("Loading…")} rows={2} />
        ) : (
          <div aria-live="polite">
            {metric("Total production cost", money(total))}
            {metric(
              "Cost per serving",
              money(count > 0 && total != null ? Math.round(total / count) : null),
            )}
            {metric("Estimated profit", money(profit))}
            {metric(
              "Profit per serving",
              money(count > 0 && profit != null ? Math.round(profit / count) : null),
            )}
            {metric(
              "Profit margin",
              profit != null && sales > 0
                ? number(Math.round((profit * 10000) / sales) / 100) + "%"
                : "—",
            )}
          </div>
        )}
      </section>
      <h3 className="font-bold">{t("Ingredient consumption")}</h3>
      {lines.map((line, i) => (
        <section
          key={line.id}
          className="rounded-xl border border-slate-200 p-3 text-sm [overflow-wrap:anywhere]"
        >
          <div className="flex flex-wrap justify-between gap-2">
            <strong>{line.ingredientName}</strong>
            <StatusBadge tone={line.tracked ? "green" : "neutral"}>
              {t(line.tracked ? "Tracked" : "Untracked")}
            </StatusBadge>
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2">
            <span>
              {number(line.consumedQuantity)} {line.baseUnit}
            </span>
            <strong>{money(line.consumptionCostPaise)}</strong>
          </div>
          {line.consumptionCostPaise == null &&
            amounts[i] != null &&
            metric("At current price", money(amounts[i]))}
          <InlineCosting
            id={line.ingredientId}
            name={line.ingredientName}
            businessId={businessId}
            disabled={busy}
            setBusy={setBusy}
            onSaved={(record) => setOverrides((prev) => ({ ...prev, [line.ingredientId]: record }))}
          />
        </section>
      ))}
    </>
  );
}
