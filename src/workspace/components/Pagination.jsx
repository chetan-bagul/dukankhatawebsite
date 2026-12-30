// Move through a list using the page state supplied by the parent.

import { useLocale } from "../i18n/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { secondaryButton } from "./formStyles";

export default function Pagination({ pagination, label }) {
  const { t } = useLocale();
  const { page, pageCount, start, end, total, setPage } = pagination;
  if (pageCount < 2) return null;

  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-3 text-xs text-slate-600"
    >
      <p role="status">{t("Showing {start}–{end} of {total}", { start: start + 1, end, total })}</p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={secondaryButton}
          aria-label={t("Previous page")}
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <span>{t("Page {page} of {total}", { page, total: pageCount })}</span>
        <button
          type="button"
          className={secondaryButton}
          aria-label={t("Next page")}
          disabled={page === pageCount}
          onClick={() => setPage(page + 1)}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
