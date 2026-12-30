import PageLoader from "../components/PageLoader";
// Load products, show recipe versions and open the configuration dialog for the selected item.

import { useEffect, useRef, useState } from "react";
import { useBusiness } from "../context/businessContext";
import { useLocale } from "../i18n/locale";
import { getAllProducts } from "../features/items/api/productService";
import { getRecipeHistory, updateRecipeConfiguration } from "../features/recipes/api/recipeService";
import RecipeConfigurationDialog from "../features/items/RecipeConfigurationDialog";
import { secondaryButton } from "../components/formStyles";
import { Layers, Coffee, CupSoda, Search, ChevronRight, X } from "lucide-react";

const field =
  "min-h-11 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-brand-600";
const columns = "lg:grid-cols-[1.65fr_0.85fr_1fr_1.2fr_0.9fr_1.1fr]";

function RecipeDetails({ entry, close }) {
  const { t, formatNumber, formatRupees } = useLocale();
  const { product, recipe } = entry;
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={product.name}
      className="m-auto max-h-[90dvh] w-[min(92vw,480px)] overflow-y-auto rounded-2xl bg-white p-5 text-sm text-slate-900 backdrop:bg-slate-950/40"
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="break-words text-xl font-semibold">{product.name}</h2>
        <button type="button" onClick={close} aria-label={t("Close")} className="p-3">
          <X size={20} />
        </button>
      </header>
      <p className="text-slate-600">
        {t("Version")} {recipe.version} · {recipe.batchUnit} · {t(recipe.outputMode)}
      </p>
      <h3 className="mt-5 font-semibold">{t("Ingredients required for one batch.")}</h3>
      {recipe.ingredients?.map((item, i) => (
        <div key={i} className="flex justify-between gap-2 border-b border-slate-100 py-3">
          <span className="[overflow-wrap:anywhere]">
            {item.ingredientName || item.name || item.newIngredient?.name || t("Ingredient")}
          </span>
          <strong>
            {formatNumber(item.quantity)} {t(item.measurementUnit)}
          </strong>
        </div>
      ))}
      <p className="mt-4">
        {t("Servings per batch")} · {recipe.servingsPerBatch}
      </p>
      <p className="mt-2 font-semibold text-brand-700">
        {t("Estimated revenue per batch")} · {formatRupees(recipe.estimatedRevenuePerBatch)}
      </p>
    </dialog>
  );
}

