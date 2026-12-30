// Move between product pages while retaining the current search.

import { ChevronLeft, ChevronRight } from "lucide-react";

import { useLocale } from "../../i18n/locale";

const buttonStyle = `
    inline-flex size-9
    items-center justify-center
    rounded-lg border border-slate-200
    bg-white text-slate-700
    hover:bg-slate-50
    disabled:cursor-not-allowed
    disabled:opacity-40
`;

export default function ProductPagination({
  pagination,
  onPageChange,
  onPageSizeChange,
  disabled = false,
}) {
  const { t } = useLocale();

  const { currentPage, totalPages, totalProducts, pageSize, from, to, hasPrevious, hasNext } =
    pagination;

  return (
    <nav
      aria-label={t("Product pagination")}
      className="
                flex flex-wrap items-center
                justify-between gap-3
                rounded-xl border
                border-slate-200
                bg-white px-4 py-3
            "
    >
      <p aria-live="polite" className="text-sm text-slate-500">
        {t("Showing")}{" "}
        <span className="font-medium text-slate-800">
          {from}–{to}
        </span>{" "}
        {t("of")} <span className="font-medium text-slate-800">{totalProducts}</span>{" "}
        {t("products")}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {/* Page size */}
        <label className="flex items-center gap-2">
          <span className="text-xs text-slate-500">{t("Rows per page")}</span>

          <select
            value={pageSize}
            disabled={disabled}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="
                            rounded-lg border
                            border-slate-200
                            bg-white px-2 py-2
                            text-sm text-slate-700
                        "
          >
            <option value={5}>5</option>

            <option value={10}>10</option>

            <option value={20}>20</option>
          </select>
        </label>

        {/* Previous page */}
        <button
          type="button"
          aria-label={t("Previous page")}
          disabled={disabled || !hasPrevious}
          onClick={() => onPageChange(currentPage - 1)}
          className={buttonStyle}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        {/* Current page */}
        <span className="px-2 text-sm tabular-nums text-slate-600">
          {currentPage} / {totalPages}
        </span>

        {/* Next page */}
        <button
          type="button"
          aria-label={t("Next page")}
          disabled={disabled || !hasNext}
          onClick={() => onPageChange(currentPage + 1)}
          className={buttonStyle}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
