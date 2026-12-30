// Open product management for the shop's item catalogue.

import { Navigate, useSearchParams } from "react-router-dom";

import { RefreshCw } from "lucide-react";

import { useLocale } from "../i18n/locale";

import { useBusiness } from "../context/businessContext";

import ProductManagement from "../features/items/ProductManagement";

export default function ItemsList() {
  const { t } = useLocale();
  const [params] = useSearchParams();

  const { selectedBusiness, businessId, loading, error, retry } = useBusiness();

  // Business loading state
  if (loading) {
    return (
      <main className="min-h-full bg-slate-50 p-6">
        <div
          role="status"
          className="
                        flex min-h-60 flex-col
                        items-center justify-center
                        gap-3 rounded-xl border
                        border-slate-200 bg-white
                    "
        >
          <RefreshCw size={28} className="animate-spin text-brand-600" aria-hidden="true" />

          <p className="text-sm text-slate-500">{t("Loading business...")}</p>
        </div>
      </main>
    );
  }

  // Business loading error
  if (error) {
    return (
      <main className="min-h-full bg-slate-50 p-6">
        <div
          role="alert"
          className="
                        rounded-xl border
                        border-red-200 bg-white
                        p-8 text-center
                    "
        >
          <h2 className="font-semibold text-red-700">{t("Unable to load businesses")}</h2>

          <button
            type="button"
            onClick={retry}
            className="
                            mt-4 inline-flex items-center
                            gap-2 rounded-lg bg-brand-600
                            px-4 py-2 text-sm
                            font-medium text-white
                            hover:bg-brand-700
                        "
          >
            <RefreshCw size={16} aria-hidden="true" />

            {t("Retry")}
          </button>
        </div>
      </main>
    );
  }

  if (params.get("view") === "inventory") {
    return <Navigate to="/inventory" replace />;
  }

  // New Product Management dashboard
  return (
    <ProductManagement
      businessId={businessId}
      businessName={selectedBusiness?.name}
      businessActive={selectedBusiness?.active === true}
    />
  );
}
