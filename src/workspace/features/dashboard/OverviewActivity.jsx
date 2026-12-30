// Pair recent day entries with outstanding customer balances on Overview.

import { Link } from "react-router-dom";
import { ChevronRight, Pencil } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { useWorkspace } from "../../context/workspaceContext";
import { customerBalance } from "../credit-customers/creditRecords";
import { focusRing } from "../../components/formStyles";

const card = "min-w-0 rounded-xl border border-slate-200 bg-white p-4 @lg:p-5";
const heading = "text-base font-semibold tracking-tight text-slate-950";
const colors = ["bg-brand-600", "bg-teal-700", "bg-violet-600", "bg-amber-700", "bg-slate-500"];
const link =
  "inline-flex min-h-11 items-center justify-center gap-1 rounded-lg text-sm font-semibold text-brand-700 hover:underline " +
  focusRing;
const fields = [
  ["Cash", "cash"],
  ["UPI", "upi"],
  ["Credit Sales", "given"],
  ["Actual sales", "sales"],
];

function RecentEntries({ entries }) {
  const { t, formatPaise, formatDate } = useLocale();
  // The dashboard returns active entries ordered by business date and ID, newest first.
  const recent = entries.slice(0, 5);
  const amount = (value) => (value == null ? "—" : formatPaise(value));
  return (
    <section className={card + " @container/entries"}>
      <header className="flex flex-wrap items-center justify-between gap-x-3 mb-4">
        <h2 className={heading}>{t("Recent day entries")}</h2>
        <Link className={link + " -my-2.5"} to="/day-entry?saved=1">
          {t("Saved entries")}
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </header>
      {recent.length === 0 ? (
        <p className="border-t border-slate-100 px-4 py-8 text-center text-sm text-slate-600">
          {t("No records found")}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 text-sm">
          <li
            aria-hidden="true"
            className="hidden grid-cols-[1.35fr_repeat(4,minmax(0,1fr))_1.1fr] gap-2 rounded-lg bg-slate-50 px-2 py-3 font-medium text-slate-600 @min-[42rem]/entries:grid"
          >
            <span>{t("Date")}</span>
            {fields.map(([label, key]) => (
              <span key={key} className="text-right">
                {t(label)}
              </span>
            ))}
            <span />
          </li>
          {recent.map((row) => (
            <li
              key={row.id}
              className="grid grid-cols-[repeat(2,minmax(0,1fr))] items-center gap-2 px-2 py-2 tabular-nums hover:bg-slate-50 @min-[42rem]/entries:grid-cols-[1.35fr_repeat(4,minmax(0,1fr))_1.1fr]"
            >
              <Link
                to={"/day-entry?entry=" + row.id}
                className={
                  "flex min-h-11 flex-col justify-center rounded-md font-semibold text-slate-950 hover:text-brand-700 " +
                  focusRing
                }
              >
                {formatDate(row.day)}
                <span className="text-sm font-normal text-slate-500">
                  {t("Entry no.")} {row.id}
                </span>
              </Link>
              {fields.map(([label, key]) => (
                <div
                  key={key}
                  className={
                    key === "sales"
                      ? "font-semibold text-slate-950 @min-[42rem]/entries:text-right"
                      : "text-slate-700 @min-[42rem]/entries:text-right"
                  }
                >
                  <span className="block font-normal text-slate-500 @min-[42rem]/entries:sr-only">
                    {t(label)}
                  </span>
                  {amount(row[key])}
                </div>
              ))}
              <Link
                to={"/day-entry?entry=" + row.id + "&mode=edit"}
                aria-label={t("Edit entry") + " " + row.id}
                className={
                  link +
                  " col-start-2 row-start-1 justify-self-end bg-brand-50 px-2 @min-[42rem]/entries:col-auto @min-[42rem]/entries:row-auto"
                }
              >
                <Pencil size={15} className="shrink-0" aria-hidden="true" />
                {t("Edit entry")}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function TopCustomers() {
  const { customers } = useWorkspace();
  const { t, formatPaise } = useLocale();
  const top = customers.records
    .map((customer) => ({ ...customer, due: customerBalance(customer) }))
    .filter((customer) => customer.active !== false && customer.due > 0)
    .sort((a, b) => b.due - a.due || a.name.localeCompare(b.name))
    .slice(0, 5);

  // Bar segments compare only the positive balances shown below.
  const displayedBalance = top.reduce((sum, customer) => sum + customer.due, 0);
  return (
    <section className={card + " flex flex-col"}>
      <h2 className={heading}>{t("Top 5 credit customers")}</h2>
      {customers.error ? (
        <p role="alert" className="py-4 text-sm text-red-700">
          {t("Unable to load customers.")}
        </p>
      ) : customers.isLoading ? (
        <p role="status" className="py-4 text-sm">
          {t("Loading…")}
        </p>
      ) : !top.length ? (
        <p className="py-4 text-sm text-slate-600">{t("No outstanding balances.")}</p>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-slate-100"
          >
            {top.map((customer, index) => (
              <span
                key={customer.id}
                className={"w-(--share) " + colors[index]}
                style={{ "--share": (customer.due / displayedBalance) * 100 + "%" }}
              />
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-500">
            {t("Current Outstanding")} · {t("All dates")}
          </p>
          <ol className="mt-1 divide-y divide-slate-100 text-sm">
            {top.map((customer, index) => (
              <li
                key={customer.id}
                className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-3.5"
              >
                <span className="flex min-w-0 items-center gap-2.5 text-slate-600">
                  <span
                    aria-hidden="true"
                    className={"size-2 shrink-0 rounded-full " + colors[index]}
                  />
                  <span className="wrap-anywhere">{customer.name}</span>
                </span>
                <strong className="font-semibold tabular-nums text-slate-950">
                  {formatPaise(customer.due)}
                </strong>
              </li>
            ))}
          </ol>
        </>
      )}
      <Link
        to="/credit-customers"
        className={link + " mt-auto justify-between! border-t border-slate-100 pt-2"}
      >
        {t("Credit Customers")}
        <ChevronRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}

export default function OverviewActivity({ entries = [] }) {
  return (
    // Match the exact breakpoint and column widths of the analytics row in Dashboard.jsx.
    <div className="mt-4 grid min-w-0 gap-4 @4xl:grid-cols-[minmax(0,2.25fr)_minmax(15rem,1fr)]">
      <RecentEntries entries={entries} />
      <TopCustomers />
    </div>
  );
}
