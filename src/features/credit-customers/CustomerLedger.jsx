import { useLocale } from "../../i18n/locale";
import { Pencil, Search, Trash2, Users } from "lucide-react";
import DataCard from "../../components/DataCard";
import Pagination from "../../components/Pagination";
import { fieldClass } from "../../components/formStyles";

const iconButton = "inline-flex size-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

export default function CustomerLedger({ reports, pagination, hasCustomers, loading, search, status, onSearchChange, onStatusChange, onManage, onEdit, onRemove }) {
  const { formatPaise, t } = useLocale();
  const visible = reports.slice(pagination.start, pagination.end);

  return (
    <DataCard as="section" aria-label={t("Customer ledger")} loading={loading} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs" skeletonClassName="min-h-36 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 @lg:p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-950">{t("Customer ledger")}</h2>
          <p className="mt-0.5 text-xs text-slate-600">{t(reports.length === 1 ? "{count} customer" : "{count} customers", { count: reports.length })}</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 @lg:w-auto">
          <div className="relative min-w-0 flex-1 basis-40 @lg:flex-none">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input type="search" aria-label={t("Search customers")} className={`${fieldClass} pl-9`} placeholder={t("Search name or phone")} value={search} onChange={(e) => onSearchChange(e.target.value)} />
          </div>
          <select aria-label={t("Filter by status")} className={`${fieldClass} w-auto`} value={status} onChange={(e) => onStatusChange(e.target.value)}>
            <option value="all">{t("All statuses")}</option><option value="pending">{t("Pending")}</option><option value="paid">{t("Paid")}</option>
          </select>
        </div>
      </div>
      {reports.length ? (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold @lg:px-5">{t("Customer")}</th>
                {["Total Credit", "Received", "Current Outstanding"].map((label) => (
                  <th key={label} scope="col" className="px-4 py-3 text-right font-semibold">{t(label)}</th>
                ))}
                <th scope="col" className="px-4 py-3 font-semibold">{t("Status")}</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold @lg:px-5">{t("Actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map(({ customer, amounts: { credit, payment }, due }) => (
                <tr key={customer.id} className="transition-colors hover:bg-slate-50/80">
                  <th scope="row" className="px-4 py-3 font-normal @lg:px-5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700" aria-hidden="true">
                        {customer.name.split(/\s+/).slice(0, 2).map((part) => part[0].toUpperCase()).join("")}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900">{customer.name}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{customer.phone}</p>
                      </div>
                    </div>
                  </th>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPaise(credit)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-brand-700">{formatPaise(payment)}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-950">{formatPaise(due)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${due > 0 ? "bg-amber-50 text-amber-800" : "bg-brand-50 text-brand-800"}`}>
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                      {due > 0 ? t("Pending") : t("Paid")}
                    </span>
                  </td>
                  <td className="px-4 py-3 @lg:px-5">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" className="mr-1 rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-600" onClick={() => onManage(customer)}>{t("Manage")}</button>
                      <button aria-label={t("Edit {name}", { name: customer.name })} className={`${iconButton} text-slate-600 hover:bg-slate-100 hover:text-slate-900`} onClick={() => onEdit(customer)}><Pencil size={15} /></button>
                      <button aria-label={t("Delete {name}", { name: customer.name })} className={`${iconButton} text-slate-600 hover:bg-red-50 hover:text-red-700`} onClick={() => onRemove(customer)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-4 py-12 text-center">
          <Users size={20} className="mx-auto mb-3 text-slate-400" aria-hidden="true" />
          <p className="font-medium text-slate-900">{hasCustomers ? t("No matching customers") : t("No customers yet")}</p>
          <p className="mt-1 text-sm text-slate-600">
            {hasCustomers ? t("Try a different date range, search, or status.") : t("Add a customer to record their first credit sale.")}
          </p>
        </div>
      )}
      <Pagination pagination={pagination} label={t("Customer ledger pagination")} />
    </DataCard>
  );
}
