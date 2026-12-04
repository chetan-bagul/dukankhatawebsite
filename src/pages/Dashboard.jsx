import { useLocale } from "../i18n/locale";

// ==================== REACT IMPORTS ====================

import {
  lazy,
  Suspense,
  useMemo,
  useState,
} from "react";

// ==================== ICON IMPORTS ====================

import {
  Download,
  Plus,
} from "lucide-react";

// ==================== ROUTER IMPORTS ====================

import { Link } from "react-router-dom";

// ==================== COMMON COMPONENTS ====================

import DataCard, {
  DataLoadError,
  DataLoadingStatus,
} from "../components/DataCard";

import ReportDateFilter from "../components/ReportDateFilter";

// ==================== BUTTON STYLES ====================

import {
  primaryButton,
  secondaryButton,
} from "../components/formStyles";

// ==================== WORKSPACE CONTEXT ====================

import { useWorkspace } from "../context/workspaceContext";

// ==================== DASHBOARD COMPONENTS ====================

import DailyCollectionsTable from "../features/dashboard/DailyCollectionsTable";
import OverviewSummary from "../features/dashboard/OverviewSummary";
import PaymentBreakdown from "../features/dashboard/PaymentBreakdown";
import TopCreditCustomers from "../features/dashboard/TopCreditCustomers";

// ==================== DASHBOARD REPORT FUNCTIONS ====================

import {
  buildDashboardReport,
  dashboardCsv,
  rankCreditCustomers,
} from "../features/dashboard/dashboardReport";

// ==================== UTILITY FUNCTIONS ====================

import { downloadCsv } from "../lib/csv";
import { usePagination } from "../lib/usePagination";

// ==================== LAZY LOADING ====================

// Load the Collection Analytics component only when required
const CollectionAnalytics = lazy(() =>
  import("../features/dashboard/CollectionAnalytics")
);

// ==================== MAIN DASHBOARD COMPONENT ====================

export default function Dashboard() {
  const { t } = useLocale();

  // ==================== WORKSPACE DATA ====================

  // Access shared application records
  const {
    dayEntries,
    expenses,
    customers,
  } = useWorkspace();

  // ==================== STATE MANAGEMENT ====================

  // Selected report date range
  const [range, setRange] = useState(null);

  // ==================== DASHBOARD REPORT ====================

  // Calculate daily collection records and financial totals
  const { records, totals } = useMemo(
    () =>
      buildDashboardReport(
        dayEntries.records,
        expenses.records,
        range
      ),
    [
      dayEntries.records,
      expenses.records,
      range,
    ]
  );

  // ==================== CREDIT CUSTOMER REPORT ====================

  // Calculate and rank credit customers
  const credit = useMemo(
    () =>
      rankCreditCustomers(
        customers.records,
        range
      ),
    [
      customers.records,
      range,
    ]
  );

  // ==================== PAGINATION ====================

  // Display five daily collection records per page
  const pagination = usePagination(
    records.length,
    5
  );

  // ==================== DATA LOADING ERROR ====================

  // Display an error page if any required data fails to load
  if (
    dayEntries.error ||
    expenses.error ||
    customers.error
  ) {
    return <DataLoadError title={t("Overview")} />;
  }

  // ==================== LOADING STATUS ====================

  const loading =
    dayEntries.isLoading ||
    expenses.isLoading;

  // ==================== DATE RANGE FILTER ====================

  function applyRange(nextRange) {

    // Update the selected report period
    setRange(nextRange);

    // Reset pagination to the first page
    pagination.setPage(1);
  }

  // ==================== DASHBOARD UI ====================

  return (
    <main className="@container mx-auto min-h-full max-w-[100rem] bg-slate-50 px-4 py-6 text-slate-800 md:px-6 xl:px-8 xl:py-8">

      {/* ==================== LOADING INDICATOR ==================== */}

      <DataLoadingStatus
        loading={loading || customers.isLoading}
      />

      {/* ==================== DASHBOARD HEADER ==================== */}

      <header className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">

        {/* Page Title */}

        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 @lg:text-4xl">{t("Overview")}</h1>

        {/* ==================== HEADER ACTION BUTTONS ==================== */}

        <div className="flex flex-wrap gap-2">

          {/* Export CSV Button */}

          <button
            type="button"
            className={secondaryButton}
            disabled={loading}
            onClick={() =>
              downloadCsv(
                "daily-collections.csv",
                dashboardCsv(records, t)
              )
            }
          >
            <Download
              size={16}
              aria-hidden="true"
            />{t("Export CSV")}</button>

          {/* Add Day Entry Button */}

          <Link
            to="/day-entry"
            className={primaryButton}
          >
            <Plus
              size={16}
              aria-hidden="true"
            />{t("Add Day Entry")}</Link>

        </div>

      </header>

      {/* ==================== REPORT DATE FILTER ==================== */}

      <ReportDateFilter
        appliedRange={range}
        onApply={applyRange}
        title={t("Report period")}
        headingId="dashboard-report-period"
        compact
        autoApply
        className="mb-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
      />

      {/* ==================== OVERVIEW SUMMARY CARDS ==================== */}

      <OverviewSummary
        totals={totals}
        loading={loading}
      />

      {/* ==================== SALES ANALYTICS SECTION ==================== */}

      <section
        aria-label={t("Sales charts")}
        className="mb-5 grid gap-4 @3xl:grid-cols-[minmax(0,2.2fr)_minmax(15rem,1fr)]"
      >

        {/* Collection Analytics Chart */}

        <Suspense fallback={<ChartPlaceholder />}>

          <CollectionAnalytics
            records={records}
            loading={loading}
          />

        </Suspense>

        {/* Payment Breakdown Chart */}

        <PaymentBreakdown
          totals={totals}
          loading={loading}
        />

      </section>

      {/* ==================== DAILY COLLECTIONS SECTION ==================== */}

      <section
        aria-label={t("Daily records and credit customers")}
        className="grid gap-4 @3xl:grid-cols-[minmax(0,2.2fr)_minmax(15rem,1fr)]"
      >

        {/* Day-wise Collections Table */}

        <DailyCollectionsTable
          records={records}
          totals={totals}
          pagination={pagination}
          loading={loading}
        />

        {/* Top Credit Customers */}

        <TopCreditCustomers
          ranked={credit.ranked}
          total={credit.total}
          loading={customers.isLoading}
        />

      </section>

    </main>
  );
}

// ==================== CHART LOADING PLACEHOLDER ====================

// Display a loading skeleton while the analytics component loads
function ChartPlaceholder() {

  return (
    <>

      {/* Loading Status */}

      <DataLoadingStatus loading />

      {/* Chart Skeleton */}

      <DataCard
        loading
        className="rounded-xl border border-slate-200 bg-white p-5"
        skeletonClassName="min-h-60"
      />

    </>
  );
}
