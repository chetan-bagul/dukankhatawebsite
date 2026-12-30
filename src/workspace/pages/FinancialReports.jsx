// Render report sections with their charts and export controls.

import { useState } from "react";
import {
  ShoppingBag,
  Wallet,
  Receipt,
  Printer,
  Download,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useLocale } from "../i18n/locale";

const sections = [
  "Overview",
  "Sales",
  "Profit & loss",
  "Collections",
  "Expenses",
  "Products",
  "Credit",
];
const metrics = [
  ["sales", "Sales", ShoppingBag],
  ["collections", "Collections", Wallet],
  ["operating", "Expenses", Receipt],
  ["profit", "Profit & loss", TrendingUp],
];
const methods = ["cash", "upi", "bank"];
const colors = ["bg-brand-600", "bg-teal-600", "bg-amber-400"];
const panel = "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5";

function Change({ field, value, before }) {
  const { t, formatNumber } = useLocale();
  if (value == null || before == null) return <span>—</span>;
  const delta = value - before;
  const good = field === "operating" ? delta < 0 : delta > 0;
  return (
    <span className={!delta ? "text-slate-600" : good ? "text-emerald-700" : "text-red-700"}>
      {delta > 0 ? "↑ " : delta < 0 ? "↓ " : ""}
      {before > 0
        ? formatNumber(Math.round((Math.abs(delta) * 1000) / before) / 10) + "%"
        : delta === 0
          ? "0%"
          : t("No percentage")}
    </span>
  );
}

function DailyTrend({ days, labels }) {
  const { t, formatPaise, formatChartDate, formatDate } = useLocale();
  const [field, setField] = useState("sales");
  const color = field === "sales" ? "#2153d4" : "#047857";
  const points = days.filter((day) => day[field] != null);
  const peak = points.reduce((best, row) => (!best || row[field] > best[field] ? row : best), null);
  return (
    <section className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{t("Daily trend")}</h2>
        <div className="flex rounded-xl bg-slate-100 p-1">
          {["sales", "profit"].map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={field === key}
              onClick={() => setField(key)}
              className={
                "rounded-lg px-3 text-sm font-semibold " +
                (field === key ? "bg-white text-brand-700 shadow-sm" : "text-slate-600")
              }
            >
              {t(key === "sales" ? "Sales" : "Profit")}
            </button>
          ))}
        </div>
      </div>
      {peak ? (
        <>
          <p className="my-3 text-sm text-slate-600">
            {t("Peak")} · {formatDate(peak.day)} · <b>{formatPaise(peak[field])}</b>
          </p>
          <div className="h-48 min-w-0 text-xs sm:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={days} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="financeArea" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor={color} stopOpacity={0.2} />
                    <stop offset="1" stopColor={color} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#dbe4ef" />
                <XAxis
                  dataKey="day"
                  tickFormatter={formatChartDate}
                  minTickGap={20}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width="auto"
                  tickFormatter={(v) => "₹" + Number((v / 100).toFixed(2)).toLocaleString("en-IN")}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v) => formatPaise(v)}
                  labelFormatter={(v) => (v ? formatDate(v) : "")}
                />
                <Area
                  dataKey={field}
                  name={t(labels[field])}
                  type="monotone"
                  stroke={color}
                  strokeWidth={3}
                  fill="url(#financeArea)"
                  dot={points.length < 8}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <p className="my-6 text-slate-600">{t(days.length ? "Unknown" : "No records")}</p>
      )}
    </section>
  );
}

