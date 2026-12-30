// Coordinate customer balances, filters and the dialog for each ledger action.

// ==================== REACT IMPORTS ====================

import { useEffect, useMemo, useRef, useState } from "react";

// ==================== ICON IMPORTS ====================

import { Clock, Download, IndianRupee, Plus, Users, Wallet } from "lucide-react";

// ==================== COMMON COMPONENTS ====================

import { DataLoadError, DataLoadingStatus } from "../components/DataCard";

import MetricCard from "../components/MetricCard";
import PageHeader from "../components/PageHeader";
import ReportDateFilter from "../components/ReportDateFilter";

// ==================== BUTTON STYLES ====================

import { primaryButton, secondaryButton } from "../components/formStyles";

// ==================== WORKSPACE CONTEXT ====================

import { useBusiness } from "../context/businessContext";
import { useSession } from "../context/sessionContext";
import { pendingOperationKey, readPending, reservePending } from "../lib/transactionSafety";
import { useWorkspace } from "../context/workspaceContext";

// ==================== CUSTOMER COMPONENTS ====================

import CustomerDialog from "../features/credit-customers/CustomerDialog";
import CustomerLedger from "../features/credit-customers/CustomerLedger";

// ==================== CUSTOMER RECORD FUNCTIONS ====================

import {
  creditCsvRows,
  customerReport,
  filterCustomerReports,
  customerBalance,
} from "../features/credit-customers/creditRecords";

// ==================== UTILITY FUNCTIONS ====================

import { downloadCsv, spreadsheetCsv } from "../lib/csv";

import { useLocale } from "../i18n/locale";
import { usePagination } from "../lib/usePagination";

// Keep long groups of Tailwind utilities outside the markup.
const balanceGridClasses = [
  "max-md:grid-cols-2 max-md:p-3 max-md:gap-2 max-md:[&>:nth-child(3)]:col-span-full",
  "max-md:[&>:nth-child(3)]:row-start-1 max-md:[&>:nth-child(3)]:bg-[#172f78]",
  "max-md:[&>:nth-child(3)]:border-[#172f78] max-md:[&>:nth-child(3)_dt]:text-[#d6e2ff]",
  "max-md:[&>:nth-child(3)_dd]:text-white max-md:[&>:nth-child(3)_dd]:text-[28px]",
  "max-md:[&>:last-child]:col-span-full grid grid-cols-1 gap-3 bg-slate-50/70 p-4",
  "@sm:grid-cols-2 @lg:p-5 @4xl:grid-cols-4",
].join(" ");

// ==================== MAIN COMPONENT ====================

