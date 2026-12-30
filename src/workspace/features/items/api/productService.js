// Send product requests for the selected business.

import axiosInstance from "../../../lib/axiosInstance.js";

// Generate business-specific product API URL
function getProductBaseUrl(businessId) {
  return `/businesses/${businessId}/products`;
}

// Prepare common product request data
function prepareProductData(productData) {
  return {
    inventoryPolicy: productData.inventoryPolicy,
    estimatedUnitCost: productData.estimatedUnitCost,
    cupIngredients: productData.cupIngredients,
    name: productData.name.trim(),

    sellingUnit: productData.sellingUnit.trim(),

    sellingPrice: Number(productData.sellingPrice),
  };
}

// 1. Create product
export async function createProduct(businessId, productData) {
  const requestData = {
    ...prepareProductData(productData),

    trackingType: productData.trackingType,
  };

  const response = await axiosInstance.post(getProductBaseUrl(businessId), requestData);

  return response.data.data;
}

// 2. Get all products
export async function getAllProducts(businessId, filters = {}, signal) {
  const params = {};

  if (filters.trackingType && filters.trackingType !== "ALL") {
    params.trackingType = filters.trackingType;
  }

  if (typeof filters.active === "boolean") {
    params.active = filters.active;
  }

  const response = await axiosInstance.get(getProductBaseUrl(businessId), {
    params,
    signal,
  });

  return response.data.data;
}

// 3. Get product by ID
export async function getProductById(businessId, productId, signal) {
  const response = await axiosInstance.get(`${getProductBaseUrl(businessId)}/${productId}`, {
    signal,
  });

  return response.data.data;
}

// 4. Update product
export async function updateProduct(businessId, productId, productData) {
  const requestData = prepareProductData(productData);

  const response = await axiosInstance.put(
    `${getProductBaseUrl(businessId)}/${productId}`,
    requestData,
  );

  return response.data.data;
}

// 5. Archive product
export async function archiveProduct(businessId, productId) {
  const response = await axiosInstance.patch(
    `${getProductBaseUrl(businessId)}/${productId}/archive`,
  );

  return response.data.data;
}

// 6. Restore product
export async function restoreProduct(businessId, productId) {
  const response = await axiosInstance.patch(
    `${getProductBaseUrl(businessId)}/${productId}/restore`,
  );

  return response.data.data;
}

// Create a batch product and its initial recipe in one transaction.
export async function createProductWithRecipe(businessId, productData, recipe) {
  const response = await axiosInstance.post(`${getProductBaseUrl(businessId)}/with-recipe`, {
    product: { ...prepareProductData(productData), trackingType: productData.trackingType },
    recipe,
  });
  return response.data.data;
}
