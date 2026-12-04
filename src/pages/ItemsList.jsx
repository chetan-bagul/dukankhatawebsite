import { useLocale } from "../i18n/locale";
import { useState } from "react";
import { DataLoadError, DataLoadingStatus } from "../components/DataCard";
import PageHeader from "../components/PageHeader";
import { useWorkspace } from "../context/workspaceContext";
import ItemForm from "../features/items/ItemForm";
import ItemsTable from "../features/items/ItemsTable";

export default function ItemsList() {
  const { t, translateError } = useLocale();
  const { items } = useWorkspace();
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  if (items.error) return <DataLoadError title={t("Items List")} />;

  function remove(item) {
    if (!window.confirm(t("Remove this item from future entries?"))) return;
    try {
      items.commit((records) => records.filter(({ id }) => id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setError("");
    } catch {
      setError("Unable to remove item.");
    }
  }

  return (
    <main className="min-h-full bg-slate-50 p-4 text-slate-800 lg:p-6">
      <DataLoadingStatus loading={items.isLoading} />
      <PageHeader title={t("Items List")} description={t("Manage items and their unit prices.")} />
      <ItemForm key={editing?.id ?? "new"} item={editing} loading={items.isLoading} commit={items.commit} onFinish={() => setEditing(null)} />
      {error && <p role="alert" className="mb-4 text-sm text-red-700">{translateError(error)}</p>}
      <ItemsTable items={items.records} loading={items.isLoading} onEdit={setEditing} onDelete={remove} />
    </main>
  );
}
