import { useLocale } from "../../i18n/locale";
import { primaryButton, secondaryButton } from "../../components/formStyles";
import Pagination from "../../components/Pagination";

import { usePagination } from "../../lib/usePagination";
import { creditTransactionLabel, customerBalance } from "./creditRecords";

export default function CustomerHistory({ customer, onAction }) {
  const { formatPaise, t, formatDate, formatNumber } = useLocale();
  const due = customerBalance(customer);
  const { transactions } = customer;
  const pagination = usePagination(transactions.length);
  const visible = transactions.slice(transactions.length - pagination.end, transactions.length - pagination.start).reverse();

  return (
    <>
      <p className="text-sm text-slate-600">{[customer.phone, customer.address].filter(Boolean).join(" · ")}</p>
      <div className="my-4 rounded-lg bg-slate-50 p-4">
        <p className="text-sm text-slate-600">{t("Outstanding Balance")}</p>
        <p className="text-2xl font-semibold tabular-nums">{formatPaise(due)}</p>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        <button type="button" className={primaryButton} onClick={() => onAction("credit")}>{t("Add Credit")}</button>
        <button type="button" className={secondaryButton} disabled={due <= 0} onClick={() => onAction("payment")}>{t("Receive Payment")}</button>
      </div>
      <h3 className="mb-3 font-semibold">{t("Transaction History")}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr>{["Date", "Type", "Amount", "Method", "Notes"].map((label) => <th scope="col" key={label} className="p-2">{t(label)}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((transaction) => (
              <tr key={transaction.id} className="border-b border-slate-100">
                <td className="whitespace-nowrap p-2">{formatDate(transaction.date)}</td>
                <td className="p-2">
                  <span>{t(creditTransactionLabel(transaction.type))}</span>
                  {transaction.items?.length > 0 && (
                    <ul className="mt-1 space-y-1 text-xs text-slate-600">
                      {transaction.items.map(({ id, name, quantity, unitPrice }) => <li key={id}>{name} × {formatNumber(quantity)} @ {formatPaise(unitPrice)}</li>)}
                    </ul>
                  )}
                </td>
                <td className={`p-2 tabular-nums ${transaction.type === "payment" ? "text-brand-700" : "text-amber-800"}`}>{formatPaise(transaction.amount)}</td>
                <td className="p-2">{t(transaction.method)}</td>
                <td className="p-2">{transaction.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!transactions.length && <p className="p-4 text-center text-sm text-slate-600">{t("No transactions yet.")}</p>}
      <Pagination pagination={pagination} label={t("Transaction history pagination")} />
    </>
  );
}
