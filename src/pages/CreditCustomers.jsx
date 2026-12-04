import { useLocale } from "../i18n/locale";

// ==================== REACT IMPORTS ====================

import { useMemo, useState } from "react";

// ==================== ICON IMPORTS ====================

import {
  Clock,
  Download,
  IndianRupee,
  Plus,
  Users,
  Wallet,
} from "lucide-react";

// ==================== COMMON COMPONENTS ====================

import {
  DataLoadError,
  DataLoadingStatus,
} from "../components/DataCard";

import MetricCard from "../components/MetricCard";
import PageHeader from "../components/PageHeader";
import ReportDateFilter from "../components/ReportDateFilter";

// ==================== BUTTON STYLES ====================

import {
  primaryButton,
  secondaryButton,
} from "../components/formStyles";

// ==================== WORKSPACE CONTEXT ====================

import { useWorkspace } from "../context/workspaceContext";

// ==================== CUSTOMER COMPONENTS ====================

import CustomerDialog from "../features/credit-customers/CustomerDialog";
import CustomerLedger from "../features/credit-customers/CustomerLedger";

// ==================== CUSTOMER RECORD FUNCTIONS ====================

import {
  creditCsvRows,
  customerReport,
  filterCustomerReports,
  removeCreditCustomer,
} from "../features/credit-customers/creditRecords";

// ==================== UTILITY FUNCTIONS ====================

import {
  downloadCsv,
  spreadsheetCsv,
} from "../lib/csv";


import { usePagination } from "../lib/usePagination";

// ==================== MAIN COMPONENT ====================

export default function CreditCustomers() {
  const { formatPaise, formatNumber, t, translateError } = useLocale();
  
  // ==================== WORKSPACE DATA ====================

  const { customers, items } = useWorkspace();

  // ==================== STATE MANAGEMENT ====================

  // Customer search
  const [search, setSearch] = useState("");

  // Customer payment status filter
  const [status, setStatus] = useState("all");

  // Selected report date range
  const [range, setRange] = useState(null);

  // Customer dialog state
  const [dialog, setDialog] = useState(null);

  // Success and error notifications
  const [notice, setNotice] = useState(null);

  // ==================== CUSTOMER REPORT ====================

  const { summary, reports } = useMemo(
    () => customerReport(customers.records, range),
    [customers.records, range]
  );

  // ==================== SEARCH AND FILTER ====================

  const visible = useMemo(
    () => filterCustomerReports(reports, search, status),
    [reports, search, status]
  );

  // ==================== PAGINATION ====================

  const pagination = usePagination(visible.length);

  // ==================== DATA LOADING ERROR ====================

  if (customers.error || items.error) {
    return <DataLoadError title={t("Credit Customers")} />;
  }

  // ==================== LOADING STATUS ====================

  const loading = customers.isLoading || items.isLoading;

  // ==================== SELECTED CUSTOMER ====================

  const selected = customers.records.find(
    (customer) => customer.id === dialog?.id
  );

  // ==================== SUMMARY CARDS ====================

  const cards = [
    [
      "Total Credit",
      formatPaise(summary.credit),
      Wallet,
    ],
    [
      "Payments Received",
      formatPaise(summary.payment),
      IndianRupee,
    ],
    [
      "Current Outstanding",
      formatPaise(summary.due),
      Clock,
    ],
    [
      range ? "Customers in Period" : "Total Customers",
      formatNumber(summary.customerCount),
      Users,
    ],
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

  function remove(customer) {

    // Prevent deletion of customers with transaction history
    if (customer.transactions.length) {
      setNotice({
        error:
          "Customers with transaction history cannot be deleted.",
      });

      return;
    }

    // Ask for deletion confirmation
    if (!window.confirm(t("Delete {name}?", { name: customer.name }))) {
      return;
    }

    try {

      // Remove customer from workspace records
      customers.commit((records) =>
        removeCreditCustomer(records, customer.id)
      );

      // Display success notification
      setNotice({
        message: "Customer deleted.",
      });

    } catch (error) {

      // Display error notification
      setNotice({
        error:
          error.message || "Unable to delete the customer.",
      });

    }
  }

  // ==================== PAGE UI ====================

  return (
    <main className="min-h-full bg-slate-50 px-4 py-6 text-slate-800 md:px-6 lg:px-8 lg:py-8">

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
              downloadCsv(
                "credit-transactions.csv",
                spreadsheetCsv(creditCsvRows(visible, t))
              )
            }
          >
            <Download
              size={16}
              aria-hidden="true"
            />{t("Export CSV")}</button>

          {/* Add Customer Button */}

          <button
            type="button"
            className={primaryButton}
            disabled={loading}
            onClick={() => open("add")}
          >
            <Plus
              size={16}
              aria-hidden="true"
            />{t("Add Customer")}</button>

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
            autoApply
            className="border-b border-slate-100 p-4 @lg:p-5"
          />

          {/* ==================== METRIC CARDS ==================== */}

          <div className="grid grid-cols-1 gap-3 bg-slate-50/70 p-4 @sm:grid-cols-2 @lg:p-5 @4xl:grid-cols-4">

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
            <p className="px-4 pb-4 text-xs text-slate-600 @lg:px-5">{t("Current outstanding reflects balances across all dates.")}</p>
          )}

        </section>

        {/* ==================== SUCCESS NOTIFICATION ==================== */}

        {notice?.message && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-700"
          >
            {t(notice.message)}
          </p>
        )}

        {/* ==================== ERROR NOTIFICATION ==================== */}

        {notice?.error && (
          <p
            role="alert"
            className="mb-4 text-sm text-red-700"
          >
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
          onManage={(customer) =>
            open("history", customer)
          }

          // Open edit customer dialog
          onEdit={(customer) =>
            open("edit", customer)
          }

          // Delete customer
          onRemove={remove}
        />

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
          commit={customers.commit}

          // Change dialog mode
          onChangeMode={(mode) =>
            open(mode, selected)
          }

          // Close customer dialog
          onClose={() =>
            setDialog(null)
          }

          // Display success notification
          onSaved={(message) =>
            setNotice({ message })
          }
        />
      )}

    </main>
  );
}
