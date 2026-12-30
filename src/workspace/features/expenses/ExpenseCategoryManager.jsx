// Manage the categories available when recording a shop expense.

import { useEffect, useRef, useState } from "react";
import { Archive, LockKeyhole, Plus, Search, Tags, X } from "lucide-react";
import { useLocale } from "../../i18n/locale";

export default function ExpenseCategoryManager({
  categories,
  busy,
  loading,
  error,
  onAdd,
  onArchive,
  onClose,
}) {
  const { t } = useLocale();
  const dialog = useRef(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState(null);
  const duplicate = categories.some(
    (c) => c.name.trim().toLowerCase() === name.trim().toLowerCase(),
  );
  const visible = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" || (filter === "Active" ? c.active : !c.active)),
  );
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  const button =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50";
  const field =
    "min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-600";
  async function save(event) {
    event.preventDefault();
    if (!name.trim() || duplicate || busy || loading) return;
    if (await onAdd(name.trim())) {
      setName("");
      setAdding(false);
    }
  }
  async function archive() {
    if (!selected || busy || loading) return;
    if (await onArchive(selected.id)) setSelected(null);
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="expense-category-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[95dvh] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl backdrop:bg-slate-900/40 sm:p-6"
    >
      <header className="flex items-start gap-3 border-b border-slate-200 pb-4">
        <span className="rounded-lg bg-blue-50 p-3 text-blue-700">
          <Tags size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="expense-category-title" className="text-xl font-semibold">
            {t("Manage categories")}
          </h2>
        </div>
        <button
          type="button"
          aria-label={t("Close")}
          disabled={busy}
          onClick={onClose}
          className={button}
        >
          <X size={18} />
        </button>
      </header>
      <div className="my-4 grid grid-cols-3 gap-2">
        {[
          ["Total", categories.length],
          ["Active", categories.filter((c) => c.active).length],
          ["Inactive", categories.filter((c) => !c.active).length],
        ].map(([label, count]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-slate-50 p-2 sm:p-3">
            <p className="text-xs text-slate-600">{t(label)}</p>
            <p className="mt-1 text-xl font-semibold">{count}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <Search size={16} className="absolute left-3 top-3.5 text-slate-400" />
          <input
            aria-label={t("Search categories")}
            placeholder={t("Search categories")}
            className={field + " pl-9"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <button
          type="button"
          disabled={busy || loading}
          onClick={() => {
            setAdding(true);
            setSelected(null);
          }}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Plus size={18} />
          {t("Add category")}
        </button>
      </div>
      <div className="my-3 flex flex-wrap gap-2">
        {["All", "Active", "Inactive"].map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={
              button + (filter === value ? " !border-blue-200 !bg-blue-50 !text-blue-700" : "")
            }
          >
            {t(value)}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="my-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {adding && (
        <form onSubmit={save} className="my-3 space-y-3 rounded-xl border border-slate-200 p-3">
          <h3 className="font-semibold">{t("Add category")}</h3>
          <label className="block text-sm">
            {t("Category name")}
            <input
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={field + " mt-1"}
            />
          </label>
          {duplicate && (
            <p className="text-sm text-red-700">{t("This category already exists.")}</p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={busy}
              className={button}
              onClick={() => setAdding(false)}
            >
              {t("Cancel")}
            </button>
            <button
              disabled={busy || loading || duplicate || !name.trim()}
              className="min-h-11 rounded-lg bg-[#E8C468] px-4 text-sm font-semibold disabled:opacity-50"
            >
              {t("Add category")}
            </button>
          </div>
        </form>
      )}
      {selected && (
        <section className="my-3 space-y-3 rounded-xl border border-red-200 p-3">
          <h3 className="font-semibold">{t("Archive category?")}</h3>
          <p className="break-words text-sm">{selected.name}</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={busy}
              className={button}
              onClick={() => setSelected(null)}
            >
              {t("Cancel")}
            </button>
            <button
              type="button"
              disabled={busy || loading}
              onClick={archive}
              className="min-h-11 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50"
            >
              {t("Archive")}
            </button>
          </div>
        </section>
      )}
      <div className="hidden grid-cols-[minmax(0,1fr)_7rem_6rem_6rem] gap-3 rounded-lg bg-slate-50 p-3 text-sm font-medium text-slate-600 sm:grid">
        <span>{t("Category name")}</span>
        <span>{t("Type")}</span>
        <span>{t("Status")}</span>
        <span>{t("Actions")}</span>
      </div>
      <div className="space-y-2 sm:space-y-0">
        {visible.map((c) => (
          <article
            key={c.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-[minmax(0,1fr)_7rem_6rem_6rem] sm:gap-3 sm:rounded-none sm:border-x-0 sm:border-t-0"
          >
            <div className="flex min-w-0 items-center gap-2">
              <Tags size={18} className="shrink-0 text-blue-700" />
              <span className="break-words text-sm font-medium">{c.name}</span>
            </div>
            <span className="row-start-2 text-xs text-slate-500 sm:row-auto sm:text-sm">
              {t(c.systemDefined ? "System" : "Custom")}
            </span>
            <span
              className={
                "row-start-2 text-xs sm:row-auto sm:text-sm " +
                (c.active ? "text-green-700" : "text-slate-500")
              }
            >
              {t(c.active ? "Active" : "Inactive")}
            </span>
            <div className="col-start-2 row-start-1 justify-self-end sm:col-auto sm:row-auto sm:justify-self-start">
              {c.systemDefined ? (
                <LockKeyhole size={16} aria-label={t("System")} />
              ) : c.active ? (
                <button
                  type="button"
                  disabled={busy || loading}
                  className={button + " !text-red-700"}
                  aria-label={`${t("Archive")} ${c.name}`}
                  onClick={() => {
                    setSelected(c);
                    setAdding(false);
                  }}
                >
                  <Archive size={16} />
                  <span className="hidden sm:inline">{t("Archive")}</span>
                </button>
              ) : null}
            </div>
          </article>
        ))}
        {loading ? (
          <p role="status" className="p-3 text-sm">
            {t("Loading…")}
          </p>
        ) : (
          !visible.length && <p className="p-3 text-sm text-slate-500">{t("No records found")}</p>
        )}
      </div>
      <footer className="mt-4 flex justify-end border-t border-slate-200 pt-3">
        <button type="button" disabled={busy} className={button} onClick={onClose}>
          {t("Close")}
        </button>
      </footer>
    </dialog>
  );
}
