// Pair a summary label with its formatted value.

import DataCard from "./DataCard";

export default function MetricCard({ label, value, icon: Icon, loading, negative = false }) {
  return (
    <DataCard loading={loading} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
      <dl>
        <dt className="flex min-h-8 items-center justify-between gap-2 text-sm font-medium text-slate-600">
          {label}
          {Icon && (
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
              <Icon size={17} aria-hidden="true" />
            </span>
          )}
        </dt>
        <dd
          className={`mt-2 break-words text-xl font-semibold tracking-tight tabular-nums sm:text-2xl ${negative ? "text-red-700" : "text-slate-950"}`}
        >
          {value}
        </dd>
      </dl>
    </DataCard>
  );
}
