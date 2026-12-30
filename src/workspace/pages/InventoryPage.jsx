// Select the inventory tab and provide the shared shop header and actions.

import { useSearchParams } from "react-router-dom";
import { useBusiness } from "../context/businessContext";
import { useLocale } from "../i18n/locale";
import IngredientInventory from "../features/ingredients/IngredientInventory";
import Inventory from "../features/inventory/Inventory";
import ProductionPage from "./ProductionPage";
import PurchasePage from "./PurchasePage";
import PurchaseMovements from "../features/purchases/PurchaseMovements";
import {
  inventoryPrimary,
  inventorySecondary,
  inventoryPanel,
  inventoryField,
} from "../features/inventory/InventoryUI";
import {
  Plus,
  RefreshCw,
  Boxes,
  Layers,
  ShoppingCart,
  History,
  Factory,
  ChevronDown,
} from "lucide-react";

const views = [
  ["stock", "Stock list", Boxes],
  ["ingredients", "Ingredients", Layers],
  ["purchases", "Purchases", ShoppingCart],
  ["history", "Movement history", History],
  ["production", "Production history", Factory],
];

export default function InventoryPage() {
  const { selectedBusiness, businessId } = useBusiness();
  const { t } = useLocale();
  const [params, setParams] = useSearchParams();
  if (!selectedBusiness) return null;
  const status = ["low", "out"].includes(params.get("status")) ? params.get("status") : "";
  const view = views.some(([key]) => key === params.get("view")) ? params.get("view") : "stock";
  const purchaseId = /^\d+$/.test(params.get("purchaseId") || "") ? params.get("purchaseId") : null;
  const itemId = /^\d+$/.test(params.get("itemId") || "") ? params.get("itemId") : null;
  const itemName = params.get("itemName") || "";
  const selectView = (key) => setParams(key === "stock" ? {} : { view: key });
  const navigateHistory = (target, nextStatus = "") => {
    if (!target) {
      if (view !== "stock") setParams(nextStatus ? { status: nextStatus } : {});
      return;
    }
    if (view === "history" && String(target.id || "") === (itemId || "")) return;
    setParams(
      target.id
        ? { view: "history", itemId: String(target.id), itemName: target.name || "" }
        : { view: "history" },
    );
  };
  function renderHeader(actions) {
    const addPurchase = () => setParams({ view: "purchases", add: "1" });

    return (
      <div className="space-y-4">
        <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="break-words text-sm font-semibold text-brand-600">
              {selectedBusiness.name}
            </p>
            <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {t("Inventory Management")}
            </h1>
            <p className="mt-1 hidden text-sm text-slate-500 sm:block">
              {t("Monitor ingredients, products and available stock.")}
            </p>
          </div>
          <div className="flex flex-wrap items-stretch gap-2 lg:justify-end">
            {actions ? (
              <>
                <button
                  type="button"
                  className={inventorySecondary + " shrink-0"}
                  onClick={actions.reload}
                  aria-label={t("Refresh")}
                  title={t("Refresh")}
                >
                  <RefreshCw size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={inventoryPrimary + " flex-1 lg:flex-none"}
                  onClick={actions.setup}
                >
                  <Plus size={18} aria-hidden="true" className="shrink-0" />
                  <span>{t("Set up stock")}</span>
                </button>
                <button
                  type="button"
                  className={inventorySecondary + " flex-1 lg:flex-none"}
                  onClick={addPurchase}
                >
                  <ShoppingCart size={17} aria-hidden="true" className="shrink-0" />
                  <span>{t("Add Purchase")}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                className={inventoryPrimary + " w-full sm:w-auto"}
                onClick={addPurchase}
              >
                <Plus size={18} aria-hidden="true" className="shrink-0" />
                {t("Add Purchase")}
              </button>
            )}
          </div>
        </header>

        <nav aria-label={t("Inventory Management")} className={inventoryPanel + " p-2"}>
          <div className="hidden flex-wrap items-stretch gap-1 @min-[54rem]:flex">
            {views.map(([key, label, Icon]) => (
              <button
                type="button"
                key={key}
                aria-current={key === view ? "page" : undefined}
                onClick={() => selectView(key)}
                className={
                  "inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand-600 " +
                  (key === view ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50")
                }
              >
                <Icon size={17} aria-hidden="true" className="shrink-0" />
                <span className="break-words">{t(label)}</span>
              </button>
            ))}
          </div>
          <div className="relative @min-[54rem]:hidden">
            <select
              aria-label={t("Inventory Management")}
              value={view}
              onChange={(event) => selectView(event.target.value)}
              className={inventoryField + " appearance-none pr-10 font-semibold text-brand-700"}
            >
              {views.map(([key, label]) => (
                <option key={key} value={key}>
                  {t(label)}
                </option>
              ))}
            </select>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </div>
        </nav>
      </div>
    );
  }
  const inventoryView = view === "stock" || (view === "history" && !purchaseId);
  return (
    <main className="@container mx-auto min-h-full min-w-0 max-w-[100rem] space-y-4 bg-slate-50 px-3 py-4 sm:px-5 lg:px-7">
      {!inventoryView && renderHeader()}
      {view === "ingredients" ? (
        <IngredientInventory key={businessId + ":" + view} business={selectedBusiness} />
      ) : view === "purchases" ? (
        <PurchasePage embedded key={businessId + ":" + view} />
      ) : view === "production" ? (
        <ProductionPage key={businessId + ":" + view} />
      ) : view === "history" && purchaseId ? (
        <PurchaseMovements
          key={businessId + ":" + purchaseId}
          businessId={businessId}
          purchaseId={purchaseId}
        />
      ) : (
        <Inventory
          embedded
          key={businessId + ":" + status}
          business={selectedBusiness}
          initialStatus={status}
          initialView={view}
          controlledHistory={
            view === "history" ? (itemId ? { id: itemId, name: itemName } : {}) : null
          }
          onNavigateHistory={navigateHistory}
          renderHeader={renderHeader}
        />
      )}
    </main>
  );
}
