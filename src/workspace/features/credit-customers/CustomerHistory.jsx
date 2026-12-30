// Show individual credits and repayments so the owner can reconcile a balance.

import { useState } from "react";
import { useWorkspace } from "../../context/workspaceContext";
import { useLocale } from "../../i18n/locale";
import { primaryButton, secondaryButton } from "../../components/formStyles";
import Pagination from "../../components/Pagination";

import { usePagination } from "../../lib/usePagination";
import { creditTransactionLabel, customerBalance } from "./creditRecords";

// Keep long groups of Tailwind utilities outside the markup.
const transactionTableClasses = [
  "max-md:overflow-visible max-md:[&_:is(table,tbody)]:block",
  "max-md:[&_:is(table,tbody)]:w-full max-md:[&_:is(table,tbody)]:whitespace-normal",
  "max-md:[&_thead]:sr-only max-md:[&_tr]:grid max-md:[&_:is(th,td)]:min-w-0",
  "max-md:[&_:is(th,td)]:wrap-anywhere max-md:[&_:is(th,td)]:p-0 max-md:[&_tr]:mb-3",
  "max-md:[&_tr]:rounded-xl max-md:[&_tr]:border max-md:[&_tr]:border-slate-200",
  "max-md:[&_tr]:p-3 max-md:[&_tr]:grid-cols-[minmax(0,1fr)_auto] max-md:[&_tr]:gap-2",
  "overflow-x-auto",
].join(" ");

export default function CustomerHistory({ customer, onAction }) {
  const { formatPaise, t, formatDate, formatNumber } = useLocale();
  const { customers } = useWorkspace();
  const [issue, setIssue] = useState("");
  const [busy, setBusy] = useState(false);
  async function reverse(tx) {
    const reason = window.prompt(t("Correction reason"))?.trim();
    if (!reason || busy) return;
    setBusy(true);
    setIssue("");
    try {
      await customers.save("transactions/" + tx.id + "/reverse", customer.id, { reason });
    } catch (e) {
      setIssue(e.response?.data?.message || "Unable to save records.");
    } finally {
      setBusy(false);
    }
  }
  function printStatement() {
    const w = window.open("", "_blank");
    if (!w) return;
    w.opener = null;
    const doc = w.document;
    doc.title = customer.name;
    function line(tag, text) {
      const el = doc.createElement(tag);
      el.textContent = text;
      doc.body.append(el);
    }
    line("h1", customer.name);
    line("p", customer.phone + " · " + customer.address);
    line("p", t("Opening balance") + " " + formatPaise(customer.openingBalancePaise));
    transactions.forEach((tx) =>
      line(
        "p",
        [
          tx.date,
          t(creditTransactionLabel(tx.type)),
          formatPaise(tx.amount),
          t(tx.method),
          tx.notes,
        ].join(" · "),
      ),
    );
    line("h2", t("Outstanding Balance") + " " + formatPaise(due));
    w.print();
  }
  const due = customerBalance(customer);
  const { transactions } = customer;
  const pagination = usePagination(transactions.length);
  const visible = transactions
    .slice(transactions.length - pagination.end, transactions.length - pagination.start)
    .reverse();

  return (
    <>
      <p className="text-sm text-slate-600">
        {[customer.phone, customer.address, customer.notes].filter(Boolean).join(" · ")}
      </p>
      <button
        type="button"
        className={`${secondaryButton} max-md:w-full max-md:min-h-11`}
        onClick={printStatement}
      >
        {t("Print statement")}
      </button>
      {issue && (
        <p role="alert" className="text-red-700">
          {t(issue)}
        </p>
      )}
      <div className="my-4 rounded-lg bg-slate-50 p-4">
        <p className="text-sm text-slate-600">{t("Outstanding Balance")}</p>
        <p
          className={`text-2xl font-semibold tabular-nums ${due > 0 ? "max-md:text-red-700!" : "max-md:text-green-700!"}`}
        >
          {formatPaise(due)}
        </p>
      </div>
      <div className="max-md:grid max-md:grid-cols-2 max-md:[&_button]:min-h-11 max-md:[&_button]:whitespace-normal max-md:[&_button:nth-child(2):enabled]:bg-green-700 max-md:[&_button:nth-child(2):enabled]:text-white mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          className={primaryButton}
          disabled={customer.active === false}
          onClick={() => onAction("credit")}
        >
          {t("Add Credit")}
        </button>
        <button
          type="button"
          className={secondaryButton}
          disabled={due <= 0 || customer.active === false}
          onClick={() => onAction("payment")}
        >
          {t("Receive Payment")}
        </button>
      </div>
      {customer.openingBalancePaise > 0 && (
        <p className="mb-3 text-sm">
          {t("Opening balance")}: {formatPaise(customer.openingBalancePaise)}
        </p>
      )}
      <h3 className="mb-3 font-semibold">{t("Transaction History")}</h3>
      <div className={transactionTableClasses}>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              {["Date", "Type", "Amount", "Method", "Notes"].map((label) => (
                <th scope="col" key={label} className="p-2">
                  {t(label)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((transaction) => (
              <tr key={transaction.id} className="border-b border-slate-100">
                <td className="max-md:col-start-1 max-md:row-start-2 max-md:text-slate-500 max-md:text-xs whitespace-nowrap p-2">
                  {formatDate(transaction.date)}
                </td>
                <td className="max-md:col-start-1 max-md:row-start-1 max-md:font-semibold max-md:[&_ul]:font-normal max-md:[&_ul]:bg-slate-50 max-md:[&_ul]:p-2 max-md:[&_ul]:rounded-lg p-2">
                  <span>{t(creditTransactionLabel(transaction.type))}</span>
                  {transaction.cashAdvancePaise > 0 && (
                    <p className="text-xs text-slate-600">
                      {t("Cash given")}: {formatPaise(transaction.cashAdvancePaise)}
                    </p>
                  )}
                  {transaction.items?.length > 0 && (
                    <ul className="mt-1 space-y-1 text-xs text-slate-600">
                      {transaction.items.map(({ id, name, quantity, unitPrice }) => (
                        <li key={id}>
                          {name} × {formatNumber(quantity)} @ {formatPaise(unitPrice)}
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
                <td
                  className={`max-md:col-start-2 max-md:row-start-1 max-md:font-semibold p-2 tabular-nums ${transaction.type === "payment" ? "text-brand-700" : "text-amber-800"}`}
                >
                  {formatPaise(transaction.amount)}
                </td>
                <td
                  className="max-md:col-span-full max-md:before:text-slate-500 max-md:before:content-[attr(data-label)':_'] p-2"
                  data-label={t("Method")}
                >
                  {t(transaction.method)}
                </td>
                <td
                  className="max-md:col-span-full max-md:before:text-slate-500 max-md:before:content-[attr(data-label)':_'] p-2"
                  data-label={t("Notes")}
                >
                  {transaction.notes}
                  {transaction.dayEntryId ? (
                    <span className="block text-xs">
                      {t("Day Entry")} #{transaction.dayEntryId}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || !customer.active}
                      className="block text-xs text-red-700 underline"
                      onClick={() => reverse(transaction)}
                    >
                      {t("Reverse entry")}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!transactions.length && (
        <p className="p-4 text-center text-sm text-slate-600">{t("No transactions yet.")}</p>
      )}
      <Pagination pagination={pagination} label={t("Transaction history pagination")} />
    </>
  );
}
