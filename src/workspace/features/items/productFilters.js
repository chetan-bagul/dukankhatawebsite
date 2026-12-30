// Decide which products match the active list controls.

export const DEFAULT_PRODUCT_FILTERS = {
  search: "",
  trackingType: "ALL",
  status: "ALL",
};

// Calculate dashboard summary
export function getProductSummary(products = []) {
  return {
    total: products.length,

    active: products.filter((product) => product.active).length,

    archived: products.filter((product) => !product.active).length,

    batchBased: products.filter((product) => product.trackingType === "BATCH_BASED").length,

    quantityBased: products.filter((product) => product.trackingType === "QUANTITY_BASED").length,
  };
}

// Search and filter products
export function filterProducts(products = [], filters = DEFAULT_PRODUCT_FILTERS) {
  const search = filters.search.trim().toLowerCase();

  return products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.sellingUnit.toLowerCase().includes(search);

    const matchesType =
      filters.trackingType === "ALL" || product.trackingType === filters.trackingType;

    const matchesStatus =
      filters.status === "ALL" ||
      (filters.status === "ACTIVE" && product.active) ||
      (filters.status === "ARCHIVED" && !product.active);

    return matchesSearch && matchesType && matchesStatus;
  });
}

// Paginate filtered products
export function paginateProducts(products = [], page = 1, pageSize = 10) {
  const allowedPageSizes = [5, 10, 20];

  const validPageSize = allowedPageSizes.includes(Number(pageSize)) ? Number(pageSize) : 10;

  const totalProducts = products.length;

  const totalPages = Math.max(1, Math.ceil(totalProducts / validPageSize));

  const requestedPage = Math.trunc(Number(page)) || 1;

  const currentPage = Math.min(Math.max(requestedPage, 1), totalPages);

  const startIndex = (currentPage - 1) * validPageSize;

  const endIndex = startIndex + validPageSize;

  const records = products.slice(startIndex, endIndex);

  return {
    records,

    currentPage,

    totalPages,

    totalProducts,

    pageSize: validPageSize,

    from: totalProducts === 0 ? 0 : startIndex + 1,

    to: Math.min(endIndex, totalProducts),

    hasPrevious: currentPage > 1,

    hasNext: currentPage < totalPages,
  };
}
