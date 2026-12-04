import LocalizedForm from "../components/LocalizedForm";
import { useLocale } from "../i18n/locale";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { RotateCcw, Save } from "lucide-react";
import { DataLoadError, DataLoadingStatus } from "../components/DataCard";
import MetricCard from "../components/MetricCard";
import PageHeader from "../components/PageHeader";
import { primaryButton, secondaryButton } from "../components/formStyles";
import { useWorkspace } from "../context/workspaceContext";
import DayCollectionsCard from "../features/day-entry/DayCollectionsCard";
import DayItemsCard from "../features/day-entry/DayItemsCard";
import DayReconciliation from "../features/day-entry/DayReconciliation";
import { buildDayEntry, calculateDayEntry, dayEntryForm, entryQuantities, saveDayEntry } from "../features/day-entry/dayEntry";

export default function DayEntry() {
  const { t } = useLocale();
  const [params] = useSearchParams();
  const entryId = params.get("edit");
  const { dayEntries, items } = useWorkspace();
  const saved = entryId === null ? undefined : dayEntries.records.find(({ id }) => String(id) === entryId);
  const loading = dayEntries.isLoading || items.isLoading;
  if (dayEntries.error || items.error) return <DataLoadError title={t("Add Day Entry")} />;

  return (
    <DayEntryForm
      key={saved ? `edit:${saved.id}` : "new"}
      saved={saved}
      dayEntries={dayEntries}
      catalog={items.records}
      loading={loading}
      missing={entryId !== null && !dayEntries.isLoading && !saved}
    />
  );
}

function DayEntryForm({ saved, dayEntries, catalog, loading, missing }) {
  const { formatPaise, t, translateError } = useLocale();
  const [original, setOriginal] = useState(saved);
  const [form, setForm] = useState(() => dayEntryForm(saved));
  const [quantities, setQuantities] = useState(() => entryQuantities(saved));
  const [notice, setNotice] = useState(null);
  const editing = Boolean(original);

  const totals = calculateDayEntry(form, quantities, catalog, original);
  const duplicate = dayEntries.records.find(({ date, id }) => date === form.date && id !== original?.id);
  const summary = [
    ["Expected Sales", totals.expected],
    ["Actual Sales", totals.actual],
    ["Difference", totals.difference],
    ["Net Collection", totals.net],
    ["Credit Sales", totals.credit],
  ];

  function changeField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setNotice(null);
  }

  function changeQuantity(id, value) {
    setQuantities((current) => ({ ...current, [id]: value }));
    setNotice(null);
  }

  function reset() {
    setOriginal(saved);
    setForm(dayEntryForm(saved));
    setQuantities(entryQuantities(saved));
    setNotice(null);
  }

  function submit(event) {
    event.preventDefault();
    if (loading || missing) return;

    try {
      const entry = buildDayEntry(form, totals, original);
      dayEntries.commit((records) => saveDayEntry(records, entry, original));
      if (editing) setOriginal(entry);
      else reset();
      setNotice({ message: editing ? "Day entry updated successfully." : "Day entry saved successfully." });
    } catch (error) {
      setNotice({ error: error.message || "Unable to save entry." });
    }
  }

  return (
    <main className="min-h-full bg-slate-50 p-4 text-slate-800 lg:p-6">
      <DataLoadingStatus loading={loading} />
      <PageHeader title={editing ? t("Edit Day Entry") : t("Add Day Entry")} description={t("Enter sold quantities and reconcile actual collections.")}>
        {editing && <Link to="/dashboard" className={secondaryButton}>{t("Back to Dashboard")}</Link>}
        <Link to="/items" className={secondaryButton}>{t("Manage Items")}</Link>
      </PageHeader>
      {missing && (
        <p role="alert" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{t("The saved entry could not be found.")} <Link to="/day-entry" className="font-semibold underline">{t("Start a new entry")}</Link>.
        </p>
      )}
      <section aria-label={t("Day entry totals")} className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-5">
        {summary.map(([label, value]) => <MetricCard key={label} label={t(label)} value={formatPaise(value)} negative={value < 0} loading={loading} />)}
      </section>
      <LocalizedForm className="space-y-5" onSubmit={submit} onReset={(event) => {
        event.preventDefault();
        reset();
      }}>
        <DayItemsCard
          date={form.date}
          duplicate={duplicate}
          editing={editing}
          lines={totals.lines}
          quantities={quantities}
          expected={totals.expected}
          loading={loading}
          onDateChange={(date) => changeField("date", date)}
          onQuantityChange={changeQuantity}
        />
        <section className="grid gap-5 xl:grid-cols-3">
          <DayCollectionsCard form={form} loading={loading} onChange={changeField} />
          <DayReconciliation totals={totals} loading={loading} />
        </section>
        {notice?.error && <p role="alert" className="text-sm text-red-700">{translateError(notice.error)}</p>}
        {notice?.message && <p role="status" className="text-sm text-brand-700">{t(notice.message)}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="reset" className={secondaryButton}><RotateCcw size={16} aria-hidden="true" /> {t("Reset")}</button>
          <button type="submit" disabled={loading || missing || Boolean(duplicate) || (!totals.lines.length && !editing)} className={primaryButton}>
            <Save size={16} aria-hidden="true" /> {editing ? t("Update Day Entry") : t("Save Day Entry")}
          </button>
        </div>
      </LocalizedForm>
    </main>
  );
}