export default function CreditCustomers() {
  const { t, translateError, formatPaise, formatNumber } = useLocale();

  // ==================== WORKSPACE DATA ====================

  const { customers, items, legacyCustomers } = useWorkspace();
  const { profile } = useSession();
  const importLock = useRef(false);
  const { businessId } = useBusiness();

  // ==================== STATE MANAGEMENT ====================

  // Customer search
  const [search, setSearch] = useState("");

  // Customer payment status filter
  const [status, setStatus] = useState("all");

  // Selected report date range
  const [range, setRange] = useState(null);

  // Customer dialog state
  const [dialog, setDialog] = useState(() =>
    new URLSearchParams(window.location.search).has("add") ? { mode: "add" } : null,
  );

  // Success and error notifications
  const [notice, setNotice] = useState(null);
  const [mutating, setMutating] = useState(false);
  useEffect(() => {
    if (notice?.message) {
      const timer = setTimeout(() => setNotice(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [notice]);

  // ==================== CUSTOMER REPORT ====================

  const { summary, reports } = useMemo(
    () => customerReport(customers.records, range),
    [customers.records, range],
  );

  // ==================== SEARCH AND FILTER ====================

  const visible = useMemo(
    () => filterCustomerReports(reports, search, status),
    [reports, search, status],
  );

  // ==================== PAGINATION ====================

  const pagination = usePagination(visible.length);

  // ==================== DATA LOADING ERROR ====================

  if (customers.error || items.error) {
    return (
      <DataLoadError title={t("Credit Customers")} onRetry={() => {
        if (customers.error) customers.retry();
        if (items.error) items.retry();
      }} />
    );
  }

  // ==================== LOADING STATUS ====================

  const loading = customers.isLoading || items.isLoading;

  // ==================== SELECTED CUSTOMER ====================

  const selected = customers.records.find((customer) => customer.id === dialog?.id);

  // ==================== SUMMARY CARDS ====================

  const cards = [
    ["Total Credit", formatPaise(summary.credit), Wallet],
    ["Payments Received", formatPaise(summary.payment), IndianRupee],
    ["Current Outstanding", formatPaise(summary.due), Clock],
    [range ? "Customers in Period" : "Total Customers", formatNumber(summary.customerCount), Users],
  ];

  // ==================== OPEN CUSTOMER DIALOG ====================

  function open(mode, customer) {
    setNotice(null);

    setDialog({
      mode,
      id: customer?.id,
    });
  }

  // ==================== DELETE CUSTOMER ====================

  async function remove(customer) {
    if (mutating) return;
    const restoring = customer.active === false;
    if (!window.confirm(t(restoring ? "Restore customer?" : "Archive customer?"))) return;
    setMutating(true);
    try {
      await customers.save(restoring ? "restore" : "archive", customer.id, {});
      setNotice({ message: restoring ? "Customer restored." : "Customer archived." });
    } catch (e) {
      setNotice({ error: e.response?.data?.message || e.message });
    } finally {
      setMutating(false);
    }
  }
  async function importBalance(customer) {
    if (mutating || importLock.current) return;
    const due = customerBalance(customer);
    if (
      due < 0 ||
      !window.confirm(
        t("Import only this opening balance? Old transactions will remain in the browser.") +
          " " +
          formatPaise(due),
      )
    )
      return;
    importLock.current = true;
    setMutating(true);
    const key = pendingOperationKey(profile.id, businessId, "legacy-import." + customer.id);
    try {
      const payload = readPending(sessionStorage, key) ?? {
        requestId: crypto.randomUUID(),
        name: customer.name,
        phone: customer.phone,
        address: customer.address || "",
        openingBalancePaise: due,
      };
      reservePending(sessionStorage, key, payload);
      await customers.save("add", undefined, payload);
      sessionStorage.removeItem(key);
      setNotice({ message: "Customer saved successfully." });
    } catch (e) {
      setNotice({ error: e.response?.data?.message || e.message });
    } finally {
      importLock.current = false;
      setMutating(false);
    }
  }

  // ==================== PAGE UI ====================

  return (
    <main className="min-h-full bg-slate-50 px-4 py-6 text-slate-800 md:px-6 lg:px-8 lg:py-8">
      {new URLSearchParams(window.location.search).has("receive") && (
        <select
          aria-label={t("Receive Payment")}
          className="mb-4 max-w-full rounded-lg border bg-white p-3"
          value=""
          onChange={(e) => {
            const c = customers.records.find((r) => String(r.id) === e.target.value);
            if (c) open("payment", c);
          }}
        >
          <option value="">
            {t("Receive Payment")} · {t("Customer")}
          </option>
          {reports
            .filter((r) => r.due > 0)
            .map(({ customer: c }) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.phone}
              </option>
            ))}
        </select>
      )}

      {/* ==================== LOADING INDICATOR ==================== */}

      <DataLoadingStatus loading={loading} />

      {/* ==================== MAIN CONTAINER ==================== */}

      <div className="@container mx-auto max-w-7xl">
        {/* ==================== PAGE HEADER ==================== */}

        <PageHeader
          title={t("Credit Customers")}
          description={t("Track credit sales, payments, and customer balances.")}
        >
          {/* Export CSV Button */}

          <button
            type="button"
            className={secondaryButton}
            disabled={loading}
            onClick={() =>
              downloadCsv("credit-transactions.csv", spreadsheetCsv(creditCsvRows(visible, t)))
            }
          >
            <Download size={16} aria-hidden="true" />

            {t("Export CSV")}
          </button>

          {/* Add Customer Button */}

          <button
            type="button"
            className={primaryButton}
            disabled={loading}
            onClick={() => open("add")}
          >
            <Plus size={16} aria-hidden="true" />

            {t("Add Customer")}
          </button>
        </PageHeader>

        {/* ==================== CREDIT OVERVIEW ==================== */}

        <section
          aria-labelledby="credit-overview-title"
          className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
        >
          {/* Report Date Filter */}

          <ReportDateFilter
            appliedRange={range}
            onApply={(next) => {
              setRange(next);
              pagination.setPage(1);
            }}
            title={t("Credit overview")}
            headingId="credit-overview-title"
            className="border-b border-slate-100 p-4 @lg:p-5"
          />

          {/* ==================== METRIC CARDS ==================== */}

          <div className={balanceGridClasses}>
            {cards.map(([label, value, icon]) => (
              <MetricCard
                key={label}
                label={t(label)}
                value={value}
                icon={icon}
                loading={loading}
              />
            ))}
          </div>

          {/* Outstanding Balance Information */}

          {range && (
            <p className="px-4 pb-4 text-xs text-slate-600 @lg:px-5">
              {t("Current outstanding reflects balances across all dates.")}
            </p>
          )}
        </section>

        {/* ==================== SUCCESS NOTIFICATION ==================== */}

        {notice?.message && (
          <p
            role="status"
            className="fixed bottom-5 right-5 z-50 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-800 shadow-lg"
          >
            {t(notice.message)}
          </p>
        )}

        {/* ==================== ERROR NOTIFICATION ==================== */}

        {notice?.error && (
          <p role="alert" className="mb-4 text-sm text-red-700">
            {translateError(notice.error)}
          </p>
        )}

        {/* ==================== CUSTOMER LEDGER ==================== */}

        <CustomerLedger
          // Filtered customer records
          reports={visible}
          // Pagination configuration
          pagination={pagination}
          // Check whether customers exist
          hasCustomers={customers.records.length > 0}
          // Loading status
          loading={loading}
          // Current search value
          search={search}
          // Current payment status filter
          status={status}
          // Handle customer search
          onSearchChange={(next) => {
            setSearch(next);
            pagination.setPage(1);
          }}
          // Handle payment status filter
          onStatusChange={(next) => {
            setStatus(next);
            pagination.setPage(1);
          }}
          // Open customer transaction history
          onManage={(customer) => open("history", customer)}
          // Open edit customer dialog
          onEdit={(customer) => open("edit", customer)}
          // Delete customer
          onRemove={remove}
          busy={mutating}
        />

        {legacyCustomers.records.length > 0 && (
          <section className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <h2 className="font-semibold">{t("Legacy browser credit records")}</h2>
              <button
                className={secondaryButton}
                onClick={() =>
                  downloadCsv(
                    "legacy-credit.csv",
                    spreadsheetCsv(
                      creditCsvRows(customerReport(legacyCustomers.records, null).reports, t),
                    ),
                  )
                }
              >
                {t("Export CSV")}
              </button>
            </div>
            <p className="my-2 text-sm">
              {t(
                "Old browser history is separate. Import outstanding balances only; past sales are not recorded again.",
              )}
            </p>
            {legacyCustomers.records.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200 py-2 text-sm"
              >
                <span>
                  {c.name} · {c.phone} · {formatPaise(customerBalance(c))}
                </span>
                <button
                  className={secondaryButton}
                  disabled={
                    loading ||
                    mutating ||
                    customers.records.some((x) => x.phone === c.phone) ||
                    customerBalance(c) < 0
                  }
                  onClick={() => importBalance(c)}
                >
                  {t(
                    customers.records.some((x) => x.phone === c.phone)
                      ? "Already registered"
                      : "Import opening balance",
                  )}
                </button>
              </div>
            ))}
          </section>
        )}
      </div>

      {/* ==================== CUSTOMER DIALOG ==================== */}

      {dialog && (
        <CustomerDialog
          // Dialog mode: add, edit, history, etc.
          mode={dialog.mode}
          // Selected customer details
          customer={selected}
          // Available item records
          items={items.records}
          // Save changes to workspace
          save={customers.save}
          businessId={businessId}
          // Change dialog mode
          onChangeMode={(mode) => open(mode, selected)}
          // Close customer dialog
          onClose={() => setDialog(null)}
          // Display success notification
          onSaved={(message) => setNotice({ message })}
        />
      )}
    </main>
  );
}
