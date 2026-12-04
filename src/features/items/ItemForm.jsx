import { useLocale } from "../../i18n/locale";
import { useState } from "react";
import { Plus } from "lucide-react";
import DataCard from "../../components/DataCard";
import { fieldClass, primaryButton, secondaryButton } from "../../components/formStyles";
import { saveCatalogItem } from "./catalog";

export default function ItemForm({ item, loading, commit, onFinish }) {
  const { t, translateError } = useLocale();
  const [name, setName] = useState(item?.name ?? "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (loading) return;

    try {
      commit((items) => saveCatalogItem(items, item?.id, name, price));
      setName("");
      setPrice("");
      setError("");
      onFinish();
    } catch (failure) {
      setError(failure.message || "Unable to save item.");
    }
  }

  return (
    <DataCard as="form" onSubmit={submit} loading={loading} className="mb-5 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-4 font-semibold">{item ? t("Edit Item") : t("Add Item")}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          {t("Item Name")}
          <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          {t("Unit Price (₹)")}
          <input className={fieldClass} type="number" min="0.01" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} required />
        </label>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{translateError(error)}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" className={primaryButton}>
          <Plus size={16} aria-hidden="true" /> {item ? t("Update Item") : t("Add Item")}
        </button>
        {item && <button type="button" onClick={onFinish} className={secondaryButton}>{t("Cancel")}</button>}
      </div>
    </DataCard>
  );
}
