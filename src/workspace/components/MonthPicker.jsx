// Convert distance from the selected row into wheel rotation and opacity at scroll time.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocale } from "../i18n/locale";

const ROW = 32;
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);
const YEARS = Array.from({ length: 201 }, (_, index) => 1900 + index);

function Wheel({ values, value, onChange, label, format }) {
  const list = useRef(null);
  const timer = useRef(null);
  const callback = useRef(onChange);
  const selected = useRef(value);
  const initial = values.indexOf(value);
  const [position, setPosition] = useState(Math.max(0, initial));

  useLayoutEffect(() => {
    callback.current = onChange;
    selected.current = value;
  }, [onChange, value]);

  useLayoutEffect(() => {
    const element = list.current;
    const index = Math.max(0, values.indexOf(value));
    if (Math.abs(element.scrollTop / ROW - index) > 0.5) {
      element.scrollTop = index * ROW;
    }
  }, [value, values]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleScroll(event) {
    const element = event.currentTarget;
    const next = element.scrollTop / ROW;
    setPosition(next);
    clearTimeout(timer.current);
    // Commit only after the wheel settles, not on every scroll frame.
    timer.current = setTimeout(() => {
      const index = Math.max(0, Math.min(values.length - 1, Math.round(element.scrollTop / ROW)));
      if (values[index] !== selected.current) callback.current(values[index]);
    }, 180);
  }

  function moveTo(index) {
    const target = Math.max(0, Math.min(values.length - 1, index));
    list.current.scrollTo({
      top: target * ROW,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <div className="min-w-0 flex-1">
      <div
        ref={list}
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={values[0]}
        aria-valuemax={values.at(-1)}
        aria-valuenow={value}
        aria-valuetext={format(value)}
        onScroll={handleScroll}
        onKeyDown={(event) => {
          const index = Math.round(list.current.scrollTop / ROW);
          const targets = {
            ArrowUp: index - 1,
            ArrowDown: index + 1,
            Home: 0,
            End: values.length - 1,
            PageUp: index - 5,
            PageDown: index + 5,
          };
          if (Object.hasOwn(targets, event.key)) {
            event.preventDefault();
            moveTo(targets[event.key]);
          }
        }}
        className="relative h-40 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-md py-16 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        {values.map((item, index) => {
          const distance = index - position;
          const depth = Math.min(2.5, Math.abs(distance));
          return (
            <div
              key={item}
              aria-hidden="true"
              className="flex h-8 snap-center items-center justify-center"
            >
              <button
                type="button"
                tabIndex={-1}
                onClick={() => moveTo(index)}
                className="opacity-(--fade) transform-(--wheel) h-8 w-full whitespace-nowrap text-center text-base font-medium text-brand-800"
                style={{
                  "--fade": Math.max(0.12, 1 - depth * 0.36),
                  "--wheel": `perspective(180px) rotateX(${Math.max(-55, Math.min(55, -distance * 24))}deg) scale(${1 - depth * 0.09})`,
                }}
              >
                {format(item)}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MonthPicker({ value, onChange }) {
  const { language, t, formatYear } = useLocale();
  const [year, month] = value.split("-").map(Number);
  const monthFormat = new Intl.DateTimeFormat(`${language}-IN`, { month: "long" });
  const formatMonth = (item) => monthFormat.format(new Date(2000, item - 1, 1));
  const latest = useRef({ year, month });
  useLayoutEffect(() => {
    latest.current = { year, month };
  }, [year, month]);
  function emit(part, next) {
    latest.current = { ...latest.current, [part]: next };
    const current = latest.current;
    onChange(`${current.year}-${String(current.month).padStart(2, "0")}`);
  }

  return (
    <div
      role="group"
      aria-label={t("Select month")}
      className="relative isolate flex w-[260px] max-w-full rounded-xl border border-brand-100 bg-white px-2 shadow-lg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-1/2 -z-10 h-8 -translate-y-1/2 rounded-md bg-brand-100"
      />
      <Wheel
        values={MONTHS}
        value={month}
        onChange={(next) => emit("month", next)}
        label={t("Month")}
        format={formatMonth}
      />
      <Wheel
        values={YEARS}
        value={year}
        onChange={(next) => emit("year", next)}
        label={t("Year")}
        format={formatYear}
      />
    </div>
  );
}
