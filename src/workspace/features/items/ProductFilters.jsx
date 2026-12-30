// Send search, tracking and status changes back to the product list.

import { Search, RotateCcw } from "lucide-react";

import { useLocale } from "../../i18n/locale";

const fieldStyle = `
    w-full rounded-lg
    border border-slate-200
    bg-white px-3 py-2.5
    text-sm text-slate-700
    outline-none
    focus:border-brand-600
    focus:ring-2 focus:ring-brand-100
    disabled:opacity-50
`;

export default function ProductFilters({ filters, onChange, onReset, disabled = false }) {
  const { t } = useLocale();

  return (
    <section
      className="
                rounded-xl border
                border-slate-200
                bg-white p-4
            "
    >
      <div
        className="
                    grid items-end gap-3
                    md:grid-cols-2
                    xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_max-content_max-content]
                "
      >
        {/* Search */}
        <label className="block min-w-0">
          <span className="text-sm font-medium text-slate-700">{t("Search products")}</span>

          <div className="relative mt-2">
            <Search
              size={18}
              aria-hidden="true"
              className="
                                pointer-events-none
                                absolute left-3 top-1/2
                                -translate-y-1/2
                                text-slate-400
                            "
            />

            <input
              type="search"
              value={filters.search}
              onChange={(event) => onChange("search", event.target.value)}
              placeholder={t("Search by name or selling unit")}
              disabled={disabled}
              className={`${fieldStyle} pl-10`}
            />
          </div>
        </label>

        {/* Tracking type */}
        <label className="block min-w-0">
          <span className="text-sm font-medium text-slate-700">{t("Tracking type")}</span>

          <select
            value={filters.trackingType}
            onChange={(event) => onChange("trackingType", event.target.value)}
            disabled={disabled}
            className={`${fieldStyle} mt-2`}
          >
            <option value="ALL">{t("All types")}</option>

            <option value="BATCH_BASED">{t("Batch based")}</option>

            <option value="QUANTITY_BASED">{t("Quantity based")}</option>
          </select>
        </label>

        <div
          role="group"
          aria-label={t("Status")}
          className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1"
        >
          {["ALL", "ACTIVE", "ARCHIVED"].map((status, index) => (
            <button
              key={status}
              type="button"
              aria-pressed={filters.status === status}
              disabled={disabled}
              onClick={() => onChange("status", status)}
              className="min-h-11 flex-auto whitespace-nowrap rounded-lg px-3 text-sm font-medium text-slate-600 aria-pressed:bg-white aria-pressed:text-brand-600 aria-pressed:shadow-sm disabled:opacity-50"
            >
              {t(["All", "Active", "Archived"][index])}
            </button>
          ))}
        </div>

        {/* Reset filters */}
        <button
          type="button"
          onClick={onReset}
          disabled={disabled}
          className="
                        inline-flex items-center
                        justify-center gap-2
                        rounded-lg border
                        border-slate-200
                        px-4 py-2.5
                        text-sm font-medium
                        text-slate-600
                        hover:bg-slate-50
                        disabled:opacity-50
                    "
        >
          <RotateCcw size={16} aria-hidden="true" />

          {t("Clear filters")}
        </button>
      </div>
    </section>
  );
}
