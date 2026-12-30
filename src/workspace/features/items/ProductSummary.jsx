// Summarize product counts for the current view.

import { Package, CheckCircle, Coffee, Boxes } from "lucide-react";

import { useLocale } from "../../i18n/locale";

import { getProductSummary } from "./productFilters";

export default function ProductSummary({ products = [], loading = false, error = null }) {
  const { t } = useLocale();

  const summary = getProductSummary(products);

  const cards = [
    {
      label: "Total products",
      value: summary.total,
      icon: Package,
    },
    {
      label: "Active products",
      value: summary.active,
      icon: CheckCircle,
    },
    {
      label: "Batch based",
      value: summary.batchBased,
      icon: Coffee,
    },
    {
      label: "Quantity based",
      value: summary.quantityBased,
      icon: Boxes,
    },
  ];

  return (
    <section aria-label={t("Product summary")} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:gap-3 sm:p-5"
        >
          <span
            className={
              Icon === CheckCircle
                ? "rounded-lg bg-emerald-50 p-2 text-emerald-700"
                : "rounded-lg bg-brand-50 p-2 text-brand-600"
            }
          >
            <Icon size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm text-slate-600 [overflow-wrap:anywhere]">{t(label)}</p>
            {loading ? (
              <div className="h-8 w-10 rounded bg-slate-100 motion-safe:animate-pulse" />
            ) : (
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {error ? "—" : value}
              </p>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
