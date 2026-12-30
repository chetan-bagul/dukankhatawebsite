// Choose the reporting period and position the month picker relative to the trigger.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronDown } from "lucide-react";
import { reportFilterRange, today } from "../lib/reportDates";
import { useLocale } from "../i18n/locale";
import MonthPicker from "./MonthPicker";

const field =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";
const periods = [
  ["all", "All Data"],
  ["month", "Monthly"],
  ["custom", "Custom range"],
];

export default function ReportDateFilter({
  appliedRange,
  onApply,
  title,
  headingId,
  className,
  compact = false,
}) {
  const { t, formatDate } = useLocale();
  const [period, setPeriod] = useState("all");
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [custom, setCustom] = useState({ start: "", end: "" });
  const [open, setOpen] = useState(false);
  const anchor = useRef(null);
  const popup = useRef(null);
  const [placement, setPlacement] = useState({ left: 0, top: 0, width: 260 });
  const trigger = useRef(null);
  const result = reportFilterRange(period, month, custom);
  const summary = appliedRange
    ? `${formatDate(appliedRange.start)} – ${formatDate(appliedRange.end)}`
    : t("All Data");

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!anchor.current?.contains(event.target) && !popup.current?.contains(event.target))
        setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    function reposition() {
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(260, window.innerWidth - 24);
      setPlacement({
        width,
        left: Math.max(
          12,
          Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 12),
        ),
        top:
          rect.bottom + 170 > window.innerHeight && rect.top > 170
            ? rect.top - 170
            : rect.bottom + 8,
      });
    }
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function apply(nextPeriod, nextMonth, nextCustom) {
    const next = reportFilterRange(nextPeriod, nextMonth, nextCustom);
    if (next.valid) onApply(next.range);
  }

  function selectPeriod(next) {
    if (next === "month") {
      const rect = trigger.current.getBoundingClientRect();
      const width = Math.min(260, window.innerWidth - 24);
      setPlacement({
        width,
        left: Math.max(
          12,
          Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 12),
        ),
        top:
          rect.bottom + 170 > window.innerHeight && rect.top > 170
            ? rect.top - 170
            : rect.bottom + 8,
      });
    }
    setPeriod(next);
    setOpen(next === "month" && (period !== "month" || !open));
    if (next !== period) apply(next, month, custom);
  }

  function selectMonth(next) {
    setMonth(next);
    apply("month", next, custom);
  }

  function changeCustom(key, value) {
    const next = { ...custom, [key]: value };
    setCustom(next);
    apply("custom", month, next);
  }

  return (
    <section className={className} aria-labelledby={headingId}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {compact ? (
          <div className="flex items-center gap-3">
            <CalendarDays size={18} className="shrink-0 text-brand-600" aria-hidden="true" />
            <div>
              <h2 id={headingId} className="text-xs font-medium text-slate-600">
                {t(title)}
              </h2>
              <p role="status" className="text-sm font-semibold text-slate-950">
                {summary}
              </p>
            </div>
          </div>
        ) : (
          <h2 id={headingId} className="text-base font-semibold text-slate-950">
            {t(title)}
          </h2>
        )}
        <div
          role="group"
          aria-label={t("Report period")}
          className="inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1"
        >
          {periods.map(([value, label]) => (
            <div
              key={value}
              ref={value === "month" ? anchor : undefined}
              className={value === "month" ? "relative" : undefined}
            >
              <button
                ref={value === "month" ? trigger : undefined}
                type="button"
                aria-pressed={period === value}
                aria-expanded={value === "month" ? open : undefined}
                onClick={() => selectPeriod(value)}
                className={`inline-flex min-h-9 items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-600 ${period === value ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900"}`}
              >
                {t(label)}
                {value === "month" && <ChevronDown size={14} aria-hidden="true" />}
              </button>
              {value === "month" &&
                open &&
                createPortal(
                  <div
                    ref={popup}
                    className="fixed z-[100] left-(--x) top-(--y) w-(--width)"
                    style={{
                      "--x": placement.left + "px",
                      "--y": placement.top + "px",
                      "--width": placement.width + "px",
                    }}
                  >
                    <MonthPicker value={month} onChange={selectMonth} />
                  </div>,
                  document.body,
                )}
            </div>
          ))}
        </div>
      </div>
      {period === "custom" && (
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="grid w-full max-w-48 gap-1 text-xs font-medium text-slate-600">
            {t("Start date")}
            <input
              type="date"
              className={field}
              value={custom.start}
              onChange={(event) => changeCustom("start", event.target.value)}
            />
          </label>
          <label className="grid w-full max-w-48 gap-1 text-xs font-medium text-slate-600">
            {t("End date")}
            <input
              type="date"
              className={field}
              value={custom.end}
              onChange={(event) => changeCustom("end", event.target.value)}
            />
          </label>
          {!result.valid ? (
            <p role="alert" className="text-sm text-red-700">
              {t(result.error)}
            </p>
          ) : (
            !custom.end && (
              <p className="text-xs text-slate-600">
                {t("Leave end date empty to include records through today.")}
              </p>
            )
          )}
        </div>
      )}
      {!compact && (
        <p role="status" className="mt-3 text-sm text-slate-600">
          {t("Showing {period}", { period: summary })}
        </p>
      )}
    </section>
  );
}
