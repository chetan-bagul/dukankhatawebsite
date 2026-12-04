import LocalizedForm from "./LocalizedForm";
import { useLocale } from "../i18n/locale";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { dateKey, today } from "../lib/reportDates";

const field = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";
const primary = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed";
const reportPeriods = [
  ["all", "All dates"],
  ["week", "Weekly"],
  ["month", "Monthly"],
  ["custom", "Custom range"],
];

function reportRange(period, weekDate, month, custom) {
  if (period === "week" && weekDate) {
    const monday = new Date(`${weekDate}T00:00:00`);
    monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
    const start = dateKey(monday);
    monday.setDate(monday.getDate() + 6);
    return { start, end: dateKey(monday) };
  }
  if (period === "month" && /^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    const lastDay = new Date(`${month}-01T00:00:00`);
    lastDay.setMonth(lastDay.getMonth() + 1, 0);
    return { start: `${month}-01`, end: dateKey(lastDay) };
  }
  if (period === "custom") return custom;
  return { start: "", end: "" };
}

export default function ReportDateFilter({ appliedRange, onApply, title, headingId, className, compact = false, autoApply = false }) {
  const { t, formatDateRange } = useLocale();
  const [period, setPeriod] = useState("all");
  const [weekDate, setWeekDate] = useState(today);
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [custom, setCustom] = useState({ start: "", end: "" });

  const { start, end } = reportRange(period, weekDate, month, custom);
  const validRange = period === "all" || Boolean(start && end && start <= end);
  const filterChanged = period === "all" ? Boolean(appliedRange) : start !== appliedRange?.start || end !== appliedRange?.end;
  const appliedPeriod = appliedRange ? formatDateRange(appliedRange.start, appliedRange.end) : t("All dates");

  function applySelection(nextPeriod, nextWeek = weekDate, nextMonth = month, nextCustom = custom) {
    if (!autoApply) return;
    if (nextPeriod === "all") {
      if (appliedRange) onApply(null);
      return;
    }

    const next = reportRange(nextPeriod, nextWeek, nextMonth, nextCustom);
    if (next.start && next.end && next.start <= next.end &&
        (next.start !== appliedRange?.start || next.end !== appliedRange?.end)) {
      onApply(next);
    }
  }

  function updateCustomDate(key, value) {
    const next = { ...custom, [key]: value };
    setCustom(next);
    applySelection("custom", weekDate, month, next);
  }

  return (
    <LocalizedForm
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (!autoApply && validRange && filterChanged) onApply(period === "all" ? null : { start, end });
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {compact ? (
          <div className="flex items-center gap-3">
            <CalendarDays size={18} className="shrink-0 text-slate-500" aria-hidden="true" />
            <div>
              <h2 id={headingId} className="text-xs font-medium text-slate-600">{title}</h2>
              <p role="status" className="text-sm font-semibold text-slate-950">{appliedPeriod}</p>
            </div>
          </div>
        ) : <h2 id={headingId} className="text-base font-semibold text-slate-950">{title}</h2>}
        <div role="group" aria-label={t("Report period")} className={compact
          ? "inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1"
          : "inline-flex max-w-full flex-wrap gap-0.5 rounded-xl bg-slate-100 p-1"}>
          {reportPeriods.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => {
                setPeriod(value);
                applySelection(value);
              }}
              className={`min-h-9 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-600 ${compact ? "rounded-md px-2.5" : "rounded-lg px-3"} ${period === value ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900"}`}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>
      {period !== "all" && (
        <div className={`mt-4 flex flex-wrap items-end gap-x-4 gap-y-3 ${compact ? "border-t border-slate-100 pt-4" : ""}`}>
          {period === "week" && (
            <label className="grid w-full max-w-48 gap-1 text-xs font-medium text-slate-600">
              {t("Date in week")}
              <input type="date" className={field} value={weekDate} onChange={(event) => {
                const nextDate = event.target.value;
                setWeekDate(nextDate);
                applySelection("week", nextDate);
              }} />
            </label>
          )}
          {period === "month" && (
            <label className="grid w-full max-w-48 gap-1 text-xs font-medium text-slate-600">
              {t("Month")}
              <input type="month" placeholder={t("YYYY-MM")} className={field} value={month} onChange={(event) => {
                const nextMonth = event.target.value;
                setMonth(nextMonth);
                applySelection("month", weekDate, nextMonth);
              }} />
            </label>
          )}
          {period === "custom" && (
            <>
              <label className="grid w-full max-w-48 gap-1 text-xs font-medium text-slate-600">
                {t("Start date")}
                <input type="date" className={field} value={custom.start} onChange={(event) => updateCustomDate("start", event.target.value)} />
              </label>
              <label className="grid w-full max-w-48 gap-1 text-xs font-medium text-slate-600">
                {t("End date")}
                <input type="date" className={field} value={custom.end} onChange={(event) => updateCustomDate("end", event.target.value)} />
              </label>
            </>
          )}
          {((!compact && !autoApply) || filterChanged) && (
            <p role="status" className={`flex min-h-9 items-center gap-2 text-sm ${validRange ? "text-slate-600" : "text-red-700"}`}>
              <CalendarDays size={16} className="shrink-0" aria-hidden="true" />
              {validRange ? formatDateRange(start, end) : start && end ? t("End date must be on or after the start date.") : t("Choose the report dates.")}
            </p>
          )}
          {compact && !autoApply && <button type="submit" className={`${primary} disabled:opacity-40`} disabled={!validRange || !filterChanged}>{t("Apply filter")}</button>}
        </div>
      )}
      {(!compact || (!autoApply && period === "all" && filterChanged)) && (
        <div className={`mt-4 flex flex-wrap items-center gap-3 ${compact ? "justify-end" : "justify-between"}`}>
          {!compact && <p role="status" className="text-sm text-slate-600">{t("Showing {period}", { period: appliedPeriod })}</p>}
          {!autoApply && <button type="submit" className={`${primary} disabled:opacity-40`} disabled={!validRange || !filterChanged}>{t("Apply filter")}</button>}
        </div>
      )}
    </LocalizedForm>
  );
}
