// Coordinate stock data, filters, item selection and movement history for one shop.

import MovementList from "./MovementList";
import { movementChange } from "./movementChange";
import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Boxes,
  Settings2,
  Package,
  ShoppingCart,
  CircleAlert,
  History,
  IndianRupee,
  PackageOpen,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Search,
  Store,
} from "lucide-react";
import { useLocale } from "../../i18n/locale";
import {
  inventoryPanel,
  inventoryPrimary,
  inventorySecondary,
  inventorySoft,
  inventoryField,
  StatusBadge,
  IconTile,
  Metric,
  ActionButton,
  Feedback,
  EmptyState,
  LoadingState,
} from "./InventoryUI";
import Pagination from "../../components/Pagination";
import { inventoryApi, movements, units } from "./inventoryService";
import { Input, Modal, Select } from "./Controls";
import StockEditor from "./StockEditor";
import useResource from "./useResource";
import { searchInventory } from "./inventorySearch";

const defaults = {
  type: "",
  status: "",
  sort: "id ASC",
  movement: "",
  start: "",
  end: "",
  search: "",
  size: 10,
  page: 0,
};
const panel = inventoryPanel;

export default function Inventory({
  business,
  initialStatus = "",
  initialView = "stock",
  embedded = false,
  controlledHistory,
  onNavigateHistory,
  renderHeader,
}) {
  const { t, formatRupees: money, formatNumber: number, language } = useLocale();
  const [api, setApi] = useState(() => inventoryApi(business.id));
  const [query, setQuery] = useState(() => ({ ...defaults, status: initialStatus }));
  const [searchText, setSearchText] = useState("");
  const [localHistory, setHistory] = useState(() => (initialView === "history" ? {} : null));
  const controlled = typeof onNavigateHistory === "function";
  const controlledId = controlledHistory?.id;
  const controlledName = controlledHistory?.name;
  const history = useMemo(
    () =>
      controlled
        ? initialView === "history"
          ? controlledId
            ? { id: controlledId, name: controlledName }
            : {}
          : null
        : localHistory,
    [controlled, initialView, controlledId, controlledName, localHistory],
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [itemDetail, setItemDetail] = useState(null);
  const [managedItem, setManagedItem] = useState(null);
  const [editor, setEditor] = useState(null);
  const [detail, setDetail] = useState(null);
  const [notice, setNotice] = useState("");

  // Reset view-specific filters before rendering a different URL selection.
  // This retains the existing reset behavior without fetching with stale filters.
  const scope = JSON.stringify([controlled, initialView, initialStatus, controlledId]);
  const [previousScope, setPreviousScope] = useState(scope);
  if (scope !== previousScope) {
    setPreviousScope(scope);
    if (controlled) {
      setQuery({ ...defaults, status: initialView === "stock" ? initialStatus : "" });
      setSearchText("");
      setDetail(null);
      setItemDetail(null);
      setManagedItem(null);
    }
  }
  const reload = () => setApi(inventoryApi(business.id));
  const change = (values) => setQuery((old) => ({ ...old, page: 0, ...values }));
  function switchView(target) {
    setQuery(defaults);
    setSearchText("");
    if (controlled) onNavigateHistory(target);
    else setHistory(target);
    setNotice("");
  }
  const activeFilters = [query.movement, query.start, query.end].filter(Boolean).length;
  const invalid = history && query.end && query.start > query.end;
  const summary = useResource(useCallback((signal) => api.summary(signal), [api]));
  const loader = useCallback(
    (signal) => {
      const { type, status, sort, movement, start, end, size, page, search } = query;
      const paging = { page, size };
      if (history)
        return api.history(
          {
            ...paging,
            inventoryItemId: history.id,
            movementType: movement || undefined,
            startDate: start || undefined,
            endDate: end || undefined,
          },
          signal,
        );
      const [sortBy, sortDirection] = sort.split(" ");
      const params = { ...paging, itemType: type || undefined, sortBy, sortDirection };
      const fetchPage = status === "low" ? api.lowStock : api.items;
      return searchInventory(
        fetchPage,
        { ...params, outOfStockOnly: status === "out" },
        search,
        signal,
      );
    },
    [api, history, query],
  );
  const { data, loading, error } = useResource(invalid ? null : loader);
  const movement = useResource(
    useMemo(() => (detail ? (signal) => api.movement(detail, signal) : null), [api, detail]),
  );
  const itemResource = useResource(
    useMemo(
      () => (itemDetail ? (signal) => api.item(itemDetail, signal) : null),
      [api, itemDetail],
    ),
  );
  const recent = useResource(
    useMemo(
      () =>
        itemDetail
          ? (signal) => api.history({ inventoryItemId: itemDetail, page: 0, size: 5 }, signal)
          : null,
      [api, itemDetail],
    ),
  );
  const cards = [
    ["Tracked items", "totalInventoryItems", Boxes, ""],
    ["Inventory value", "totalInventoryValue", IndianRupee, null],
    ["Low stock", "lowStockItems", CircleAlert, "low"],
    ["Out of stock", "outOfStockItems", PackageOpen, "out"],
  ];
  const options = (list) => list.map(([key, label]) => [key, t(label)]);
  const tab = (active) => (active ? inventorySoft : inventorySecondary);
  const when = (date) =>
    new Date(date).toLocaleString(language + "-IN", { dateStyle: "medium", timeStyle: "short" });
  // The list, alert cards and history all use the original query and API loaders.
  const statusOf = (row) =>
    !row.active
      ? "Archived"
      : !row.inventoryTrackingEnabled
        ? "Paused"
        : row.outOfStock
          ? "Out of stock"
          : row.lowStock
            ? "Low stock"
            : "In stock";
  const statusTone = (state) =>
    state === "Out of stock"
      ? "red"
      : state === "Low stock"
        ? "amber"
        : state === "In stock"
          ? "green"
          : "neutral";
  const needsPurchase = (row) =>
    row.active && row.inventoryTrackingEnabled && (row.lowStock || row.outOfStock);
  const filteredAlerts = !history && Boolean(query.status);
  const stockRows = !history ? data?.content || [] : [];

  function changeStatus(status) {
    if (controlled && history) onNavigateHistory(null, status);
    else switchView(null);
    setQuery({ ...defaults, status });
  }

  function rowName(row) {
    const state = statusOf(row);
    return (
      <div className="flex min-w-0 items-start gap-3">
        <IconTile icon={Package} />
        <div className="min-w-0 flex-1">
          <h3 className="break-words font-semibold text-slate-950">{row.itemName}</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {t(row.ingredientId ? "Ingredient" : "Product")}
          </p>
          <div className="mt-1.5">
            <StatusBadge tone={statusTone(state)}>{t(state)}</StatusBadge>
          </div>
        </div>
      </div>
    );
  }

  function rowActions(row) {
    return (
      <div className="grid grid-cols-2 gap-2 @min-[52rem]:flex @min-[52rem]:flex-wrap @min-[52rem]:justify-end">
        <button type="button" className={inventorySecondary} onClick={() => setItemDetail(row.id)}>
          {t("Details")}
        </button>
        <button type="button" className={inventorySoft} onClick={() => setManagedItem(row)}>
          <Settings2 size={16} aria-hidden="true" className="shrink-0" />
          {t("Manage")}
        </button>
        {filteredAlerts && needsPurchase(row) && (
          <Link className={inventoryPrimary + " col-span-2"} to="/inventory?view=purchases">
            <ShoppingCart size={16} aria-hidden="true" className="shrink-0" />
            {t("Add Purchase")}
          </Link>
        )}
      </div>
    );
  }

  return (
    <section
      className={
        embedded
          ? "@container min-w-0 space-y-4 text-slate-800"
          : "@container mx-auto min-h-full min-w-0 max-w-[100rem] space-y-4 bg-slate-50 px-3 py-4 text-slate-800 sm:px-5"
      }
    >
      {renderHeader ? (
        renderHeader({ reload, setup: () => setEditor({ mode: "setup" }) })
      ) : (
        <header className="flex flex-wrap items-end justify-between gap-3">
          {!embedded && (
            <div className="min-w-0">
              <p className="mb-1 flex items-center gap-2 break-words text-sm font-semibold text-brand-600">
                <Store size={16} aria-hidden="true" className="shrink-0" />
                {business.name}
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                {t("Inventory Management")}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {t("Monitor ingredients, products and available stock.")}
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={inventorySecondary} onClick={reload}>
              <RefreshCw size={16} aria-hidden="true" />
              {t("Refresh")}
            </button>
            <button
              type="button"
              className={inventorySecondary}
              onClick={() => setEditor({ mode: "setup" })}
            >
              <Plus size={17} aria-hidden="true" />
              {t("Set up stock")}
            </button>
            <button
              type="button"
              className={inventoryPrimary}
              onClick={() => setEditor({ mode: "adjust" })}
            >
              <SlidersHorizontal size={17} aria-hidden="true" />
              {t("Stock adjustments")}
            </button>
          </div>
        </header>
      )}

      {notice && <Feedback>{t(notice)}</Feedback>}

      <div>
        <div
          className="grid grid-cols-2 gap-2 @min-[52rem]:grid-cols-4 @min-[52rem]:gap-3"
          aria-busy={summary.loading || false}
        >
          {cards.map(([title, key, Icon, status]) => {
            const value = summary.data?.[key];
            const selected = status !== null && !history && !query.type && query.status === status;
            const tone =
              status === "out"
                ? "red"
                : status === "low"
                  ? "amber"
                  : status === null
                    ? "green"
                    : "blue";
            const content = (
              <>
                <span className={history ? "row-span-2 hidden @min-[64rem]:block" : ""}>
                  <IconTile icon={Icon} tone={tone} />
                </span>
                <span
                  className={
                    (history ? "" : "mt-3 ") +
                    "block text-sm font-medium leading-snug text-slate-600"
                  }
                >
                  {t(title)}
                </span>
                <strong
                  className={
                    "mt-1 block break-words text-xl font-bold tabular-nums leading-tight @min-[52rem]:text-2xl " +
                    (status === "out"
                      ? "text-red-700"
                      : status === "low"
                        ? "text-amber-800"
                        : "text-slate-950")
                  }
                >
                  {value == null ? "—" : status === null ? money(value) : number(value)}
                </strong>
              </>
            );
            const style =
              panel +
              (history
                ? " grid content-center items-center gap-x-3 p-3 text-left @min-[64rem]:grid-cols-[auto_minmax(0,1fr)]"
                : " p-3 text-left @min-[52rem]:p-4");
            return status === null ? (
              <div className={style} key={key}>
                {content}
              </div>
            ) : (
              <button
                type="button"
                key={key}
                aria-pressed={selected}
                className={
                  style +
                  " hover:border-brand-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 " +
                  (selected ? "ring-2 ring-brand-600" : "")
                }
                onClick={() => changeStatus(status)}
              >
                {content}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs leading-5 text-slate-500">
          {t("Totals exclude paused and archived items. Low stock includes zero balances.")}
        </p>
      </div>

      <div className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          {renderHeader ? (
            <h2 className="text-lg font-semibold text-slate-950">
              {t(history ? "Movement history" : filteredAlerts ? "Inventory alerts" : "Stock list")}
            </h2>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={!history}
                className={tab(!history)}
                onClick={() => switchView(null)}
              >
                {t("Stock list")}
              </button>
              <button
                type="button"
                aria-pressed={Boolean(history)}
                className={tab(history)}
                onClick={() => switchView({})}
              >
                <History size={16} aria-hidden="true" />
                {t("Movement history")}
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {history && (
              <button
                type="button"
                className={filtersOpen ? inventorySoft : inventorySecondary}
                aria-expanded={filtersOpen}
                aria-controls="inventory-filters"
                onClick={() => setFiltersOpen((value) => !value)}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                {t("Filters")}
                {activeFilters > 0 && (
                  <span className="rounded-full bg-brand-600 px-2 text-white">
                    {number(activeFilters)}
                  </span>
                )}
              </button>
            )}
            {renderHeader && (
              <button
                type="button"
                className={inventorySecondary}
                onClick={() => setEditor({ mode: "adjust" })}
              >
                <Settings2 size={17} aria-hidden="true" className="shrink-0" />
                {t("Stock adjustments")}
              </button>
            )}
          </div>
        </div>

        <div
          hidden={!!history && !history.id && !filtersOpen && !activeFilters}
          className="space-y-3 border-b border-slate-100 p-3 sm:p-4"
        >
          {history?.id && (
            <p className="flex flex-wrap items-center gap-2 break-words font-semibold">
              {history.name}
              <button type="button" onClick={() => switchView({})} className={inventorySoft}>
                {t("All items")}
              </button>
            </p>
          )}
          {!history && (
            <>
              {filteredAlerts && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-2">
                  {[
                    ["low", "Low stock"],
                    ["out", "Out of stock"],
                  ].map(([status, label]) => (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={query.status === status}
                      className={tab(query.status === status)}
                      onClick={() => change({ status })}
                    >
                      {t(label)}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={inventorySecondary}
                    onClick={() => changeStatus("")}
                  >
                    {t("All stock")}
                  </button>
                </div>
              )}
              <nav className="flex flex-wrap gap-2" aria-label={t("Stock filters")}>
                {[
                  ["All stock", "", ""],
                  ["Ingredients", "INGREDIENT", ""],
                  ["Products", "PRODUCT", ""],
                ].map(([label, type, status]) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={query.type === type && query.status === status}
                    onClick={() => change({ type, status })}
                    className={tab(query.type === type && query.status === status)}
                  >
                    {t(label)}
                  </button>
                ))}
              </nav>
              <form
                className="flex flex-wrap items-end gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  change({ search: searchText.trim() });
                }}
              >
                <label className="grid min-w-0 flex-[1_1_10rem] gap-1.5 text-sm font-medium text-slate-700">
                  {t("Search stock items")}
                  <span className="relative block">
                    <Search
                      size={18}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="search"
                      className={inventoryField + " pl-9"}
                      placeholder={t("Search by item name")}
                      value={searchText}
                      onChange={(event) => setSearchText(event.target.value)}
                    />
                  </span>
                </label>
                <button className={inventorySecondary} type="submit">
                  {t("Search")}
                </button>
                {query.search && (
                  <button
                    className={inventorySecondary}
                    type="button"
                    onClick={() => {
                      setSearchText("");
                      change({ search: "" });
                    }}
                  >
                    {t("Clear search")}
                  </button>
                )}
                <button
                  type="button"
                  className={inventorySecondary}
                  aria-expanded={filtersOpen}
                  aria-controls="inventory-filters"
                  onClick={() => setFiltersOpen((value) => !value)}
                >
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  {t("Filters")}
                </button>
              </form>
            </>
          )}
          {history && activeFilters > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
              {query.movement && (
                <span className="rounded-lg bg-brand-50 px-3 py-2 text-brand-800">
                  {t(movements[query.movement])}
                </span>
              )}
              {query.start && (
                <span>
                  {t("Start date")} · {query.start}
                </span>
              )}
              {query.end && (
                <span>
                  {t("End date")} · {query.end}
                </span>
              )}
              <button
                type="button"
                className={inventorySoft}
                onClick={() => change({ movement: "", start: "", end: "" })}
              >
                {t("Clear filters")}
              </button>
            </div>
          )}
          <div
            id="inventory-filters"
            className={
              (filtersOpen ? "grid" : "hidden") +
              " gap-3 rounded-lg bg-slate-50 p-3 @min-[30rem]:grid-cols-2 " +
              (history ? "@min-[52rem]:grid-cols-4" : "@min-[52rem]:grid-cols-3")
            }
          >
            {history ? (
              <>
                <Select
                  label="Movement"
                  options={options([["", "All movements"], ...Object.entries(movements)])}
                  value={query.movement}
                  change={(movement) => change({ movement })}
                />
                <Input
                  label={t("Start date")}
                  type="date"
                  value={query.start}
                  change={(start) => change({ start })}
                />
                <Input
                  label={t("End date")}
                  type="date"
                  value={query.end}
                  change={(end) => change({ end })}
                />
              </>
            ) : (
              <>
                <Select
                  label="Stock level"
                  options={options([
                    ["", "All levels"],
                    ["low", "Low stock"],
                    ["out", "Out of stock"],
                  ])}
                  value={query.status}
                  change={(status) => change({ status })}
                />
                <Select
                  label="Sort by"
                  options={options([
                    ["id ASC", "Oldest first"],
                    ["id DESC", "Newest first"],
                    ["updatedAt DESC", "Recently updated"],
                    ["currentQuantity ASC", "Quantity ↑"],
                    ["currentQuantity DESC", "Quantity ↓"],
                  ])}
                  value={query.sort}
                  change={(sort) => change({ sort })}
                />
              </>
            )}
            <Select
              label="Rows per page"
              options={[5, 10, 25, 50].map((n) => [n, number(n)])}
              value={query.size}
              change={(size) => change({ size: Number(size) })}
            />
          </div>
        </div>

        {invalid && (
          <div className="p-4">
            <Feedback error>{t("Check the date range.")}</Feedback>
          </div>
        )}
        {(error || summary.error) && (
          <div className="p-4">
            <Feedback error>
              {t("Could not load stock.")}{" "}
              <button type="button" className="font-semibold underline" onClick={reload}>
                {t("Retry")}
              </button>
            </Feedback>
          </div>
        )}
        {loading && <LoadingState label={t("Loading…")} />}
        {data?.content.length === 0 && (
          <EmptyState
            action={
              <button type="button" className={inventorySecondary} onClick={() => switchView(null)}>
                {t("All items")}
              </button>
            }
          >
            {t(
              history
                ? "No movements found."
                : query.search
                  ? "No matching stock items."
                  : "No stock records found.",
            )}
          </EmptyState>
        )}

        {!!stockRows.length && (
          <>
            <div className="hidden @min-[52rem]:block">
              <table className="w-full table-fixed text-left text-sm">
                <colgroup>
                  <col className="w-[29%]" />
                  <col className="w-[17%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[24%]" />
                </colgroup>
                <thead className="border-b border-slate-100 bg-slate-50 text-slate-600">
                  <tr>
                    {["Item name", "On hand", "Average cost", "Value", "Action"].map(
                      (label, index) => (
                        <th
                          scope="col"
                          key={label}
                          className={
                            "break-words px-3 py-3 font-semibold " +
                            (index === 4 ? "text-right" : "")
                          }
                        >
                          {t(label)}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockRows.map((row) => {
                    const unit = t(units[row.baseUnit]);
                    return (
                      <tr key={row.id} className="align-middle">
                        <td className="px-3 py-4">{rowName(row)}</td>
                        <td className="break-words px-3 py-4 font-semibold tabular-nums">
                          {number(row.currentQuantity)} {unit}
                          {filteredAlerts && row.minimumStockLevel != null && (
                            <p className="mt-1 text-xs font-normal text-slate-500">
                              {t("Minimum")} · {number(row.minimumStockLevel)} {unit}
                            </p>
                          )}
                        </td>
                        <td className="break-words px-3 py-4 tabular-nums">
                          {money(row.averageUnitCost)}/{unit}
                        </td>
                        <td className="break-words px-3 py-4 font-semibold tabular-nums">
                          {money(row.inventoryValue)}
                        </td>
                        <td className="px-3 py-4">{rowActions(row)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="grid gap-3 p-3 @min-[52rem]:hidden">
              {stockRows.map((row) => {
                const unit = t(units[row.baseUnit]);
                return (
                  <article key={row.id} className={panel + " p-3 sm:p-4"}>
                    {rowName(row)}
                    <dl className="my-3 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 @min-[22rem]:grid-cols-3">
                      <Metric
                        label={t("On hand")}
                        value={number(row.currentQuantity) + " " + unit}
                      />
                      <Metric
                        label={t("Average cost")}
                        value={money(row.averageUnitCost) + "/" + unit}
                      />
                      <Metric label={t("Value")} value={money(row.inventoryValue)} />
                      {filteredAlerts && row.minimumStockLevel != null && (
                        <Metric
                          label={t("Minimum")}
                          value={number(row.minimumStockLevel) + " " + unit}
                        />
                      )}
                    </dl>
                    {rowActions(row)}
                  </article>
                );
              })}
            </div>
          </>
        )}

        {history && !!data?.content.length && (
          <MovementList rows={data.content} when={when} onDetails={setDetail} />
        )}
        {data && (
          <Pagination
            label={t("Inventory")}
            pagination={{
              page: data.page + 1,
              pageCount: data.totalPages,
              start: data.page * data.size,
              end: data.page * data.size + data.content.length,
              total: data.totalElements,
              setPage: (page) => change({ page: page - 1 }),
            }}
          />
        )}
      </div>

      {managedItem && (
        <Modal
          inventory
          title={t("Manage stock")}
          subtitle={managedItem.itemName}
          close={() => setManagedItem(null)}
        >
          <div className="grid gap-2">
            {managedItem.active && (
              <ActionButton
                icon={Settings2}
                onClick={() => {
                  setEditor({ id: managedItem.id });
                  setManagedItem(null);
                }}
              >
                {t("Manage stock")}
              </ActionButton>
            )}
            <ActionButton
              icon={History}
              onClick={() => {
                switchView({ id: managedItem.id, name: managedItem.itemName });
                setManagedItem(null);
              }}
            >
              {t("History")}
            </ActionButton>
            {needsPurchase(managedItem) && (
              <Link
                className={inventoryPrimary}
                to="/inventory?view=purchases"
                onClick={() => setManagedItem(null)}
              >
                <ShoppingCart size={17} aria-hidden="true" />
                {t("Add Purchase")}
              </Link>
            )}
          </div>
        </Modal>
      )}

      {itemDetail && (
        <Modal inventory title={t("Item details")} close={() => setItemDetail(null)}>
          {itemResource.error ? (
            <Feedback error>{t("Could not load stock.")}</Feedback>
          ) : !itemResource.data ? (
            <LoadingState label={t("Loading…")} rows={2} />
          ) : (
            (() => {
              const row = itemResource.data;
              const unit = t(units[row.baseUnit]);
              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="min-w-0 break-words text-lg font-bold">{row.itemName}</h3>
                    <StatusBadge tone={statusTone(statusOf(row))}>{t(statusOf(row))}</StatusBadge>
                  </div>
                  <dl className="rounded-xl bg-brand-50 p-4">
                    <Metric
                      label={t("On hand")}
                      value={number(row.currentQuantity) + " " + unit}
                      valueClass="text-2xl text-brand-800"
                    />
                  </dl>
                  <dl className="grid grid-cols-2 gap-2">
                    {[
                      ["Average cost", money(row.averageUnitCost) + "/" + unit],
                      ["Value", money(row.inventoryValue)],
                      ["Minimum", number(row.minimumStockLevel) + " " + unit],
                      ["Stock tracking", t(row.inventoryTrackingEnabled ? "Active" : "Paused")],
                    ].map(([label, value]) => (
                      <Metric
                        key={label}
                        className={panel + " p-3"}
                        label={t(label)}
                        value={value}
                      />
                    ))}
                  </dl>
                  <h4 className="font-semibold">{t("Movement history")}</h4>
                  {recent.loading ? (
                    <LoadingState label={t("Loading…")} rows={1} />
                  ) : recent.error ? (
                    <Feedback error>{t("Could not load stock.")}</Feedback>
                  ) : recent.data?.content?.length ? (
                    <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 px-3">
                      {recent.data.content.map((m) => (
                        <div key={m.id} className="flex justify-between gap-3 py-3 text-sm">
                          <span className="min-w-0 break-words">
                            {t(movements[m.movementType] ?? m.movementType)}
                          </span>
                          <span
                            className={
                              "break-words font-semibold tabular-nums " +
                              (m.stockIn ? "text-green-700" : "text-red-700")
                            }
                          >
                            {movementChange(m, t, number)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">{t("No movements found.")}</p>
                  )}
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      className={inventorySecondary}
                      onClick={() => {
                        setItemDetail(null);
                        switchView({ id: row.id, name: row.itemName });
                      }}
                    >
                      <History size={17} aria-hidden="true" className="shrink-0" />
                      {t("History")}
                    </button>
                    {row.active && (
                      <button
                        type="button"
                        className={inventoryPrimary}
                        onClick={() => {
                          setItemDetail(null);
                          setEditor({ id: row.id });
                        }}
                      >
                        {t("Manage stock")}
                      </button>
                    )}
                  </div>
                </div>
              );
            })()
          )}
        </Modal>
      )}
      {editor && (
        <StockEditor
          api={api}
          business={business}
          id={editor.id}
          mode={editor.mode}
          close={() => setEditor(null)}
          saved={() => {
            setEditor(null);
            switchView(null);
            reload();
            setNotice("Inventory updated.");
          }}
        />
      )}
      {detail && (
        <Modal inventory title={t("Movement details")} close={() => setDetail(null)}>
          {movement.error ? (
            <Feedback error>{t("Could not load stock.")}</Feedback>
          ) : !movement.data ? (
            <LoadingState label={t("Loading…")} rows={2} />
          ) : (
            <dl className="divide-y divide-slate-100">
              {[
                ["Item", movement.data.itemName],
                [
                  "Movement",
                  t(movements[movement.data.movementType] ?? movement.data.movementType),
                ],
                ["Date", when(movement.data.createdAt)],
                ["Stock change", movementChange(movement.data, t, number)],
                [
                  "On hand",
                  number(movement.data.quantityBefore) +
                    " → " +
                    number(movement.data.quantityAfter) +
                    " " +
                    t(units[movement.data.baseUnit]),
                ],
                ["Average cost", money(movement.data.unitCost)],
                ["Value", money(movement.data.movementValue)],
                ["Reason", movement.data.reason || "—"],
              ].map(([key, value]) => (
                <div
                  key={key}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3 py-3 text-sm"
                >
                  <dt className="text-slate-500">{t(key)}</dt>
                  <dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {movement.data &&
            (movement.data.referenceType === "PURCHASE" ||
              movement.data.referenceType === "PURCHASE_REVERSAL") &&
            movement.data.referenceId && (
              <Link
                className={inventorySecondary + " mt-4 w-full"}
                to={`/inventory?view=history&purchaseId=${movement.data.referenceId}`}
              >
                {t("View purchase movements")}
              </Link>
            )}
        </Modal>
      )}
    </section>
  );
}
