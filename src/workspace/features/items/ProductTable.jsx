// Present product details and pass row actions back to product management.

import { Coffee, Package, Archive, ArchiveRestore, ChevronRight, RefreshCw } from "lucide-react";
import { useLocale } from "../../i18n/locale";

// Format selling price in Indian currency
function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

// Product active or archived status
function ProductStatus({ active }) {
  const { t } = useLocale();

  return (
    <span
      className={`
                inline-flex items-center gap-1.5
                rounded-full px-2.5 py-1
                text-xs font-medium
                ${active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}
            `}
    >
      <span
        aria-hidden="true"
        className={`
                    size-1.5 rounded-full
                    ${active ? "bg-emerald-500" : "bg-slate-400"}
                `}
      />

      {t(active ? "Active" : "Archived")}
    </span>
  );
}

const columns = "lg:grid-cols-[minmax(0,1.6fr)_1fr_1.2fr_1fr_1fr_minmax(9rem,1fr)]";

export default function ProductTable({
  products = [],
  loading = false,
  saving = false,
  error = null,
  onEdit,
  onArchive,
  onRestore,
  onRetry,
}) {
  const { t } = useLocale();
  const disabled = saving || loading || Boolean(error);

  return (
    <section
      aria-label={t("Product list")}
      aria-busy={loading}
      className="rounded-2xl border border-slate-200 bg-white text-sm text-slate-700"
    >
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-4 text-red-800"
        >
          <div>
            <strong>{t("Unable to load products")}</strong>
            <p>{t(error)}</p>
          </div>
          <button
            type="button"
            disabled={loading || saving}
            onClick={onRetry}
            className="flex min-h-11 items-center gap-2 rounded-lg border border-red-200 px-3"
          >
            <RefreshCw size={16} aria-hidden="true" />
            {t("Retry")}
          </button>
        </div>
      )}
      <div
        aria-hidden="true"
        className={`hidden gap-3 rounded-t-2xl bg-slate-50 px-5 py-3 font-medium lg:grid ${columns}`}
      >
        {["Product", "Tracking type", "Stock tracking", "Price", "Status", "Actions"].map(
          (label) => (
            <span key={label}>{t(label)}</span>
          ),
        )}
      </div>

      {loading ? (
        <div role="status" className="space-y-4 p-4">
          <span className="sr-only">{t("Loading products...")}</span>
          {[1, 2, 3, 4].map((id) => (
            <div key={id} className="h-16 rounded-xl bg-slate-100 motion-safe:animate-pulse" />
          ))}
        </div>
      ) : !products.length && !error ? (
        <div role="status" className="px-4 py-10 text-center">
          <Package className="mx-auto mb-3 text-slate-400" aria-hidden="true" />
          <strong>{t("No products found")}</strong>
          <p className="mt-1">{t("Add a product or change your filters")}</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200">
          {products.map((product) => {
            const batch = product.trackingType === "BATCH_BASED";
            const Icon = batch ? Coffee : Package;
            const policy = batch
              ? "Batch recipe"
              : product.inventoryPolicy === "RECIPE_BASED"
                ? "Made to order with ingredients"
                : product.inventoryPolicy === "NO_TRACKING"
                  ? "Made to order"
                  : "Stock based";
            const action = product.active ? "Archive Product" : "Restore Product";
            const StatusIcon = product.active ? Archive : ArchiveRestore;

            return (
              <li
                key={product.id}
                className={`grid grid-cols-[minmax(0,1fr)_minmax(0,max-content)] items-center gap-3 p-4 [overflow-wrap:anywhere] hover:bg-slate-50 lg:px-5 ${columns}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{product.name}</h3>
                    <p>{product.sellingUnit}</p>
                  </div>
                </div>
                <span className="col-span-2 row-start-2 lg:col-auto lg:row-auto">
                  {t(batch ? "Batch based" : "Quantity based")}
                  <span className="lg:hidden"> · {t(policy)}</span>
                </span>
                <span className="hidden lg:block">{t(policy)}</span>
                <strong className="col-start-2 row-start-1 max-w-28 lg:max-w-none text-right text-base tabular-nums text-slate-900 lg:col-auto lg:row-auto lg:text-left">
                  {formatPrice(product.sellingPrice)}
                </strong>
                <div>
                  <ProductStatus active={product.active} />
                </div>
                <div className="max-w-40 lg:max-w-none flex flex-wrap items-center justify-end gap-1">
                  {product.active && (
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onEdit(product)}
                      aria-label={t("Manage") + ": " + product.name}
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg px-1 font-semibold text-brand-600 hover:bg-brand-50 focus-visible:outline-2 disabled:opacity-50"
                    >
                      {t("Manage")} <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={disabled}
                    title={t(action)}
                    aria-label={t(action) + ": " + product.name}
                    onClick={() => (product.active ? onArchive(product) : onRestore(product))}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 disabled:opacity-50"
                  >
                    <StatusIcon size={18} aria-hidden="true" />
                    {!product.active && t(action)}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
