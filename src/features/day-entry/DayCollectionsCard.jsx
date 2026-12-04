import { useLocale } from "../../i18n/locale";
import DataCard from "../../components/DataCard";
import { fieldClass } from "../../components/formStyles";
import { collectionFields } from "./dayEntry";

export default function DayCollectionsCard({ form, loading, onChange }) {
  const { t } = useLocale();
  return (
    <DataCard loading={loading} className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-2" skeletonClassName="min-h-36">
      <h2 className="mb-4 font-semibold">{t("Actual Collection Details")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {collectionFields.map(([key, label]) => (
          <label key={key} className="grid gap-1.5 text-sm font-medium">
            {t(label)} (₹)
            <input type="number" min="0" step="0.01" placeholder="0.00" className={fieldClass} value={form[key]} onChange={(event) => onChange(key, event.target.value)} />
          </label>
        ))}
      </div>
      <label className="mt-4 grid gap-1.5 text-sm font-medium">
        {t("Notes")}
        <textarea className={fieldClass} rows={3} value={form.notes} onChange={(event) => onChange("notes", event.target.value)} />
      </label>
    </DataCard>
  );
}
