// Coordinate product loading, editing and list state for the item screens.

import { Link } from "react-router-dom";
import { Boxes } from "lucide-react";
import { secondaryButton } from "../../components/formStyles";

import { useState } from "react";

import { Plus, RefreshCw, CheckCircle, X, Store } from "lucide-react";

import { useLocale } from "../../i18n/locale";

import useProducts from "./hooks/useProducts";

import ProductSummary from "./ProductSummary";

import ProductFilters from "./ProductFilters.jsx";

import ProductPagination from "./ProductPagination";

import ProductForm from "./ProductForm";

import ProductTable from "./ProductTable";

import ProductStatusDialog from "./ProductStatusDialog";

import { DEFAULT_PRODUCT_FILTERS, filterProducts, paginateProducts } from "./productFilters";

// Business-specific product workspace
function ProductWorkspace({ businessId, businessName, businessActive }) {
  const { t } = useLocale();

  const {
    products,
    loading,
    saving,
    error,
    refreshProducts,
    addProduct,
    editProduct,
    deactivateProduct,
    activateProduct,
  } = useProducts(businessId);

  // Search and filtering
  const [filters, setFilters] = useState({
    ...DEFAULT_PRODUCT_FILTERS,
  });

  // Pagination
  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(10);

  // Product form
  const [formMode, setFormMode] = useState(null);

  const [selectedProduct, setSelectedProduct] = useState(null);

  // Archive and restore confirmation
  const [statusProduct, setStatusProduct] = useState(null);

  // Success notification
  const [message, setMessage] = useState("");

  const filteredProducts = filterProducts(products, filters);

  const pagination = paginateProducts(filteredProducts, page, pageSize);

  const writesDisabled = saving || loading || Boolean(error) || !businessActive;

  // Update filters
  function handleFilterChange(field, value) {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPage(1);
  }

  // Reset filters
  function resetFilters() {
    setFilters({
      ...DEFAULT_PRODUCT_FILTERS,
    });

    setPage(1);
  }

  // Change page size
  function handlePageSizeChange(value) {
    setPageSize(value);

    setPage(1);
  }

  // Open create form
  function openCreateForm() {
    if (writesDisabled) {
      return;
    }

    setMessage("");

    setSelectedProduct(null);

    setFormMode("create");
  }

  // Open edit form
  function openEditForm(product) {
    if (writesDisabled || !product.active) {
      return;
    }

    setMessage("");

    setSelectedProduct(product);

    setFormMode("edit");
  }

  // Close product form
  function closeForm() {
    setFormMode(null);

    setSelectedProduct(null);
  }

  // Save product
  async function handleSave(productData, recipe) {
    if (!businessActive) {
      throw new Error("Business is not active");
    }

    if (formMode === "edit") {
      await editProduct(selectedProduct.id, productData);

      setMessage("Product updated successfully");
    } else {
      await addProduct(productData, recipe);

      resetFilters();

      setMessage("Product created successfully");
    }

    closeForm();
  }

  // Open status confirmation
  function openStatusDialog(product) {
    if (writesDisabled) {
      return;
    }

    setMessage("");

    setStatusProduct(product);
  }

  // Archive or restore
  async function handleStatusChange(product) {
    if (!businessActive) {
      throw new Error("Business is not active");
    }

    if (product.active) {
      await deactivateProduct(product.id);

      setMessage("Product archived successfully");
    } else {
      await activateProduct(product.id);

      setMessage("Product restored successfully");
    }

    setStatusProduct(null);
  }

  return (
    <main
      className="
                mx-auto min-h-full
                max-w-7xl
                space-y-5 bg-slate-50
                px-4 py-6 text-slate-800
                md:px-6 xl:px-8
            "
    >
      {/* Page header */}
      <header
        className="
                    flex flex-wrap items-center
                    justify-between gap-4
                "
      >
        <div>
          {businessName && (
            <p className="mb-2 flex items-center gap-2 text-sm text-brand-600">
              <Store size={16} aria-hidden="true" />

              {businessName}
            </p>
          )}

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t("Items")}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {t("Manage products, selling prices and availability")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!formMode && (
            <Link to="/inventory" className={secondaryButton}>
              <Boxes size={16} aria-hidden="true" />
              {t("Inventory")}
            </Link>
          )}

          <button
            type="button"
            onClick={refreshProducts}
            disabled={loading || saving}
            className="
                            inline-flex min-h-11 items-center justify-center gap-2
                            rounded-lg border
                            border-slate-200 bg-white
                            px-4 py-2.5 text-sm
                            font-medium text-slate-700
                            hover:bg-slate-100
                            disabled:opacity-50
                        "
          >
            <RefreshCw size={16} aria-hidden="true" className={loading ? "animate-spin" : ""} />

            {t("Refresh")}
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            disabled={writesDisabled || Boolean(formMode)}
            className="
                            inline-flex min-h-11 items-center justify-center gap-2
                            rounded-lg bg-brand-600
                            px-4 py-2.5 text-sm
                            font-medium text-white
                            hover:bg-brand-700
                            disabled:opacity-50
                        "
          >
            <Plus size={18} aria-hidden="true" />

            {t("Add Product")}
          </button>
        </div>
      </header>

      {/* Inactive business warning */}
      {!businessActive && (
        <p
          role="status"
          className="
                        rounded-lg border
                        border-amber-200
                        bg-amber-50 p-3
                        text-sm text-amber-800
                    "
        >
          {t("This business is inactive. Products are read-only.")}
        </p>
      )}

      {/* Product summary */}
      <ProductSummary products={products} loading={loading} error={error} />

      {/* Success notification */}
      {message && (
        <div
          role="status"
          className="
                        flex items-center gap-3
                        rounded-lg border
                        border-emerald-200
                        bg-emerald-50 p-3
                        text-sm text-emerald-800
                    "
        >
          <CheckCircle size={19} aria-hidden="true" />

          <span className="flex-1">{t(message)}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label={t("Close")}
            className="rounded p-1 hover:bg-emerald-100"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Create or edit product */}
      {formMode && businessActive && (
        <ProductForm
          key={formMode === "create" ? "create" : `edit-${selectedProduct.id}`}
          product={selectedProduct}
          businessId={businessId}
          saving={saving}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      {/* Search and filters */}
      <ProductFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={resetFilters}
        disabled={loading}
      />

      {/* Product table */}
      <ProductTable
        products={pagination.records}
        loading={loading}
        saving={saving || !businessActive || Boolean(formMode) || Boolean(statusProduct)}
        error={error}
        onEdit={openEditForm}
        onArchive={openStatusDialog}
        onRestore={openStatusDialog}
        onRetry={refreshProducts}
      />

      {/* Pagination */}
      {!loading && !error && (
        <ProductPagination
          pagination={pagination}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* Archive or restore confirmation */}
      {statusProduct && businessActive && (
        <ProductStatusDialog
          key={`${statusProduct.id}-${statusProduct.active}`}
          product={statusProduct}
          saving={saving}
          onConfirm={handleStatusChange}
          onCancel={() => setStatusProduct(null)}
        />
      )}
    </main>
  );
}

// Remount product workspace when business changes
export default function ProductManagement({ businessId, businessName, businessActive = true }) {
  const { t } = useLocale();

  if (businessId == null || businessId === "") {
    return (
      <main className="p-6">
        <div
          className="
                        rounded-xl border
                        border-slate-200
                        bg-white p-8
                        text-center
                    "
        >
          <Store size={32} className="mx-auto text-slate-400" aria-hidden="true" />

          <h2 className="mt-3 font-semibold text-slate-800">{t("Select a business")}</h2>

          <p className="mt-2 text-sm text-slate-500">
            {t("Select a business to manage its products")}
          </p>
        </div>
      </main>
    );
  }

  return (
    <ProductWorkspace
      key={String(businessId)}
      businessId={businessId}
      businessName={businessName}
      businessActive={businessActive}
    />
  );
}
