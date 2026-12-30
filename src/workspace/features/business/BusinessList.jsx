// The business provider owns selection and saves. This screen only manages filters and dialogs.
import { useState, useEffect, useRef } from "react";
import {
  Store,
  Plus,
  Pencil,
  MapPin,
  Search,
  ArrowRightLeft,
  X,
  ChevronRight,
  Check,
  Coffee,
  Croissant,
  ShoppingBasket,
} from "lucide-react";
import { useBusiness } from "../../context/businessContext";
import { useLocale } from "../../i18n/locale";
import BusinessForm from "./BusinessForm";
const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg min-h-10 px-3 max-[360px]:px-2 font-semibold text-sm transition hover:brightness-95 cursor-pointer";
const blue = btn + " bg-brand-600 text-white";
const plain = btn + " border border-slate-200 bg-white text-slate-700";
const input =
  "rounded-lg border border-slate-200 bg-white px-3 py-2.5 min-w-0 w-full text-base sm:text-sm font-normal focus:outline-brand-500";
function Shop({ type = "" }) {
  const id = /tea|coffee|café|चहा|चाय/i.test(type)
    ? 0
    : /bakery|बेकरी/i.test(type)
      ? 1
      : /grocery|किराणा|किराना/i.test(type)
        ? 2
        : 3;
  const Icon = [Coffee, Croissant, ShoppingBasket, Store][id % 4];
  return (
    <span
      className={
        "relative grid size-12 shrink-0 place-items-end justify-center pb-1 rounded-xl " +
        [
          "bg-blue-50 text-blue-700",
          "bg-orange-50 text-orange-700",
          "bg-teal-50 text-teal-700",
          "bg-slate-100 text-slate-600",
        ][id % 4]
      }
    >
      <svg viewBox="0 0 48 16" className="absolute w-full top-0" fill="currentColor">
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            opacity={i % 2 ? 0.35 : 0.9}
            d={`M${4 + 8 * i} 3 h8 l${i - 1.5} 8 q-4.5 8 -9 0 Z`}
          />
        ))}
      </svg>
      <Icon size={23} strokeWidth={1.7} />
    </span>
  );
}

function BusinessDetails({ business, onClose, onEdit }) {
  const { t } = useLocale();
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      aria-label={t("Business details")}
      className="m-auto w-[min(94vw,540px)] max-h-[90dvh] overflow-auto rounded-2xl p-5 sm:p-6 text-slate-900 backdrop:bg-slate-950/45"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">{t("Business details")}</h2>
        <button className={plain} aria-label={t("Close")} onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <dl>
        {[
          ["Business name", business.name],
          ["Business type", business.businessType],
          ["Status", t(business.active ? "Active" : "Inactive")],
          ["Phone", business.phone],
          ["Email", business.email],
          ["Address", business.address],
          ["GST number", business.gstNumber],
        ].map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[40%_1fr] gap-2 border-b border-slate-100 py-3"
          >
            <dt className="text-slate-500">{t(label)}</dt>
            <dd className="font-medium [overflow-wrap:anywhere]">{value || "—"}</dd>
          </div>
        ))}
      </dl>
      <button className={blue + " mt-5"} onClick={onEdit}>
        <Pencil size={16} />
        {t("Edit business")}
      </button>
    </dialog>
  );
}

