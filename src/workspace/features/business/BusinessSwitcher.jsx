// The shared business provider keeps the selection scoped to the signed-in owner.
import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Building2, ChevronsUpDown, Check, Search, X, ChevronRight } from "lucide-react";
import { useBusiness } from "../../context/businessContext";
import { useLocale } from "../../i18n/locale";
import { fieldClass, focusRing } from "../../components/formStyles";

export default function BusinessSwitcher({ compact = false, onNavigate }) {
  const { businesses, businessId, selectedBusiness, selectBusiness, loading, error, retry } =
    useBusiness();
  const { t } = useLocale();
  const dialog = useRef(null);
  const [query, setQuery] = useState("");
  const active = businesses.filter(
    (b) => b.active && b.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const name = selectedBusiness?.name || t(loading ? "Loading page…" : "Select business");
  function finish() {
    dialog.current.close();
    onNavigate?.();
  }
  return (
    <div className="shrink-0 px-3 pb-2">
      <button
        type="button"
        title={name}
        aria-label={t("Current business") + " · " + name}
        aria-haspopup="dialog"
        onClick={() => {
          setQuery("");
          dialog.current.showModal();
        }}
        className={`flex w-full min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-2 text-left hover:bg-blue-50 ${focusRing} ${compact ? "justify-center" : "px-3"}`}
      >
        <Building2 size={19} className="shrink-0 text-brand-700" />
        {!compact && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-slate-500">{t("Current business")}</span>
              <strong className="block truncate text-sm font-semibold">{name}</strong>
            </span>
            <ChevronsUpDown size={16} />
          </>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-label={t("My businesses")}
        className="m-auto max-h-[90dvh] w-[min(92vw,380px)] overflow-auto rounded-2xl bg-white p-5 text-sm text-slate-900 shadow-xl backdrop:bg-slate-950/40"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t("My businesses")}</h2>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg hover:bg-slate-100"
            aria-label={t("Close")}
            onClick={() => dialog.current.close()}
          >
            <X size={18} />
          </button>
        </div>
        <label className="relative mb-2 block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={17}
          />
          <input
            type="search"
            className={fieldClass + " pl-10!"}
            placeholder={t("Search businesses")}
            aria-label={t("Search businesses")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {loading ? (
          <p role="status">{t("Loading page…")}</p>
        ) : error ? (
          <div role="alert">
            {t("Unable to load businesses.")}{" "}
            <button className="text-brand-700 underline" onClick={retry}>
              {t("Try again")}
            </button>
          </div>
        ) : active.length === 0 ? (
          <p className="p-3 text-slate-500">{t("No matching businesses.")}</p>
        ) : (
          active.map((b) => (
            <button
              type="button"
              key={b.id}
              aria-pressed={String(b.id) === String(businessId)}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg p-3 text-left break-all hover:bg-slate-50 aria-pressed:bg-blue-50 aria-pressed:text-brand-700"
              onClick={() => {
                selectBusiness(b.id);
                finish();
              }}
            >
              {b.name}
              {String(b.id) === String(businessId) && <Check className="shrink-0" size={18} />}
            </button>
          ))
        )}
        <Link
          className="mt-2 flex min-h-11 items-center justify-between border-t border-slate-200 pt-2 font-semibold text-brand-700"
          to="/profile?tab=businesses"
          onClick={finish}
        >
          {t("Manage businesses")}
          <ChevronRight size={17} />
        </Link>
      </dialog>
    </div>
  );
}
