// List ingredients and connect management actions to tracking and costing forms.

import IngredientCosting from "./IngredientCosting";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  Package,
  Plus,
  Search,
  RefreshCw,
  Settings2,
  SlidersHorizontal,
  Boxes,
  Pencil,
  History,
  Archive,
  RotateCcw,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useLocale } from "../../i18n/locale";
import { inventoryApi } from "../inventory/inventoryService";
import { Modal } from "../inventory/Controls";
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
} from "../inventory/InventoryUI";
import StockEditor from "../inventory/StockEditor";
import useResource from "../inventory/useResource";
import { operation } from "../operations/operationsApi";
import { loadIngredientInventory, filterIngredients, displayStock } from "./ingredientModel";
import { IngredientEditor, PackageEditor } from "./IngredientDialogs";

export default function IngredientInventory({ business }) {
  const { t, formatNumber, translateError } = useLocale();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [revision, setRevision] = useState(0);
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [manageId, setManageId] = useState(null);

  const api = useMemo(() => inventoryApi(business.id), [business.id]);
  const load = useCallback(
    (signal) => {
      void revision;
      return loadIngredientInventory(
        (path, s) => operation(business.id, path, undefined, "get", s),
        api.items,
        signal,
      );
    },
    [business.id, api, revision],
  );

  const { data, loading, error: loadError } = useResource(load);
  const rows = data || [];
  const active = rows.filter((row) => row.active);
  const tracked = active.filter((row) => row.tracked);
  const untracked = active.filter((row) => row.trackingKnown && !row.tracked);
  const visible = filterIngredients(rows, search, filter);
  const managed = rows.find((row) => row.id === manageId);
  const picked = rows.find((row) => String(row.id) === params.get("track") && row.active);
  const reload = () => setRevision((n) => n + 1);

  function openEditor(next) {
    setManageId(null);
    setEditor(next);
  }

  function close() {
    setEditor(null);
    if (params.has("track")) setParams({ view: "ingredients" });
  }

  function saved() {
    close();
    reload();
    setNotice(t("Saved successfully."));
  }

  async function status(item) {
    if (
      lock.current ||
      !window.confirm(t(item.active ? "Archive this ingredient?" : "Restore this ingredient?"))
    )
      return;
    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await operation(
        business.id,
        "ingredients/" + item.id + (item.active ? "/archive" : "/restore"),
        {},
        "patch",
      );
      reload();
      setNotice(t("Saved successfully."));
    } catch (e) {
      setError(translateError(e.response?.data?.message || e.message));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function stockText(item) {
    const stock = item.tracked ? displayStock(item.stock?.currentQuantity, item.baseUnit) : null;
    return stock ? formatNumber(stock.quantity) + " " + t(stock.unit) : "—";
  }

  // A paused record is only shown as paused if the stock DTO confirms it.
  function trackingStatus(item) {
    if (!item.active) return "Archived";
    if (!item.trackingKnown) return "Unknown";
    if (item.tracked) return "Tracked";
    if (item.stock && item.stock.inventoryTrackingEnabled === false) return "Paused";
    return "Untracked";
  }

  function trackingLabel(item) {
    const state = trackingStatus(item);
    return t(
      state === "Tracked"
        ? "Stock tracking enabled"
        : state === "Untracked"
          ? "Not tracked"
          : state,
    );
  }

  const disabled = busy || loading || Boolean(loadError);

  return (
    <section className="@container min-w-0 space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-950">{t("Ingredients")}</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={inventorySecondary}
            onClick={reload}
            aria-label={t("Refresh")}
            title={t("Refresh")}
          >
            <RefreshCw size={16} aria-hidden="true" />
            <span className="hidden sm:inline">{t("Refresh")}</span>
          </button>
          <button
            type="button"
            disabled={busy || loading}
            className={inventoryPrimary}
            onClick={() => setEditor({ type: "ingredient" })}
          >
            <Plus size={17} aria-hidden="true" className="shrink-0" />
            {t("Add ingredient")}
          </button>
        </div>
      </header>

      {notice && <Feedback>{notice}</Feedback>}
      {(error || loadError) && (
        <Feedback error>
          {error || t("Unable to load ingredients")}{" "}
          <button type="button" className="font-semibold underline" onClick={reload}>
            {t("Retry")}
          </button>
        </Feedback>
      )}

      <dl className="grid grid-cols-3 gap-2" aria-busy={loading || false}>
        {[
          ["Total ingredients", active.length],
          ["Tracked", tracked.length],
          ["Untracked", untracked.length],
        ].map(([label, count]) => (
          <Metric
            key={label}
            className={inventoryPanel + " p-3 sm:p-4"}
            label={t(label)}
            value={loading || loadError ? "—" : formatNumber(count)}
            valueClass={
              "text-xl font-bold sm:text-2xl " +
              (label === "Tracked" ? "text-green-700" : "text-slate-950")
            }
          />
        ))}
      </dl>

      <div className={inventoryPanel + " space-y-4 p-3 sm:p-4"}>
        <div className="relative">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className={inventoryField + " pl-9"}
            aria-label={t("Search ingredients")}
            placeholder={t("Search ingredients")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <nav className="flex flex-wrap gap-2" aria-label={t("Ingredient filters")}>
          {[
            ["all", "All ingredients"],
            ["tracked", "Tracked"],
            ["untracked", "Untracked"],
            ["archived", "Archived"],
          ].map(([id, label]) => (
            <button
              type="button"
              aria-pressed={filter === id}
              key={id}
              className={filter === id ? inventorySoft : inventorySecondary}
              onClick={() => setFilter(id)}
            >
              {t(label)}
            </button>
          ))}
        </nav>
        {loading && <LoadingState label={t("Loading…")} />}
        {!loading && !loadError && !visible.length && (
          <EmptyState>{t("No matching ingredients found.")}</EmptyState>
        )}

        <div className="grid grid-cols-1 gap-3">
          {visible.map((item) => {
            const state = trackingStatus(item);
            return (
              <article
                key={item.id}
                className={
                  inventoryPanel +
                  " p-4 @min-[46rem]:grid @min-[46rem]:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_12rem] @min-[46rem]:items-center @min-[46rem]:gap-4"
                }
                data-testid={"ingredient-" + item.id}
              >
                <div className="flex flex-wrap items-start gap-3 @min-[46rem]:items-center">
                  <IconTile icon={Package} tone="blue" />
                  <div className="min-w-0 flex-[1_1_7rem]">
                    <h3 className="break-words font-semibold text-slate-950">{item.name}</h3>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {t("Ingredient")} · {t(item.baseUnit)}
                    </p>
                  </div>
                  <StatusBadge tone={item.tracked ? "green" : "neutral"}>{t(state)}</StatusBadge>
                </div>
                <dl className="my-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 @min-[46rem]:my-0 @min-[46rem]:border-x @min-[46rem]:border-y-0 @min-[46rem]:px-4 @min-[46rem]:py-0">
                  <Metric label={t("On hand")} value={stockText(item)} valueClass="text-lg" />
                  <Metric
                    label={t("Packages")}
                    value={formatNumber(item.packages.length)}
                    valueClass="text-lg"
                  />
                </dl>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setManageId(item.id)}
                  className={inventorySoft + " w-full @min-[46rem]:justify-self-end"}
                >
                  <Settings2 size={17} aria-hidden="true" className="shrink-0" />
                  {t("Manage ingredient")}
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {managed && !editor && (
        <Modal
          inventory
          title={t("Manage ingredient")}
          subtitle={managed.name + " · " + stockText(managed)}
          close={() => setManageId(null)}
          busy={busy}
        >
          <div
            className={
              "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 " +
              (managed.tracked ? "border-green-100 bg-green-50" : "border-slate-200 bg-slate-50")
            }
          >
            <div className="min-w-0 flex-[1_1_7rem]">
              <p className="font-semibold text-slate-950">{t("Stock tracking")}</p>
              <p className="mt-1 break-words text-sm text-slate-600">{trackingLabel(managed)}</p>
            </div>
            {/* The switch is a request to open the existing confirmation form.
                Its displayed state comes from the server, never an optimistic toggle. */}
            <button
              type="button"
              role="switch"
              aria-label={t("Stock tracking") + " — " + managed.name}
              aria-checked={managed.tracked}
              disabled={disabled || !managed.active || !managed.trackingKnown}
              onClick={() =>
                openEditor({
                  type: "stock",
                  item: managed,
                  mode: managed.tracked ? "pause-tracking" : "enable-tracking",
                })
              }
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-1 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand-600 disabled:opacity-50"
            >
              <span className={managed.tracked ? "text-green-700" : "text-slate-600"}>
                {!managed.trackingKnown ? "—" : t(managed.tracked ? "ON" : "OFF")}
              </span>
              <span
                aria-hidden="true"
                className={
                  "relative block h-7 w-12 shrink-0 overflow-hidden rounded-full " +
                  (managed.tracked ? "bg-green-700" : "bg-slate-400")
                }
              >
                <span
                  className={
                    "absolute top-1 block size-5 rounded-full bg-white shadow-sm " +
                    (managed.tracked ? "right-1" : "left-1")
                  }
                />
              </span>
            </button>
          </div>

          {managed.active && (
            <IngredientCosting
              key={managed.id}
              businessId={business.id}
              item={managed}
              disabled={disabled || business.active === false}
              setBusy={setBusy}
            />
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {managed.active && (
              <>
                <ActionButton
                  icon={SlidersHorizontal}
                  disabled={disabled || !managed.trackingKnown}
                  onClick={() => openEditor({ type: "stock", item: managed })}
                >
                  {t(managed.tracked ? "Manage stock" : "Enable stock tracking")}
                </ActionButton>
                <ActionButton
                  icon={Boxes}
                  disabled={disabled}
                  onClick={() => openEditor({ type: "packages", item: managed })}
                >
                  {t("Manage packages")}
                </ActionButton>
                <ActionButton
                  icon={Pencil}
                  disabled={disabled}
                  onClick={() => openEditor({ type: "ingredient", item: managed })}
                >
                  {t("Edit ingredient")}
                </ActionButton>
                {managed.stock?.id && (
                  <ActionButton
                    icon={History}
                    disabled={disabled}
                    onClick={() => {
                      setManageId(null);
                      setParams({
                        view: "history",
                        itemId: String(managed.stock.id),
                        itemName: managed.name,
                      });
                    }}
                  >
                    {t("Movement history")}
                  </ActionButton>
                )}
              </>
            )}
          </div>
          <div className="mt-3">
            <ActionButton
              icon={managed.active ? Archive : RotateCcw}
              danger={managed.active}
              disabled={disabled}
              onClick={() => {
                setManageId(null);
                status(managed);
              }}
            >
              {t(managed.active ? "Archive" : "Restore")}
            </ActionButton>
          </div>
        </Modal>
      )}

      {(editor?.type === "stock" || (!editor && picked)) && (
        <StockEditor
          key={(editor?.item || picked).id}
          api={api}
          business={business}
          ingredient={editor?.item || picked}
          mode={editor?.mode || "manage"}
          close={close}
          saved={saved}
        />
      )}
      {editor?.type === "ingredient" && (
        <IngredientEditor
          businessId={business.id}
          ingredient={editor.item}
          close={close}
          saved={saved}
        />
      )}
      {editor?.type === "packages" && (
        <PackageEditor
          businessId={business.id}
          ingredient={editor.item}
          close={close}
          changed={reload}
        />
      )}
    </section>
  );
}