function RecipeWorkspace({ businessId, writable }) {
  const { t, formatRupees, translateError } = useLocale();
  const [rows, setRows] = useState([]),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [page, setPage] = useState(1),
    [editing, setEditing] = useState(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [revision, setRevision] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const products = await getAllProducts(
          businessId,
          { trackingType: "BATCH_BASED" },
          controller.signal,
        );
        const results = await Promise.all(
          products.map(async (product) => {
            const history = await getRecipeHistory(businessId, product.id, controller.signal);
            const recipe =
              history.find((r) => r.active) ??
              [...history].sort((a, b) => b.version - a.version)[0];
            return { product, recipe };
          }),
        );
        if (!controller.signal.aborted) setRows(results.filter((r) => r.recipe));
      } catch (e) {
        if (!controller.signal.aborted) setError(e.response?.data?.message ?? e.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [businessId, revision]);
  const filtered = rows.filter(
    ({ product, recipe }) =>
      product.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "all" || recipe.active === (filter === "active")),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 10)),
    current = Math.min(page, pages);
  async function save(recipe) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const saved = await updateRecipeConfiguration(
        businessId,
        editing.product.id,
        editing.recipe.version,
        recipe,
      );
      setRows((old) =>
        old.map((r) => (r.product.id === editing.product.id ? { ...r, recipe: saved } : r)),
      );
      setEditing(null);
      setRevision((v) => v + 1);
    } catch (e) {
      setError(e.response?.data?.message ?? e.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const [viewing, setViewing] = useState(null);
  const active = rows.filter((row) => row.recipe.active).length;
  const cards = [
    ["Recipes", rows.length, Layers],
    ["Active", active, Coffee],
    ["Inactive", rows.length - active, CupSoda],
  ];
  return (
    <main className="mx-auto max-w-7xl space-y-5 bg-slate-50 px-4 py-6 text-sm text-slate-900 sm:px-6 xl:px-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("Recipes")}</h1>
        <p className="mt-1 text-slate-600">
          {t("Set ingredients and production output for one batch.")}
        </p>
      </header>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {cards.map(([label, count, Icon]) => (
          <div
            key={label}
            className="flex min-w-0 items-center justify-between rounded-2xl border border-slate-200 bg-white p-2.5 sm:p-5"
          >
            <div>
              <p className="text-slate-600 [overflow-wrap:anywhere]">{t(label)}</p>
              <strong className="text-2xl tabular-nums">
                {loading || (error && !rows.length) ? "—" : count}
              </strong>
            </div>
            <span className="hidden rounded-xl bg-brand-50 p-3 text-brand-600 sm:block">
              <Icon aria-hidden="true" size={22} />
            </span>
          </div>
        ))}
      </div>
      <section aria-label={t("Recipes")} className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-0 basis-full sm:flex-1">
            <Search className="absolute top-3 left-3 text-slate-500" size={18} aria-hidden="true" />
            <input
              type="search"
              className={field + " w-full pl-10"}
              placeholder={t("Search recipes")}
              aria-label={t("Search recipes")}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            aria-label={t("Status")}
            className={field + " flex-1 sm:flex-none"}
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">{t("All statuses")}</option>
            <option value="active">{t("Active")}</option>
            <option value="archived">{t("Inactive")}</option>
          </select>
          <span className="text-slate-600">
            {t("Recipes")} · {filtered.length}
          </span>
        </div>
        {error && !editing && (
          <div role="alert" className="m-4 rounded-lg bg-red-50 p-3 text-red-700">
            {translateError(error)}{" "}
            <button
              className={secondaryButton}
              onClick={() => {
                setError("");
                setLoading(true);
                setRevision((v) => v + 1);
              }}
            >
              {t("Retry")}
            </button>
          </div>
        )}
        {loading ? (
          <PageLoader />
        ) : (
          <>
            <div
              aria-hidden="true"
              className={
                "hidden gap-3 border-y border-slate-200 bg-slate-50 px-5 py-3 font-medium text-slate-600 lg:grid " +
                columns
              }
            >
              {[
                "Product",
                "Ingredients",
                "Servings per batch",
                "Estimated revenue per batch",
                "Status",
                "Actions",
              ].map((h) => (
                <span key={h}>{t(h)}</span>
              ))}
            </div>
            <ul className="divide-y divide-slate-200">
              {filtered.slice((current - 1) * 10, current * 10).map(({ product, recipe }) => {
                const canEdit = writable && product.active && recipe.active;
                const metrics = [
                  ["Ingredients", recipe.ingredients?.length ?? "—"],
                  ["Servings per batch", recipe.servingsPerBatch],
                  ["Estimated revenue per batch", formatRupees(recipe.estimatedRevenuePerBatch)],
                ];
                return (
                  <li
                    key={product.id}
                    className={
                      "grid grid-cols-3 items-center gap-x-2 gap-y-4 p-4 [overflow-wrap:anywhere] hover:bg-slate-50 sm:p-5 lg:gap-3 " +
                      columns
                    }
                  >
                    <div className="col-span-2 flex items-center gap-2 lg:col-auto">
                      <span className="rounded-xl bg-brand-50 p-2 text-brand-600">
                        <Coffee size={21} aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="text-base font-semibold">{product.name}</h2>
                        <p className="text-slate-600">
                          {t("Version")} {recipe.version} · {recipe.batchUnit}
                        </p>
                        <p className="text-slate-600">{t(recipe.outputMode)}</p>
                      </div>
                    </div>
                    {metrics.map(([label, value]) => (
                      <div key={label} className="flex h-full flex-col justify-between lg:h-auto">
                        <span className="text-slate-600 lg:sr-only">{t(label)}</span>
                        <strong className="mt-1 font-semibold tabular-nums lg:mt-0">{value}</strong>
                      </div>
                    ))}
                    <span
                      className={
                        "col-start-3 row-start-1 justify-self-end rounded-full px-2 py-1 font-medium lg:col-auto lg:row-auto lg:justify-self-start " +
                        (recipe.active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600")
                      }
                    >
                      {t(recipe.active ? "Active" : "Inactive")}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      className="col-span-3 flex min-h-11 items-center justify-center gap-1 rounded-lg bg-brand-50 px-1 font-semibold text-brand-600 hover:bg-blue-100 focus-visible:outline-brand-600 lg:col-auto lg:bg-transparent"
                      onClick={() => {
                        if (!canEdit) return setViewing({ product, recipe });
                        setError("");
                        setEditing({ product, recipe });
                      }}
                    >
                      {t(canEdit ? "Edit recipe" : "View")}{" "}
                      <ChevronRight className="shrink-0" size={16} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {!filtered.length && !error && (
              <div className="p-6 text-center">
                <p>{t("No recipes found")}</p>
                {(search || filter !== "all") && (
                  <button
                    className="min-h-11 text-brand-600"
                    onClick={() => {
                      setSearch("");
                      setFilter("all");
                      setPage(1);
                    }}
                  >
                    {t("Clear filters")}
                  </button>
                )}
              </div>
            )}
          </>
        )}
        <footer className="flex items-center justify-end gap-3 border-t border-slate-200 p-3">
          <button
            aria-label={t("Previous page")}
            className={secondaryButton}
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
          >
            ‹
          </button>
          <span>
            {current} / {pages}
          </span>
          <button
            aria-label={t("Next page")}
            className={secondaryButton}
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
          >
            ›
          </button>
        </footer>
      </section>
      {viewing && <RecipeDetails entry={viewing} close={() => setViewing(null)} />}
      {editing && (
        <RecipeConfigurationDialog
          busy={busy}
          serverError={error}
          editMode
          productName={editing.product.name}
          businessId={businessId}
          sellingPrice={editing.product.sellingPrice}
          initialRecipe={{
            ...editing.recipe,
            ingredients: editing.recipe.ingredients.map((i) => ({
              ...i,
              quantityPerPackage: i.measurementUnit === "PACKAGE" ? i.conversionFactor : undefined,
            })),
          }}
          onCancel={() => {
            if (!busy) setEditing(null);
          }}
          onConfirm={save}
        />
      )}
    </main>
  );
}
export default function Recipes() {
  const { businessId, selectedBusiness, loading, error } = useBusiness();
  const { t } = useLocale();
  if (loading) return <p>{t("Loading business...")}</p>;
  if (error || !businessId) return <p>{t("Unable to load businesses")}</p>;
  return (
    <RecipeWorkspace
      key={businessId}
      businessId={businessId}
      writable={selectedBusiness?.active === true}
    />
  );
}
