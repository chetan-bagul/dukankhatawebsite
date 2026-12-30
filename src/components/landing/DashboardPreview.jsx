// Use sample data for the public chart. Tailwind reads bar percentages and colours from
// variables at render time.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BarChart3, CalendarDays } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useLocale } from "../../i18n/locale";
import { landingMessages } from "../../i18n/landingMessages";
import { makeDemoEntries, summarize } from "./dashboardPreviewData";

const palette = {
  cash: "#2563eb",
  upi: "#0f766e",
  credit: "#7c3aed",
  expenses: "#b45309",
  collection: "#2563eb",
  sales: "#0f172a",
  net: "#475569",
};
const metricKeys = ["cash", "upi", "credit", "expenses", "collection", "sales", "net"];
const summaryKeys = ["sales", "collection", "credit", "expenses", "net"];

// Respect the device's motion setting, including changes made while the page is open.
const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function getReducedMotion() {
  return window.matchMedia(motionQuery).matches;
}
const getServerReducedMotion = () => true;

function AnimatedAmount({ value, format, reducedMotion, duration = 1000 }) {
  const [shown, setShown] = useState(() => (reducedMotion ? value : 0));
  const current = useRef(shown);

  useEffect(() => {
    if (reducedMotion) {
      current.current = value;
      return;
    }
    const from = current.current;
    const started = performance.now();
    let frameId;
    const animate = (now) => {
      const progress = Math.max(0, Math.min((now - started) / duration, 1));
      const eased = 1 - (1 - progress) ** 3;
      const next = progress === 1 ? value : from + (value - from) * eased;
      current.current = next;
      setShown(next);
      if (progress < 1) frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [value, reducedMotion, duration]);

  return (
    <>
      {/* Screen readers receive the final value, never intermediate animation frames. */}
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden="true" data-animated-amount>
        {format(reducedMotion ? value : Math.round(shown))}
      </span>
    </>
  );
}

export default function DashboardPreview() {
  const { language } = useLocale();
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const text = landingMessages[language] ?? landingMessages.en;
  const locale = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" }[language] ?? "en-IN";
  const entries = useMemo(() => makeDemoEntries(), []);
  const [period, setPeriod] = useState("month");
  const [selected, setSelected] = useState(["sales", "collection", "expenses"]);
  const records = useMemo(
    () => (period === "month" ? entries.filter((row) => row.inMonth) : entries.slice(-3)),
    [entries, period],
  );
  const totals = useMemo(() => summarize(records), [records]);
  const money = (n) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);
  const dateFormat = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const dateLabel = (d) => dateFormat.format(new Date(d + "T00:00:00Z"));
  const periodLabel = dateLabel(records[0].date) + " – " + dateLabel(records.at(-1).date);
  const payments = ["cash", "upi", "credit"];
  const paymentTotal = payments.reduce((sum, key) => sum + totals[key], 0);
  function toggle(key) {
    setSelected((previous) =>
      previous.includes(key)
        ? previous.length === 1
          ? previous
          : previous.filter((item) => item !== key)
        : [...previous, key],
    );
  }
  return (
    <section
      aria-label={text.dashboard}
      className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-[0_14px_40px_#1e3a8a12]"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold sm:text-base">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-100 text-brand-700">
            <BarChart3 size={19} />
          </span>
          {text.dashboard}
        </div>
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
          {text.sample}
        </span>
      </header>
      <div className="p-3 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold sm:text-2xl">{text.overview}</h2>
          <div className="inline-flex max-w-full rounded-xl border border-slate-200 bg-white p-1">
            {[
              ["3", text.three],
              ["month", text.month],
            ].map(([key, label]) => (
              <button
                type="button"
                key={key}
                aria-pressed={period === key}
                onClick={() => setPeriod(key)}
                className="min-h-11 rounded-lg px-3 text-sm font-semibold text-brand-700 aria-pressed:bg-brand-600 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                {label}
              </button>
            ))}
          </div>
          <span
            aria-live="polite"
            title={text.period}
            className="flex items-center gap-2 text-sm text-slate-600"
          >
            <CalendarDays size={16} />
            {periodLabel}
          </span>
        </div>
        <div className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 lg:grid-cols-5">
          {summaryKeys.map((key, i) => (
            <div
              key={key}
              className={
                "min-w-0 px-3 py-4 sm:px-4 " +
                (i === 0 ? "col-span-2 bg-brand-50 lg:col-span-1" : "bg-white")
              }
            >
              <p className="text-sm text-slate-600">{text[key]}</p>
              <p className="mt-1 wrap-anywhere text-xl font-bold tracking-tight tabular-nums sm:text-2xl">
                <AnimatedAmount value={totals[key]} format={money} reducedMotion={reducedMotion} />
              </p>
            </div>
          ))}
        </div>
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
            <h3 className="mb-3 font-semibold">{text.analytics}</h3>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {metricKeys.map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={selected.includes(key)}
                  onClick={() => toggle(key)}
                  className="flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-2 text-xs text-slate-600 aria-pressed:bg-brand-50 aria-pressed:font-semibold aria-pressed:text-slate-900 focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  <span
                    aria-hidden="true"
                    className="bg-(--series) h-0.5 w-3 rounded-full"
                    style={{ "--series": palette[key] }}
                  />
                  {text[key]}
                </button>
              ))}
            </div>
            <div className="h-64 min-w-0 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={records} margin={{ right: 8, left: 0, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={dateLabel}
                    minTickGap={26}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    width={46}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(n) =>
                      new Intl.NumberFormat(locale, { notation: "compact" }).format(n)
                    }
                  />
                  <Tooltip labelFormatter={dateLabel} formatter={(value) => money(value)} />
                  {selected.map((key) => (
                    <Line
                      key={key}
                      name={text[key]}
                      dataKey={key}
                      stroke={palette[key]}
                      strokeWidth={2}
                      dot={false}
                      strokeDasharray={key === "collection" ? "5 3" : undefined}
                      isAnimationActive={!reducedMotion}
                      animationBegin={0}
                      animationDuration={650}
                      animationEasing="ease-out"
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
            <h3 className="mb-4 font-semibold">{text.payments}</h3>
            <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
              {payments.map((key) => (
                <span
                  key={key}
                  className="bg-(--series) w-(--share) motion-safe:transition-[width] motion-safe:duration-600 motion-safe:ease-out"
                  style={{
                    "--series": palette[key],
                    "--share": paymentTotal ? (totals[key] / paymentTotal) * 100 + "%" : "0%",
                  }}
                />
              ))}
            </div>
            <dl className="mt-3 divide-y divide-slate-100">
              {[...payments, "expenses"].map((key) => (
                <div
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <dt className="flex items-center gap-2 text-slate-600">
                    <span
                      className="bg-(--series) size-2.5 rounded-full"
                      style={{ "--series": palette[key] }}
                    />
                    {text[key]}
                  </dt>
                  <dd className="font-semibold tabular-nums">{money(totals[key])}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">{text.expenseNote}</p>
          </section>
        </div>
      </div>
    </section>
  );
}
