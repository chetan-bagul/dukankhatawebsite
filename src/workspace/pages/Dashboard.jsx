// Load the selected period and pass normalized totals to the overview and report components.

import OverviewActivity from "../features/dashboard/OverviewActivity";
import { financialReportsEnabled } from "../../featureFlags";
import FinancialReports from "./FinancialReports";
import PageLoader from "../components/PageLoader";
import FeedbackPanel from "../../components/feedback/FeedbackPanel";
import Adjustments from "../features/dashboard/Adjustments";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import OverviewSummary from "../features/dashboard/OverviewSummary";
import CollectionAnalytics from "../features/dashboard/CollectionAnalytics";
import PaymentBreakdown from "../features/dashboard/PaymentBreakdown";
import { overviewRow } from "../features/dashboard/overviewRow";
import {
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  FileChartColumn,
  ArrowLeft,
  Download,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { useBusiness } from "../context/businessContext";
import { useLocale } from "../i18n/locale";
import { operation } from "../features/operations/operationsApi";
import { indiaDate, period } from "../features/dashboard/period";
import { spreadsheetCsv, downloadCsv } from "../lib/csv";
import { primaryButton, secondaryButton, fieldClass } from "../components/formStyles";
import { usePagination } from "../lib/usePagination";
import Pagination from "../components/Pagination";

// Keep long groups of Tailwind utilities outside the markup.
const overviewLayoutClasses = [
  "[&_fieldset]:min-w-0 [&_fieldset_button]:text-sm [&_dd]:max-w-full",
  "@max-[661px]/finance:[&_dl>div]:p-3",
  "@max-[661px]/finance:[&_section_dd]:text-[clamp(16px,4.5cqw,22px)]",
  "@max-[661px]/finance:[&_section_dl>div:first-child_dd]:text-[26px]",
  "@max-[661px]/finance:[&_fieldset_button]:flex-auto",
  "@max-[661px]/finance:[&_fieldset_button]:justify-center",
  "@max-[346px]/finance:[&_section_dl]:flex @max-[346px]/finance:[&_section_dl]:flex-col",
  "@max-[346px]/finance:[&_section_dl>div]:flex",
  "@max-[346px]/finance:[&_section_dl>div]:flex-wrap",
  "@max-[346px]/finance:[&_section_dl>div]:justify-between",
  "@max-[346px]/finance:[&_section_dl>div]:items-center",
  "@max-[346px]/finance:[&_section_dl>div]:gap-1",
  "@max-[346px]/finance:[&_section_dl>div:first-child_dd]:text-[21px]! @container",
].join(" ");

const reportLayoutClasses = [
  "finance @container/finance wrap-anywhere tabular-nums",
  "[&_:is(button,summary,nav_a,select,input)]:min-h-11",
  "[&_:is(button,summary,nav_a,select,input)]:max-w-full [&_summary]:cursor-pointer",
  "[&_:focus-visible]:outline-3 [&_:focus-visible]:outline-brand-500",
  "[&_[role=region]:focus-visible]:-outline-offset-3 [&_.shadow-sm]:shadow-none",
  "[&_:is(h1,h2,h3,dt,dd)]:leading-[1.36] [&_.recharts-tooltip-wrapper]:max-w-full",
  "[&_.recharts-tooltip-wrapper]:text-sm [&_.recharts-default-tooltip]:whitespace-normal!",
  "print:[&_table]:whitespace-normal print:[&_table]:text-[9pt]!",
  "print:[&_:is(td,th)]:p-[3px] print:[&_tr]:break-inside-avoid",
  "@max-[661px]/finance:[&_header>button]:w-full @max-[661px]/finance:[&_.text-xs]:text-sm",
  "@max-[346px]/finance:[&_.grid.grid-cols-2:not(nav)]:grid-cols-1 mx-auto min-h-full",
  "max-w-[100rem] space-y-4 bg-slate-50 p-3 text-slate-900 sm:p-5 lg:p-7",
].join(" ");

const panel = "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";
const labels = {
  refunds: "Refunds",
  discounts: "Discounts",
  discarded: "Discarded servings",
  entries: "Original day entries",
  day: "Date",
  sales: "Actual sales",
  estimate: "Expected Sales",
  cash: "Cash",
  upi: "UPI",
  bank: "Bank Transfer",
  given: "Credit Given",
  recovery: "Credit Received",
  advances: "Cash given",
  pendingCredit: "Unposted credit",
  collections: "Collections",
  cashFlow: "Net cash flow",
  operating: "Operating expenses",
  purchases: "Purchases",
  paid: "Payments made",
  loss: "Stock losses",
  unclassified: "Unclassified",
  cogs: "Cost of goods sold",
  gross: "Gross profit",
  profit: "Operating profit",
  margin: "Profit margin",
  difference: "Sales difference",
  outstanding: "Current Outstanding",
  pendingCustomers: "Customers with dues",
  supplierDue: "Supplier dues",
  inventory: "Inventory value",
  lowStock: "Low stock",
  name: "Name",
  quantity: "Quantity",
  version: "Recipe version",
  jars: "Batches",
  cost: "Cost",
  perJar: "Cost per batch",
  perServing: "Cost per serving",
  produced: "Produced",
  sold: "Sold",
  remaining: "Remaining batch cost",
  unit: "Unit",
  amount: "Amount",
  monthly: "Monthly sales",
  days: "Daily results",
  products: "Products and recipes",
  ingredients: "Ingredient consumption",
  batches: "Production history",
  categories: "Operating expenses",
  low: "Low stock",
  id: "ID",
};
const primary = ["sales", "collections", "profit", "operating"];
const other = [
  "refunds",
  "discounts",
  "estimate",
  "difference",
  "cash",
  "upi",
  "bank",
  "given",
  "recovery",
  "pendingCredit",
  "advances",
  "cogs",
  "gross",
  "margin",
  "purchases",
  "paid",
  "loss",
  "unclassified",
  "cashFlow",
];
const current = ["outstanding", "pendingCustomers", "supplierDue", "inventory", "lowStock"];
const tables = {
  days: ["day", ...primary, ...other],
  products: ["name", "version", "quantity", "sales", "cogs", "gross"],
  entries: ["day", "id", "cash", "upi", "given", "sales", "cogs"],
  batches: [
    "day",
    "id",
    "name",
    "version",
    "jars",
    "produced",
    "sold",
    "discarded",
    "cost",
    "perJar",
    "perServing",
    "remaining",
  ],
  ingredients: ["day", "name", "quantity", "unit", "cost"],
  categories: ["name", "amount"],
  low: ["name", "quantity", "unit"],
};
const numeric = [
  "discarded",
  "quantity",
  "jars",
  "produced",
  "sold",
  "pendingCustomers",
  "lowStock",
  "version",
  "id",
];
const actions = [
  ["Add Day Entry", "/day-entry"],
  ["Add Purchase", "/inventory?view=purchases&add=1"],
  ["Add Expense", "/expenses?add=1"],
  ["Add Customer", "/credit-customers?add=1"],
  ["Receive Payment", "/credit-customers?receive=1"],
  ["Inventory", "/inventory"],
];
function useDisplay() {
  const { t, formatPaise, formatDate, formatNumber } = useLocale();
  return (k, v) => {
    if (v == null) return t("Unknown");
    if (k === "day") return formatDate(v);
    if (k === "name" || k === "unit") return t(v);
    if (k === "margin") return formatNumber(v) + "%";
    if (k === "version" && !v) return "—";
    return numeric.includes(k) ? formatNumber(v) : formatPaise(v);
  };
}

function Details({ section, rows }) {
  const { t } = useLocale(),
    display = useDisplay(),
    pager = usePagination(rows.length, 12);
  const cols = tables[section];
  return (
    <section
      className={
        panel +
        " min-w-0 max-w-full [&_table]:text-sm [&_thead]:bg-slate-50 @max-[661px]/finance:p-3 print:first-of-type:block"
      }
    >
      <h2 className="mb-3 font-semibold">{t(labels[section])}</h2>
      {section === "products" && (
        <p className="mb-3 text-xs text-slate-500">
          {t("Sold units at saved prices. Actual receipts may differ.")}
        </p>
      )}
      {!rows.length ? (
        <p className="text-sm text-slate-500">{t("No records")}</p>
      ) : (
        <>
          <div className="overflow-auto" tabIndex={0} role="region" aria-label={t(labels[section])}>
            <table className="w-full whitespace-nowrap text-right text-sm tabular-nums">
              <thead className="bg-slate-50 text-xs text-slate-600">
                <tr>
                  {cols.map((k) => (
                    <th
                      key={k}
                      className={
                        "p-3 first:text-left " +
                        (section === "days" &&
                        ![
                          "day",
                          "sales",
                          "collections",
                          "operating",
                          "cogs",
                          "gross",
                          "loss",
                          "profit",
                          "margin",
                        ].includes(k)
                          ? "print:hidden"
                          : "")
                      }
                    >
                      {t(
                        section === "products" && k === "sales" ? "Sales at list price" : labels[k],
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={i}
                    className={
                      "border-b border-slate-100 " +
                      (i < pager.start || i >= pager.end ? "hidden print:table-row" : "")
                    }
                  >
                    {cols.map((k) => (
                      <td
                        key={k}
                        className={
                          "p-3 first:text-left " +
                          (section === "days" &&
                          ![
                            "day",
                            "sales",
                            "collections",
                            "operating",
                            "cogs",
                            "gross",
                            "loss",
                            "profit",
                            "margin",
                          ].includes(k)
                            ? "print:hidden"
                            : "")
                        }
                      >
                        {display(k, row[k])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="print:hidden">
            <Pagination pagination={pager} label={t(labels[section])} />
          </div>
        </>
      )}
    </section>
  );
}

// Scale each bar against the largest value and pass the calculated percentage to Tailwind.
function Ranking({ title, rows, field }) {
  const { t } = useLocale(),
    display = useDisplay();
  const list = rows
    .filter((r) => r[field] != null)
    .sort((a, b) => b[field] - a[field])
    .slice(0, 5);
  const max = Math.max(1, ...list.map((r) => Math.abs(r[field])));
  return (
    <section className={panel}>
      <h3 className="mb-4 font-semibold">{t(title)}</h3>
      {!list.length && <p className="text-sm text-slate-500">{t("No records")}</p>}
      {list.map((r, i) => (
        <div key={i} className="mb-3">
          <div className="flex justify-between gap-2 text-sm">
            <span className="truncate">
              {t(r.name)}
              {r.version ? " · v" + r.version : ""}
            </span>
            <b>{display(field, r[field])}</b>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className={"w-(--share) h-full " + (r[field] < 0 ? "bg-rose-500" : "bg-brand-600")}
              style={{ "--share": (Math.abs(r[field]) / max) * 100 + "%" }}
            />
          </div>
        </div>
      ))}
    </section>
  );
}

function Trend({ days, monthly }) {
  const { t, formatPaise } = useLocale();
  const [chart, setChart] = useState("sales");
  const options = {
    sales: ["sales", "operating", "profit"],
    collections: ["cash", "upi", "bank"],
    given: ["given", "recovery"],
    monthly: ["sales"],
  };
  const rows = chart === "monthly" ? monthly : days;
  return (
    <section className={panel + " print:hidden"}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{t("Trends")}</h2>
        <select
          aria-label={t("Trends")}
          className={fieldClass + " sm:max-w-xs"}
          value={chart}
          onChange={(e) => setChart(e.target.value)}
        >
          {Object.keys(options).map((k) => (
            <option key={k} value={k}>
              {t(labels[k])}
            </option>
          ))}
        </select>
      </div>
      <div className="h-64 min-w-0 text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="day" minTickGap={22} />
            <YAxis tickFormatter={(v) => "₹" + v / 100} width={70} />
            <Tooltip formatter={(value) => formatPaise(value)} />
            <Legend />
            {options[chart].map((key, i) =>
              key === "profit" ? (
                <Line
                  key={key}
                  dataKey={key}
                  name={t(labels[key])}
                  stroke="#4f46e5"
                  strokeWidth={2}
                  connectNulls={false}
                />
              ) : (
                <Bar
                  key={key}
                  dataKey={key}
                  name={t(labels[key])}
                  maxBarSize={46}
                  fill={["#1d4ed8", "#d97706", "#64748b"][i]}
                  radius={[4, 4, 0, 0]}
                />
              ),
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function Consumption({ items }) {
  const { t, formatNumber } = useLocale();
  const [choice, select] = useState("");
  const key = (r) => r.name + " · " + r.unit;
  const options = [...new Set(items.map(key))];
  const selected = options.includes(choice) ? choice : options[0];
  const series = items.filter((r) => key(r) === selected).reverse();
  return (
    <section className={panel + " print:hidden"}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{t("Ingredient consumption")}</h2>
        <select
          aria-label={t("Ingredient consumption")}
          className={fieldClass + " sm:max-w-xs"}
          value={selected}
          onChange={(e) => select(e.target.value)}
        >
          {options.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <div className="h-48 text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={series}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip formatter={(v) => formatNumber(v)} />
            <Line name={selected} dataKey="quantity" stroke="#1d4ed8" strokeWidth={2} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

// Select the presentation for the requested view while keeping the data request in Dashboard.
function Results({ businessId, refresh, data, report, dates }) {
  const { t } = useLocale(),
    display = useDisplay();
  const { totals, previous, days, products, low } = data;
  const values = { ...totals, ...data.stock, ...data.balances };
  if (!report) {
    // The existing chart receives newest-first rows and reverses them for display.
    const summary = overviewRow(totals);
    const rows = days.map(overviewRow).reverse();
    return (
      <div className={overviewLayoutClasses}>
        <OverviewSummary totals={summary} />
        <div className="grid min-w-0 gap-4 @4xl:grid-cols-[minmax(0,2.25fr)_minmax(15rem,1fr)]">
          <CollectionAnalytics records={rows} />
          <PaymentBreakdown totals={summary} />
        </div>
        <OverviewActivity entries={data.entries} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
          <span>{t("Net collection is total collection less recorded expenses.")}</span>
          <button className={secondaryButton + " print:hidden"} onClick={exportAll}>
            <Download size={16} />
            {t("Export CSV")}
          </button>
        </div>
      </div>
    );
  }
  const alerts = [];
  if (values.profit == null)
    alerts.push(t("Incomplete profit. Check sold servings, costs and unclassified expenses."));
  if (values.pendingCredit) alerts.push(t("Unposted credit"));
  if (values.difference)
    alerts.push(t("Sales difference") + " " + display("difference", values.difference));
  if (values.pendingCustomers)
    alerts.push(t("Customers with dues") + " · " + values.pendingCustomers);
  if (low.length)
    alerts.push(
      t("Low stock") +
        " · " +
        low
          .slice(0, 4)
          .map((item) => item.name)
          .join(", "),
    );
  if (previous) {
    if (previous.profit != null && values.profit != null && values.profit < previous.profit)
      alerts.push(t("Profit fell from the previous period."));
    if (values.operating > previous.operating)
      alerts.push(t("Operating costs rose from the previous period."));
    if (values.loss > previous.loss) alerts.push(t("Stock losses increased."));
  }
  const thin = products.filter((p) => p.sales > 0 && p.gross != null && p.gross < p.sales * 0.1);
  if (thin.length) alerts.push(t("Margin below 10%") + " · " + thin.map((p) => p.name).join(", "));
  function exportAll() {
    const rows = [
      [t("Date"), ...dates],
      [t("Amount"), "INR"],
    ];
    if (data.usesEstimates) rows.push([t("Profit includes estimated costs.")]);
    const raw = (k, v) =>
      v == null
        ? t("Unknown")
        : numeric.includes(k) || ["day", "name", "unit", "margin"].includes(k)
          ? v
          : v / 100;
    for (const key of [...primary, ...other, ...current])
      rows.push([t(labels[key]), raw(key, values[key])]);
    for (const [name, cols] of Object.entries(tables)) {
      rows.push(
        [],
        [t(labels[name])],
        cols.map((k) =>
          t(name === "products" && k === "sales" ? "Sales at list price" : labels[k]),
        ),
      );
      for (const row of data[name] ?? []) rows.push(cols.map((k) => raw(k, row[k])));
    }
    rows.push(
      [],
      [t("Financial adjustments")],
      [t("Date"), t("Day Entry"), t("Type"), t("Amount"), t("Correction reason")],
    );
    for (const a of data.adjustments ?? [])
      rows.push([
        a.day,
        a.dayEntryId,
        t({ REFUND: "Refund", DISCOUNT: "Discount", WASTE: "Discarded servings" }[a.kind]),
        a.amountPaise / 100,
        a.reason,
      ]);
    downloadCsv("DukaanKhata-" + dates[1] + ".csv", spreadsheetCsv(rows));
  }
  const cards = (keys) => (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {keys.map((k) => (
        <div key={k} className={panel + (k === "profit" ? " ring-1 ring-brand-600" : "")}>
          <p className="text-sm font-medium text-slate-500">{t(labels[k])}</p>
          <p
            className={
              "mt-2 break-words text-lg font-bold tabular-nums " +
              (values[k] < 0 ? "text-rose-700" : k === "profit" ? "text-green-700" : "")
            }
          >
            {display(k, values[k])}
          </p>
        </div>
      ))}
    </div>
  );
  return (
    <>
      <div className="hidden print:block">
        <span className="text-sm text-slate-600">
          {dates[0] || t("All Data")} – {dates[1]}
        </span>
      </div>
      {data.usesEstimates && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          {t("Profit includes estimated costs.")}
        </p>
      )}
      <FinancialReports
        exportAll={exportAll}
        key={businessId}
        {...{ data, labels, display, cards, alerts }}
        adjustments={<Adjustments businessId={businessId} data={data} refresh={refresh} />}
        trends={days.length > 0 && <Trend days={days} monthly={data.monthly} />}
        rankings={{
          quantity: <Ranking title="Best sellers" rows={products} field="quantity" />,
          gross: <Ranking title="Top gross profit" rows={products} field="gross" />,
          sales: <Ranking title="Sales at list price" rows={products} field="sales" />,
          expenses: <Ranking title="Operating expenses" rows={data.categories} field="amount" />,
        }}
        details={{
          ...Object.fromEntries(
            Object.keys(tables).map((k) => [
              k,
              <Details key={k} section={k} rows={k === "days" ? [...days].reverse() : data[k]} />,
            ]),
          ),
          consumption: data.ingredients.length > 0 && <Consumption items={data.ingredients} />,
        }}
      />
    </>
  );
}

export default function Dashboard() {
  const { businessId, selectedBusiness } = useBusiness();
  const { t, formatDate, formatDateRange } = useLocale();
  const [params, setParams] = useSearchParams();
  const requestedReport = params.get("view") === "finance";
  const report = financialReportsEnabled && requestedReport;

  useEffect(() => {
    if (financialReportsEnabled || !requestedReport) return;
    const next = new URLSearchParams(params);
    next.delete("view");
    setParams(next, { replace: true });
  }, [params, requestedReport, setParams]);
  const today = indiaDate();
  const [saved, show] = useState(false);
  useEffect(() => {
    if (saved) {
      const timer = setTimeout(() => show(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [saved]);
  const [datesOpen, setDatesOpen] = useState(false);
  const [overviewMode, setOverviewMode] = useState("This month");
  const [financeMode, setFinanceMode] = useState("This month");
  const mode = report ? financeMode : overviewMode,
    setMode = report ? setFinanceMode : setOverviewMode;
  const [filters, setFilters] = useState({ overview: {}, finance: {} });
  const scope = report ? "finance" : "overview";
  const { month = today.slice(0, 7), start = "", end = "" } = filters[scope];
  function updateFilter(field, value) {
    setFilters((prev) => ({ ...prev, [scope]: { ...prev[scope], [field]: value } }));
  }
  const [revision, bump] = useState(0),
    [result, setResult] = useState(null);
  const dates = period(mode, month, start, end, today);
  const path = dates
    ? (report ? "financial-report" : "dashboard") +
      "?" +
      (dates[0] ? "from=" + dates[0] + "&" : "") +
      "to=" +
      dates[1]
    : "";
  // Refreshes for the same shop and period keep the current report visible.
  const key = businessId + ":" + path;
  const pending = result?.key !== key || result?.revision !== revision;
  useEffect(() => {
    if (!businessId || !path) return;
    const ctrl = new AbortController();
    let nextRefresh = Infinity;
    const refresh = () => {
      if (Date.now() >= nextRefresh) bump((x) => x + 1);
    };
    window.addEventListener("focus", refresh);
    operation(businessId, path, undefined, "get", ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        if (!report) {
          overviewRow(data?.totals);
          if (!Array.isArray(data?.days)) throw new Error("Invalid financial response from the server.");
          data.days.forEach(overviewRow);
        }
        nextRefresh = Date.now() + 30000;
        setResult({ key, revision, data });
      })
      .catch(() => {
        nextRefresh = 0;
        if (!ctrl.signal.aborted) setResult({ key, revision, error: true });
      });
    return () => {
      ctrl.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [businessId, path, key, revision, report]);
  if (!businessId) return <p className="p-6">{t("Select a business")}</p>;
  const rangeLabel = !dates
    ? t(mode)
    : !dates[0]
      ? t("All Data")
      : dates[0] === dates[1]
        ? formatDate(dates[0])
        : formatDateRange(...dates);
  return (
    <main className={reportLayoutClasses}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-100 text-brand-700">
            <ChartNoAxesColumn size={21} />
          </span>
          <div className="min-w-0">
            <p className="break-words text-sm font-medium text-brand-700">
              {selectedBusiness?.name}
            </p>
            <h1 className="text-2xl font-semibold">
              {t(report ? "Financial reports" : "Overview")}
            </h1>
          </div>
        </div>
        {financialReportsEnabled && (
          <button
            aria-label={report ? t("Overview") : undefined}
            className={
              (report ? secondaryButton + " w-auto! px-3!" : primaryButton) + " print:hidden"
            }
            onClick={() => setParams(report ? {} : { view: "finance" })}
          >
            {report ? <ArrowLeft size={18} /> : <FileChartColumn size={18} />}
            {report ? (
              <span className="hidden sm:inline">{t("Overview")}</span>
            ) : (
              t("Financial reports")
            )}
          </button>
        )}
        <div className="flex max-w-full flex-wrap items-start justify-end gap-2 print:hidden">
          {report && (
            <details className="order-2 open:order-4 open:w-full">
              <summary className={secondaryButton}>
                <span>{t("Actions")}</span>
                <ChevronDown size={16} />
              </summary>
              <nav className="mt-2 grid gap-2 sm:grid-cols-3">
                {actions.map(([title, url]) => (
                  <Link key={title} to={url} className={secondaryButton}>
                    {t(title)}
                  </Link>
                ))}
              </nav>
            </details>
          )}
          <button
            type="button"
            aria-expanded={datesOpen}
            aria-controls="overview-dates"
            className={secondaryButton + " order-1 min-w-0 flex-1 aria-expanded:bg-brand-50"}
            onClick={() => setDatesOpen((v) => !v)}
          >
            <CalendarDays size={17} className="shrink-0" aria-hidden="true" />
            <span>{rangeLabel}</span>
            <ChevronDown size={16} aria-hidden="true" className={datesOpen ? "rotate-180" : ""} />
          </button>
          <button
            className={secondaryButton + " order-3"}
            onClick={() => bump((x) => x + 1)}
            disabled={!dates || pending}
            aria-busy={pending && !!dates}
            aria-label={t("Refresh")}
          >
            <RefreshCw className={pending && dates ? "motion-safe:animate-spin" : ""} size={16} />
          </button>
        </div>
      </header>
      <div id="overview-dates" hidden={!datesOpen}>
        <div className={panel + " flex flex-wrap items-end gap-2 print:hidden"}>
          {[
            "Today",
            "Yesterday",
            "Last 7 days",
            "This month",
            "Monthly",
            "This year",
            "All Data",
            "Custom Range",
          ].map((k) => (
            <button
              key={k}
              aria-pressed={mode === k}
              onClick={() => {
                setMode(k);
                if (!["Custom Range", "Monthly"].includes(k)) setDatesOpen(false);
              }}
              className={mode === k ? primaryButton : secondaryButton}
            >
              {t(k)}
            </button>
          ))}
          {mode === "Monthly" && (
            <input
              type="month"
              aria-label={t(mode)}
              value={month}
              onChange={(e) => updateFilter("month", e.target.value)}
              className={fieldClass + " sm:max-w-xs"}
            />
          )}
          {mode === "Custom Range" && (
            <>
              {[
                ["From", start, "start"],
                ["To", end, "end"],
              ].map(([k, v, field]) => (
                <label key={k} className="min-w-0 flex-1 basis-40 text-sm">
                  {t(k)}
                  <input
                    type="date"
                    className={fieldClass}
                    value={v}
                    onChange={(e) => updateFilter(field, e.target.value)}
                  />
                </label>
              ))}
            </>
          )}
        </div>
      </div>
      {saved && (
        <p role="status" className="text-brand-700">
          {t("Transaction saved successfully.")}
        </p>
      )}
      {!dates ? (
        <p>{t("Choose the report dates.")}</p>
      ) : result?.key !== key || (result.error && pending) ? (
        <PageLoader />
      ) : result.error ? (
        <FeedbackPanel
          message={t("Unable to load report. Refresh to retry.")}
          onRetry={() => bump((x) => x + 1)}
        />
      ) : (
        <Results
          businessId={businessId}
          refresh={() => {
            show(true);
            bump((x) => x + 1);
          }}
          dates={dates}
          data={result.data}
          report={report}
        />
      )}
    </main>
  );
}
