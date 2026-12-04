import { useLocale } from "../../i18n/locale";
import { Link } from "react-router-dom";
import Pagination from "../../components/Pagination";
import { editDayEntryPath } from "../day-entry/dayEntry";
import { collectionColumns as columns } from "./dashboardReport";
import DataCard from "../../components/DataCard";

const panel = "min-w-0 rounded-xl border border-slate-200 bg-white";

export default function DailyCollectionsTable({ records, totals, pagination, loading }) {
  const { formatPaise, t, formatDate } = useLocale();
  const visible = records.slice(pagination.start, pagination.end);

  return (
    <DataCard loading={loading} className={`${panel} overflow-hidden`} skeletonClassName="min-h-36 p-4">
      <h2 className="p-4 text-base font-semibold tracking-tight text-slate-950 @lg:p-5">{t("Day-wise Collections")}</h2>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-xs">
          <thead className="border-y border-slate-100 bg-slate-50 text-slate-600">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">{t("Date")}</th>
              {columns.map(([key, heading]) => <th key={key} scope="col" className="px-4 py-3 text-right font-medium">{t(heading)}</th>)}
              <th scope="col" className="px-4 py-3 text-right font-medium">{t("Actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((record) => (
              <tr key={record.id} className="hover:bg-slate-50">
                  <th scope="row" className="px-4 py-3 font-medium">{formatDate(record.date)}</th>
                {columns.map(([key]) => (
                      <td key={key} className="px-4 py-3 text-right tabular-nums">{formatPaise(record[key])}</td>
                ))}
                <td className="px-4 py-3 text-right">
                  {!record.expenseOnly && (
                    <Link
                      to={editDayEntryPath(record.id)}
                      aria-label={t("Edit day entry for {date}", { date: formatDate(record.date) })}
                      className="font-semibold text-brand-700 hover:underline"
                    >{t("Edit")}</Link>
                  )}
                </td>
              </tr>
            ))}
            {!visible.length && <tr><td colSpan={columns.length + 2} className="py-12 text-center text-slate-600">{t("No collection records in this period.")}</td></tr>}
          </tbody>
          <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold">
            <tr>
              <th scope="row" className="px-4 py-4">{t("Period total")}</th>
              {columns.map(([key]) => (
                <td key={key} className="px-4 py-4 text-right tabular-nums">{formatPaise(totals[key])}</td>
              ))}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      <Pagination pagination={pagination} label={t("Daily collections pagination")} />
    </DataCard>
  );
}
