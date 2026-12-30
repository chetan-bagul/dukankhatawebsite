// Show the stock movements associated with a purchase.

import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../../i18n/locale";
import { operation } from "../operations/operationsApi";
import useResource from "../inventory/useResource";
import { secondaryButton } from "../../components/formStyles";

export default function PurchaseMovements({ businessId, purchaseId }) {
  const { t, formatNumber, formatDate } = useLocale();
  const [revision, setRevision] = useState(0);
  const load = useCallback(
    async (signal) => {
      void revision;
      const purchase = await operation(
        businessId,
        `purchases/${purchaseId}`,
        undefined,
        "get",
        signal,
      );
      const entries = await Promise.allSettled(
        purchase.items.map((line) =>
          line.stockMovementId
            ? operation(
                businessId,
                `inventory/movements/${line.stockMovementId}`,
                undefined,
                "get",
                signal,
              )
            : Promise.resolve(null),
        ),
      );
      return { purchase, entries };
    },
    [businessId, purchaseId, revision],
  );
  const { data, loading, error } = useResource(load);
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {t("Purchase movements")} #{purchaseId}
          </h2>
          {data && (
            <p className="text-sm text-slate-500">
              {formatDate(data.purchase.purchaseDate)} · {t(data.purchase.status)}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to={`/inventory?view=purchases&purchaseId=${purchaseId}`}
            className={secondaryButton}
          >
            {t("View purchase")}
          </Link>
          <Link to="/inventory?view=history" className={secondaryButton}>
            {t("All movements")}
          </Link>
        </div>
      </div>
      {loading && <p role="status">{t("Loading…")}</p>}
      {error && (
        <p role="alert" className="text-red-700">
          {t("Could not load stock.")}{" "}
          <button onClick={() => setRevision((x) => x + 1)} className="underline">
            {t("Retry")}
          </button>
        </p>
      )}
      {data && (
        <>
          <p className="text-sm text-slate-600">
            {t(
              "Original stock movements linked to this purchase. Later adjustments and reversals appear in All movements.",
            )}
          </p>
          <div className="divide-y divide-slate-100">
            {data.purchase.items.map((line, i) => {
              const result = data.entries[i],
                movement = result.status === "fulfilled" ? result.value : null;
              const valid =
                movement &&
                String(movement.id) === String(line.stockMovementId) &&
                movement.movementType === "PURCHASE" &&
                String(movement.referenceId) === String(purchaseId);
              return (
                <div
                  key={line.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="break-words font-semibold">{line.itemName}</p>
                    <p className="text-xs text-slate-500">
                      {formatNumber(line.enteredQuantity)} {t(line.enteredUnit)}
                    </p>
                  </div>
                  {valid ? (
                    <div className="text-right">
                      <strong className="text-emerald-700">
                        +{formatNumber(movement.quantity)} {t(line.baseUnit)}
                      </strong>
                      <p className="text-xs text-slate-500">
                        {formatNumber(movement.quantityBefore)} →{" "}
                        {formatNumber(movement.quantityAfter)}
                      </p>
                    </div>
                  ) : (
                    <p className={"text-sm " + (line.tracked ? "text-red-700" : "text-amber-700")}>
                      {t(
                        !line.tracked
                          ? "Untracked — expense only"
                          : !line.stockMovementId
                            ? "Movement reference missing"
                            : "Could not load linked movement.",
                      )}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          {data.entries.some((r) => r.status === "rejected") && (
            <button className={secondaryButton} onClick={() => setRevision((x) => x + 1)}>
              {t("Retry")}
            </button>
          )}
        </>
      )}
    </section>
  );
}