export default function FinancialReports({
  exportAll,
  data,
  labels,
  display,
  cards,
  details,
  rankings,
  trends,
  adjustments,
  alerts,
}) {
  const { t, formatPaise } = useLocale();
  const [section, select] = useState("Overview");
  const { totals, previous, days } = data;
  const sum = methods.reduce((n, k) => n + Math.max(0, totals[k] ?? 0), 0);
  const row = (label, value) => (
    <div
      key={label}
      className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-3 text-sm last:border-0"
    >
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
  const payments = (
    <section className={panel}>
      <h2 className="text-lg font-semibold">{t("Payment methods")}</h2>
      <p className="mt-3 text-2xl font-bold">{display("collections", totals.collections)}</p>
      {sum > 0 && methods.every((k) => totals[k] != null && totals[k] >= 0) && (
        <div className="my-4 flex h-2 overflow-hidden rounded-full" aria-hidden="true">
          {methods.map((k, index) => (
            <span
              key={k}
              className={colors[index] + " w-(--share)"}
              style={{ "--share": (totals[k] * 100) / sum + "%" }}
            />
          ))}
        </div>
      )}
      {methods.map((k, index) => (
        <div
          key={k}
          className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-3 text-sm"
        >
          <span>
            <span className={"mr-2 inline-block size-2 rounded-full " + colors[index]} />
            {t(labels[k])}
          </span>
          <b>{display(k, totals[k])}</b>
        </div>
      ))}
      {section === "Overview" && (
        <button
          className="mt-2 flex w-full items-center justify-between font-semibold text-brand-700"
          onClick={() => select("Collections")}
        >
          {t("Collections")} <ArrowRight size={18} />
        </button>
      )}
    </section>
  );
  const show = (key) => (section === key ? "space-y-4" : "hidden print:block print:space-y-4");
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-slate-200 print:hidden">
        <nav
          aria-label={t("Financial reports")}
          className="flex gap-5 min-w-0 overflow-x-auto print:hidden"
        >
          {sections.map((key) => (
            <button
              key={key}
              aria-current={section === key ? "page" : undefined}
              onClick={(e) => {
                select(key);
                e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
              }}
              className={
                "shrink-0 border-b-2 px-1 text-sm font-semibold focus-visible:-outline-offset-2! " +
                (section === key
                  ? "border-brand-600 text-brand-700"
                  : "border-transparent text-slate-600")
              }
            >
              {t(key)}
            </button>
          ))}
        </nav>
        <div className="flex gap-4 text-sm font-semibold text-brand-700">
          <button className="inline-flex items-center gap-2" onClick={exportAll}>
            <Download size={16} /> CSV
          </button>
          <button className="inline-flex items-center gap-2" onClick={() => window.print()}>
            <Printer size={16} />
            {t("Print")}
          </button>
        </div>
      </div>
      {alerts.length > 0 && (
        <details className="rounded-xl border border-amber-200 bg-amber-50 px-4 text-sm text-amber-950">
          <summary className="py-3 font-semibold">
            {totals.profit == null
              ? t("Incomplete profit. Check sold servings, costs and unclassified expenses.")
              : t("Report alerts")}{" "}
            ({alerts.length})
          </summary>
          <ul className="mb-3 list-disc space-y-1 pl-5">
            {alerts.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </details>
      )}
      {section === "Overview" && (
        <div className={show("Overview")}>
          <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 @min-[48rem]:grid-cols-4 print:hidden">
            {metrics.map(([k, target, Icon]) => (
              <button
                type="button"
                key={k}
                onClick={(e) => {
                  select(target);
                  const tabs = e.currentTarget
                    .closest("main")
                    .querySelectorAll("nav[aria-label] button");
                  tabs[sections.indexOf(target)]?.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
                className={
                  "min-w-0 rounded-2xl border p-3 text-left hover:border-brand-400 sm:p-4 " +
                  (k === "profit" && totals[k] != null && totals[k] >= 0
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-slate-200 bg-white")
                }
              >
                <span className="flex flex-wrap items-center justify-between gap-1 text-sm font-medium text-slate-700">
                  {t(labels[k])}
                  <span className="hidden rounded-lg bg-brand-50 p-2 text-brand-700 @min-[40rem]:block">
                    <Icon size={18} />
                  </span>
                </span>
                <strong
                  className={
                    "my-2 block text-[clamp(1rem,3.1cqw,1.75rem)] tracking-tight " +
                    (totals[k] < 0 ? "text-red-700" : "")
                  }
                >
                  {display(k, totals[k])}
                </strong>
                {previous && (
                  <span className="text-sm text-slate-600">
                    <Change field={k} value={totals[k]} before={previous[k]} />{" "}
                    {t("vs prior period")}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="grid gap-4 @min-[46rem]:grid-cols-[1.65fr_1fr] print:hidden">
            <DailyTrend days={days} labels={labels} />
            {payments}
          </div>
          <div className="grid gap-4 @min-[46rem]:grid-cols-[1.65fr_1fr] print:hidden">
            {rankings.sales}
            <section className={panel}>
              <h2 className="mb-2 text-lg font-semibold">{t("Previous period")}</h2>
              {previous ? (
                metrics.map(([k]) =>
                  row(
                    t(labels[k]),
                    previous[k] == null || totals[k] == null ? (
                      "—"
                    ) : (
                      <>
                        {formatPaise(previous[k])} ·{" "}
                        <Change field={k} before={previous[k]} value={totals[k]} />
                      </>
                    ),
                  ),
                )
              ) : (
                <p className="text-sm text-slate-600">{t("No records")}</p>
              )}
            </section>
          </div>
        </div>
      )}
      <div className={show("Sales")}>
        {cards(["sales", "estimate", "difference", "refunds", "discounts"])}
        {adjustments}
        {section === "Sales" && trends}
        {details.days}
        {details.entries}
      </div>
      <div className={show("Profit & loss")}>
        <section className={panel}>
          <h2 className="font-semibold">{t("Profit & loss")}</h2>
          {["sales", "cogs", "gross", "operating", "loss", "unclassified", "profit", "margin"].map(
            (k) => row(t(labels[k]), display(k, totals[k])),
          )}
        </section>
        {rankings.gross}
      </div>
      <div className={show("Collections")}>
        {section === "Collections" && payments}
        {cards(["collections", "cash", "upi", "bank", "cashFlow"])}
      </div>
      <div className={show("Expenses")}>
        {cards(["operating", "purchases", "paid", "loss", "unclassified"])}
        {rankings.expenses}
        {details.categories}
      </div>
      <div className={show("Products")}>
        {rankings.quantity}
        {details.products}
        {details.batches}
        {section === "Products" && details.consumption}
        {details.ingredients}
        {details.low}
      </div>
      <div className={show("Credit")}>
        {cards(["given", "recovery", "pendingCredit", "advances"])}
      </div>

      <div className={section === "Credit" || section === "Products" ? "" : "hidden print:block"}>
        <h2 className="mb-3 font-semibold">{t("Current balances across all dates")}</h2>
        {cards(["outstanding", "pendingCustomers", "supplierDue", "inventory", "lowStock"])}
      </div>
    </>
  );
}
