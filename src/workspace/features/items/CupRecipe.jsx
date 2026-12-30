// Load active ingredients for the current shop and report quantity changes to the parent.

import { useEffect, useState } from "react";
import { useLocale } from "../../i18n/locale";
import { getActiveIngredients } from "../ingredients/api/ingredientService";

export default function CupRecipe({ businessId, amounts, onChange }) {
  const { t } = useLocale();
  const [items, setItems] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    getActiveIngredients(businessId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setItems(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setItems([]);
      });
    return () => controller.abort();
  }, [businessId]);
  const rows = [...(items || [])];
  for (const key of Object.keys(amounts)) {
    if (!rows.some((i) => String(i.id) === key))
      rows.push({ id: key, name: "#" + key, baseUnit: "—" });
  }
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-600">
        {t("Enter tracked ingredient amounts for one serving. Leave unused rows blank.")}
      </p>
      {items === null
        ? t("Loading...")
        : rows.map((i) => (
            <label key={i.id} className="flex items-center justify-between gap-2">
              <span>
                {i.name} ({i.baseUnit})
              </span>
              <input
                className="w-28 rounded-lg border bg-white p-2"
                type="number"
                min={i.baseUnit === "PIECE" ? 1 : 0.001}
                step={i.baseUnit === "PIECE" ? 1 : 0.001}
                value={amounts[i.id] ?? ""}
                onChange={(e) => onChange({ ...amounts, [i.id]: e.target.value })}
              />
            </label>
          ))}
    </div>
  );
}
