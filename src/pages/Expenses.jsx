import { useLocale } from "../i18n/locale";
import { useMemo, useState } from "react";
import { Banknote, CalendarDays, Download, Plus, Smartphone, Wallet } from "lucide-react";
import { DataLoadError, DataLoadingStatus } from "../components/DataCard";
import MetricCard from "../components/MetricCard";
import PageHeader from "../components/PageHeader";
import { primaryButton, secondaryButton } from "../components/formStyles";
import { useWorkspace } from "../context/workspaceContext";
import ExpenseCategoryCard from "../features/expenses/ExpenseCategoryCard";
import ExpenseForm from "../features/expenses/ExpenseForm";
import ExpenseHistory from "../features/expenses/ExpenseHistory";
import { emptyExpenseFilters, expenseCsvRows, expenseTotal, filterExpenses } from "../features/expenses/expenseRecords";
import { downloadCsv, spreadsheetCsv } from "../lib/csv";

import { today } from "../lib/reportDates";
import { usePagination } from "../lib/usePagination";

export default function Expenses() {
  const { formatPaise, t, translateError } = useLocale();
  const { expenses } = useWorkspace();
  const { records, isLoading, error, commit } = expenses;
  const [filters, setFilters] = useState(emptyExpenseFilters);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState(null);
  const filtered = useMemo(() => filterExpenses(records, filters, t), [records, filters, t]);
  const pagination = usePagination(filtered.length);
  if (error) return <DataLoadError title={t("Expenses")} />;

  const currentDate = today();
  const total = expenseTotal(records);
  const summary = [
    ["Total Expenses", total, Wallet],
    ["Today's Expenses", expenseTotal(records.filter(({ date }) => date === currentDate)), CalendarDays],
    ["Cash Expenses", expenseTotal(records.filter(({ method }) => method === "Cash")), Banknote],
    ["UPI Expenses", expenseTotal(records.filter(({ method }) => method === "UPI")), Smartphone],
  ];

  function open(record = {}) {
    setEditing(record);
    setNotice(null);
  }

  function remove(record) {
    if (!window.confirm(t("Delete expense: {name}?", { name: record.name }))) return;
    try {
      commit((current) => current.filter(({ id }) => id !== record.id));
      if (editing?.id === record.id) setEditing(null);
      setNotice({ message: "Expense deleted." });
    } catch (failure) {
      setNotice({ error: failure.message || "Unable to delete the expense." });
    }
  }

  function finishSave() {
    setEditing(null);
    setNotice({ message: "Expense saved successfully." });
  }

  function changeFilters(next) {
    setFilters(next);
    pagination.setPage(1);
  }

  return (
    <main className="min-h-full bg-slate-50 p-4 text-slate-800 lg:p-6">
      <DataLoadingStatus loading={isLoading} />
      <PageHeader title={t("Expenses")} description={t("Track and manage your business expenses.")}>
        <button type="button" disabled={isLoading} className={secondaryButton} onClick={() => downloadCsv(`expenses-${currentDate}.csv`, spreadsheetCsv(expenseCsvRows(filtered, t)))}>
          <Download size={16} aria-hidden="true" />{t("Export")}</button>
        <button type="button" disabled={isLoading} className={primaryButton} onClick={() => open()}><Plus size={16} aria-hidden="true" /> {t("Add Expense")}</button>
      </PageHeader>
      <section aria-label={t("Expense totals")} className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map(([label, value, icon]) => <MetricCard key={label} label={t(label)} value={formatPaise(value)} icon={icon} loading={isLoading} />)}
      </section>
      <ExpenseCategoryCard records={records} total={total} loading={isLoading} />
      {notice?.error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{translateError(notice.error)}</p>}
      {notice?.message && <p role="status" className="mb-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-700">{t(notice.message)}</p>}
      {editing && <ExpenseForm key={editing.id ?? "new"} expense={editing} commit={commit} onCancel={() => setEditing(null)} onSaved={finishSave} />}
      <ExpenseHistory records={filtered} pagination={pagination} filters={filters} loading={isLoading} onFilterChange={changeFilters} onEdit={open} onDelete={remove} />
    </main>
  );
}
