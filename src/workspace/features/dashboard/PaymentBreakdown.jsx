// Compute each coloured segment's width from its share of the displayed total.

import { useLocale } from "../../i18n/locale";
import { memo } from "react";
import DataCard from "../../components/DataCard";

import { paymentMetrics } from "./chartMetrics";

function PaymentBreakdown({ totals, loading }) {
  const { formatPaise, t } = useLocale();
  const amounts = paymentMetrics.map(({ key, name, color }) => ({
    key,
    name,
    color,
    value: totals[key],
  }));
  if (totals.bank > 0) {
    amounts.splice(2, 0, {
      key: "bank",
      name: "Bank Transfer",
      color: "#436589",
      value: totals.bank,
    });
  }
  const total = amounts.reduce((sum, { value }) => sum + value, 0);

  return (
    <DataCard
      loading={loading}
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 @lg:p-5"
      skeletonClassName="min-h-60"
    >
      <h2 className="text-base font-semibold tracking-tight text-slate-950">
        {t("Payment Breakdown")}
      </h2>
      <div aria-hidden="true" className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-slate-100">
        {total > 0 &&
          amounts.map(({ key, color, value }) => (
            <div
              key={key}
              className="bg-(--series) w-(--share)"
              style={{ "--series": color, "--share": `${(value / total) * 100}%` }}
            />
          ))}
      </div>
      <dl className="mt-3 divide-y divide-slate-100">
        {amounts.map(({ key, name, color, value }) => (
          <div
            key={key}
            className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-3.5 text-sm"
          >
            <dt className="flex items-center gap-2.5 text-slate-600">
              <span
                className="bg-(--series) size-2 shrink-0 rounded-full"
                style={{ "--series": color }}
                aria-hidden="true"
              />
              {t(name)}
            </dt>
            <dd className="font-semibold tabular-nums text-slate-950">{formatPaise(value)}</dd>
          </div>
        ))}
      </dl>
    </DataCard>
  );
}

export default memo(PaymentBreakdown);