export default function BusinessList() {
  const { t } = useLocale();
  const {
    businesses,
    selectedBusiness: current,
    loading,
    error,
    retry,
    selectBusiness,
  } = useBusiness();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  function clearFilters() {
    setSearch("");
    setFilter("all");
  }
  function edit(business) {
    setNotice("");
    setModal({ mode: "form", business });
  }
  const query = search.trim().toLowerCase();
  const visible = businesses.filter(
    (b) =>
      (filter === "all" || b.active === (filter === "active")) &&
      [b.name, b.businessType, b.address, b.email, b.phone].join(" ").toLowerCase().includes(query),
  );
  if (loading)
    return (
      <section role="status" className="space-y-3 motion-safe:animate-pulse">
        <span className="sr-only">{t("Loading page…")}</span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-slate-200" />
        ))}
      </section>
    );
  if (error)
    return (
      <div role="alert">
        {t("Unable to load businesses.")}{" "}
        <button className={plain} onClick={retry}>
          {t("Try again")}
        </button>
      </div>
    );
  return (
    <section className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6">
      <div className="flex items-center flex-wrap gap-3 justify-between mb-4">
        <h2 className="text-base font-semibold">
          {t("My businesses")}{" "}
          <span className="ml-1 text-xs rounded-md bg-slate-100 text-slate-600 py-1 px-2">
            {visible.length}
          </span>
        </h2>
        <button className={blue} onClick={() => edit(null)}>
          <Plus size={18} />
          {t("Add business")}
        </button>
      </div>
      {businesses.length === 0 ? (
        <p>{t("Create your first business to continue.")}</p>
      ) : (
        <>
          {/* A single shop is already visible without filtering. */}
          {businesses.length > 1 && (
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <label className="relative flex-1 min-w-0 max-[420px]:basis-full sm:max-w-xs">
                <Search size={17} className="absolute left-3 top-3 text-slate-400" />
                <input
                  aria-label={t("Search businesses")}
                  placeholder={t("Search businesses")}
                  type="search"
                  className={input + " pl-9!"}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <select
                aria-label={t("Status")}
                className={input + " min-[420px]:w-auto! min-[420px]:max-w-[42%]"}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">{t("All statuses")}</option>
                <option value="active">{t("Active")}</option>
                <option value="inactive">{t("Inactive")}</option>
              </select>
            </div>
          )}
          <div className="space-y-3">
            {visible.map((business) => {
              const selected = current === business || String(current?.id) === String(business.id);
              return (
                <article
                  key={business.id}
                  className={
                    "rounded-xl border bg-white p-3 sm:p-5 grid gap-4 items-center min-[1060px]:grid-cols-[1.2fr_1fr_auto] " +
                    (selected ? "border-blue-200 bg-blue-50/30" : "border-slate-200")
                  }
                >
                  <div className="flex gap-3 items-center min-w-0">
                    <Shop type={business.businessType} />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base break-words">{business.name}</h3>
                      <div className="flex items-center gap-2 flex-wrap mt-1 text-slate-600">
                        <span className="break-words">{business.businessType}</span>
                        <span
                          className={
                            "flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full " +
                            (business.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600")
                          }
                        >
                          <i className="size-1.5 rounded-full bg-current" />
                          {t(business.active ? "Active" : "Inactive")}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0 flex items-center gap-2 text-slate-600">
                    <MapPin size={16} className="shrink-0 text-slate-400" />
                    <span className="truncate">{business.address || t("No address added")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap max-[360px]:gap-1">
                    <button
                      className={btn + " text-brand-700 hover:bg-blue-50 px-1!"}
                      onClick={() => setModal({ mode: "details", business })}
                    >
                      {t("Details")}
                      <ChevronRight size={15} />
                    </button>
                    <button className={plain} onClick={() => edit(business)}>
                      <Pencil size={15} />
                      {t("Edit")}
                    </button>
                    {business.active && !selected ? (
                      <button
                        className={blue + " min-w-24"}
                        onClick={() => {
                          selectBusiness(business.id);
                          setNotice("Business switched.");
                        }}
                      >
                        <ArrowRightLeft size={15} />
                        {t("Switch")}
                      </button>
                    ) : (
                      <span className="min-w-24 justify-center font-semibold flex gap-1 items-center text-emerald-700">
                        {selected && (
                          <>
                            <Check size={17} />
                            {t("Current")}
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          {!visible.length && (
            <div className="p-8 text-center bg-white border border-slate-200 rounded-xl">
              {t("No matching businesses.")}{" "}
              <button className={btn + " text-brand-700"} onClick={clearFilters}>
                {t("Clear filters")}
              </button>
            </div>
          )}
        </>
      )}
      {notice && (
        <div
          role="status"
          className="fixed z-50 bottom-5 left-1/2 -translate-x-1/2 rounded-xl bg-slate-900 text-white px-4 py-3 flex gap-3 items-center w-max max-w-[92vw]"
        >
          <Check size={16} />
          {t(notice)}
          <button aria-label={t("Close")} onClick={() => setNotice("")}>
            <X size={16} />
          </button>
        </div>
      )}
      {modal?.mode === "details" && (
        <BusinessDetails
          business={modal.business}
          onClose={() => setModal(null)}
          onEdit={() => edit(modal.business)}
        />
      )}
      {modal?.mode === "form" && (
        <BusinessForm
          business={modal.business}
          onClose={(saved) => {
            setModal(null);
            if (saved) {
              clearFilters();
              setNotice("Business saved.");
            }
          }}
        />
      )}
    </section>
  );
}
