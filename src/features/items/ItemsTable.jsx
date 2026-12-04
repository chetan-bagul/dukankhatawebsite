import { useLocale } from "../../i18n/locale";
import { Package, Pencil, Trash2 } from "lucide-react";
import DataCard from "../../components/DataCard";
import Pagination from "../../components/Pagination";

import { usePagination } from "../../lib/usePagination";

const actionClass = "grid size-9 place-items-center rounded-lg hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600";

export default function ItemsTable({ items, loading, onEdit, onDelete }) {
  const { formatRupees, t, formatNumber } = useLocale();
  const pagination = usePagination(items.length);
  const visible = items.slice(pagination.start, pagination.end);

  return (
    <DataCard as="section" loading={loading} className="overflow-hidden rounded-xl border border-slate-200 bg-white" skeletonClassName="min-h-36 p-5">
      <h2 className="flex items-center gap-2 p-5 font-semibold"><Package size={18} aria-hidden="true" /> {t("All Items ({count})", { count: items.length })}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>{["No.", "Item Name", "Unit Price", "Actions"].map((heading) => <th scope="col" key={heading} className="px-4 py-3">{t(heading)}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((item, index) => (
              <tr key={item.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3">{formatNumber(pagination.start + index + 1)}</td>
                <th scope="row" className="px-4 py-3 font-medium">{item.name}</th>
                <td className="px-4 py-3 tabular-nums">{formatRupees(item.price)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button type="button" aria-label={t("Edit {name}", { name: item.name })} onClick={() => onEdit(item)} className={`${actionClass} text-brand-700`}><Pencil size={17} aria-hidden="true" /></button>
                    <button type="button" aria-label={t("Delete {name}", { name: item.name })} onClick={() => onDelete(item)} className={`${actionClass} text-red-700`}><Trash2 size={17} aria-hidden="true" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!items.length && <p className="p-6 text-center text-sm text-slate-600">{t("No items yet. Add your first item above.")}</p>}
      <Pagination pagination={pagination} label={t("Items pagination")} />
    </DataCard>
  );
}
