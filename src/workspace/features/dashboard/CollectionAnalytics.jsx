// Plot selected collection series. Each legend colour comes from the chart metric definition.

import { useLocale } from "../../i18n/locale";
import { memo, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analyticsMetrics } from "./chartMetrics";
import DataCard from "../../components/DataCard";

// Keep long groups of Tailwind utilities outside the markup.
const legendControlClasses = [
  "inline-flex min-h-11 items-center gap-1.5 rounded-md border border-slate-100 px-2 py-1",
  "text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50",
  "focus-visible:outline-2 focus-visible:outline-brand-600 aria-pressed:border-slate-200",
  "aria-pressed:bg-slate-100 aria-pressed:text-slate-950",
].join(" ");

const defaultMetrics = ["sales", "collection", "expenses"];

function CollectionAnalytics({ records, loading }) {
  const { formatPaise, t, formatDate, formatChartDate, formatNumber } = useLocale();
  const [selected, setSelected] = useState(defaultMetrics);
  const visibleMetrics = analyticsMetrics.filter(({ key }) => selected.includes(key));
  const chartData = useMemo(() => [...records].reverse(), [records]);

  function toggleMetric(key) {
    setSelected((metrics) =>
      metrics.includes(key) ? metrics.filter((metric) => metric !== key) : [...metrics, key],
    );
  }

  return (
    <DataCard
      loading={loading}
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 @lg:p-5"
      skeletonClassName="min-h-60"
    >
      <h2 className="text-base font-semibold tracking-tight text-slate-950">
        {t("Collection Analytics")}
      </h2>
      {records.length > 0 && (
        <fieldset className="mt-4 flex flex-wrap gap-1.5">
          <legend className="sr-only">{t("Metrics")}</legend>
          {analyticsMetrics.map(({ key, name, color }) => (
            <button
              key={key}
              type="button"
              aria-pressed={selected.includes(key)}
              onClick={() => toggleMetric(key)}
              className={legendControlClasses}
            >
              <span
                aria-hidden="true"
                className="bg-(--series) h-0.5 w-2.5 rounded-full"
                style={{ "--series": color }}
              />
              {t(name)}
            </button>
          ))}
        </fieldset>
      )}
      <div className="mt-4 h-56 w-full @lg:h-64">
        {records.length > 0 && visibleMetrics.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--color-slate-200)" />
              <XAxis
                dataKey="date"
                tickFormatter={formatChartDate}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "var(--color-slate-500)" }}
              />
              <YAxis
                width={66}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "var(--color-slate-500)" }}
                tickFormatter={(value) => formatNumber(value / 100)}
              />
              <Tooltip labelFormatter={formatDate} formatter={formatPaise} />
              {visibleMetrics.map(({ key, name, color, dash }) => (
                <Line
                  key={key}
                  type="linear"
                  dataKey={key}
                  name={t(name)}
                  stroke={color}
                  strokeDasharray={dash}
                  strokeWidth={2}
                  dot={records.length === 1}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="grid h-full place-items-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 text-center text-sm text-slate-600">
            {records.length
              ? t("Select a metric to display.")
              : t("No collection records in this period.")}
          </div>
        )}
      </div>
    </DataCard>
  );
}

export default memo(CollectionAnalytics);
