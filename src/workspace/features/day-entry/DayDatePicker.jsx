// Keep a date input for typing and validation while the calendar handles visual selection.

import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { isValidDateKey, today } from "../../lib/reportDates";
import { fieldClass, secondaryButton } from "../../components/formStyles";

// Keep long groups of Tailwind utilities outside the markup.
const calendarLayoutClasses = [
  "fixed inset-0 m-auto max-w-none max-h-[calc(100dvh_-_24px)] rounded-2xl border",
  "border-slate-200 bg-white p-0 text-slate-900 shadow-[0_14px_48px_#0f172a26]",
  "backdrop:bg-slate-950/40 motion-safe:open:animate-dialog-enter",
  "max-[390px]:w-[calc(100%_-_16px)] [&_:is(button,input,select)]:min-h-10",
  "w-[min(calc(100%_-_24px),25rem)] overflow-auto max-[390px]:[&_select]:text-sm!",
  "max-[390px]:[&_select]:pl-1.5! max-[390px]:[&_select]:pr-0.5!",
].join(" ");

const keyOf = (y, m, d) =>
  `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const parse = (key) => new Date(key + "T00:00:00Z");
const dateKey = (date) => keyOf(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
const step = (date, n) => {
  const next = parse(date);
  next.setUTCDate(next.getUTCDate() + n);
  return dateKey(next);
};
const monthLength = (y, m) => {
  const next = parse(keyOf(y, m, 1));
  next.setUTCMonth(next.getUTCMonth() + 1, 0);
  return next.getUTCDate();
};

export default function DayDatePicker({
  label,
  value,
  onChange,
  disabled = false,
  readOnly = false,
  required = false,
  form,
  clearable = false,
}) {
  const { t, language } = useLocale();
  const id = useId(),
    dialog = useRef(null),
    trigger = useRef(null);
  const currentDate = today(),
    initial = isValidDateKey(value) ? value : currentDate;
  const [open, setOpen] = useState(false);
  const [focusDate, setFocusDate] = useState(initial);
  const [year, month] = focusDate.split("-").map(Number);
  const locale = language === "hi" ? "hi-IN" : language === "mr" ? "mr-IN" : "en-IN";
  const monthName = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" });
  const number = new Intl.NumberFormat(locale, { useGrouping: false });
  const first = keyOf(year, month, 1),
    start = parse(first).getUTCDay();
  const days = monthLength(year, month);
  const months = Array.from({ length: 12 }, (_, i) =>
    monthName.format(parse(keyOf(2024, i + 1, 1))),
  );
  const years = Array.from(
    { length: Math.min(9999, year + 10) - Math.max(1, year - 10) + 1 },
    (_, i) => Math.max(1, year - 10) + i,
  );
  useEffect(() => {
    if (!open) return;
    const el = dialog.current;
    el.showModal();
    el.querySelector("[data-active-day]")?.focus();
    return () => {
      if (el.open) el.close();
    };
  }, [open]);
  function close() {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  function choose(date) {
    onChange(date);
    close();
  }
  function show() {
    if (!disabled && !readOnly) {
      setFocusDate(initial);
      setOpen(true);
    }
  }
  function navigate(y, m) {
    if (y < 1 || y > 9999) return;
    setFocusDate(keyOf(y, m, 1));
  }
  function shiftMonth(delta) {
    const next = parse(first);
    next.setUTCMonth(next.getUTCMonth() + delta);
    navigate(next.getUTCFullYear(), next.getUTCMonth() + 1);
  }
  function keyboard(e, date) {
    const steps = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -parse(date).getUTCDay(),
      End: 6 - parse(date).getUTCDay(),
    };
    if (!Object.hasOwn(steps, e.key)) return;
    e.preventDefault();
    const next = step(date, steps[e.key]);
    if (!isValidDateKey(next)) return;
    setFocusDate(next);
    requestAnimationFrame(() => dialog.current?.querySelector("[data-active-day]")?.focus());
  }
  return (
    <div data-date-field className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div
        data-date-input
        className="focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100 [&_input::-webkit-calendar-picker-indicator]:hidden [&_input:focus-visible]:-outline-offset-2! mt-1 flex min-w-0 items-center rounded-lg border border-slate-200 bg-white"
      >
        <input
          id={id}
          type="date"
          form={form}
          required={required}
          readOnly={readOnly}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 rounded-lg bg-transparent px-3 py-2 text-sm outline-none"
        />
        <button
          type="button"
          ref={trigger}
          aria-label={label + " · " + t("Choose date")}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={disabled || readOnly}
          onClick={show}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-brand-600 hover:bg-brand-50 disabled:opacity-40"
        >
          <CalendarDays size={19} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <dialog
          ref={dialog}
          aria-label={label}
          className={calendarLayoutClasses}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              const r = e.currentTarget.getBoundingClientRect();
              if (
                e.clientX < r.left ||
                e.clientX > r.right ||
                e.clientY < r.top ||
                e.clientY > r.bottom
              )
                close();
            }
          }}
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <h2 className="text-base font-semibold text-slate-900">{label}</h2>
            <button
              type="button"
              aria-label={t("Close")}
              onClick={close}
              className="grid size-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>
          <div className="p-3 sm:p-4">
            <div className="mb-4 flex items-center justify-between gap-1">
              <button
                type="button"
                aria-label={t("Previous month")}
                onClick={() => shiftMonth(-1)}
                disabled={year === 1 && month === 1}
                className="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-brand-700 disabled:opacity-40 hover:bg-brand-50"
              >
                <ChevronLeft size={20} />
              </button>
              <select
                aria-label={t("Month")}
                value={month}
                onChange={(e) => navigate(year, Number(e.target.value))}
                className={fieldClass + " flex-1 w-auto! px-1 font-semibold"}
              >
                {months.map((label, i) => (
                  <option value={i + 1} key={i}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                aria-label={t("Year")}
                value={year}
                onChange={(e) => navigate(Number(e.target.value), month)}
                className={
                  fieldClass +
                  " flex-[0_0_5.2rem] w-[5.2rem]! max-[390px]:basis-[5.1rem] px-1 font-semibold"
                }
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {number.format(y)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label={t("Next month")}
                onClick={() => shiftMonth(1)}
                disabled={year === 9999 && month === 12}
                className="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-brand-700 disabled:opacity-40 hover:bg-brand-50"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-sm text-slate-500">
              {Array.from({ length: 7 }, (_, i) => (
                <span className="py-2" key={i}>
                  {weekday.format(parse(keyOf(2024, 1, 7 + i)))}
                </span>
              ))}
            </div>
            <div className=" grid grid-cols-7 gap-1">
              {Array.from({ length: start }, (_, i) => (
                <span key={"blank" + i} aria-hidden="true" />
              ))}
              {Array.from({ length: days }, (_, i) => {
                const date = keyOf(year, month, i + 1),
                  active = date === focusDate,
                  selected = date === value;
                return (
                  <button
                    key={date}
                    type="button"
                    tabIndex={active ? 0 : -1}
                    data-active-day={active ? "" : undefined}
                    aria-label={fullDate.format(parse(date))}
                    aria-pressed={selected}
                    aria-current={date === currentDate ? "date" : undefined}
                    className={
                      "grid place-items-center min-h-10! w-full rounded-lg text-sm font-medium hover:bg-brand-50 " +
                      (selected
                        ? "bg-brand-600! text-white font-bold!"
                        : date === currentDate
                          ? "border border-brand-600 text-brand-700"
                          : "")
                    }
                    onKeyDown={(e) => keyboard(e, date)}
                    onClick={() => choose(date)}
                  >
                    {number.format(i + 1)}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-3 py-3">
            {clearable ? (
              <button type="button" className={secondaryButton} onClick={() => choose("")}>
                {t("Clear")}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              className={secondaryButton + " text-brand-700"}
              onClick={() => choose(currentDate)}
            >
              {t("Today")}
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}
