// Send recipe configuration requests for the selected business.

import axiosInstance from "../../../lib/axiosInstance.js";

function recipeUrl(businessId, productId) {
  return `/businesses/${businessId}/products/${productId}/recipes`;
}

export async function getActiveRecipe(businessId, productId, signal) {
  const response = await axiosInstance.get(`${recipeUrl(businessId, productId)}/active`, {
    signal,
  });
  return response.data.data;
}

export async function getRecipeHistory(businessId, productId, signal) {
  const response = await axiosInstance.get(`${recipeUrl(businessId, productId)}/history`, {
    signal,
  });
  return response.data.data;
}

export async function getRecipeById(businessId, productId, recipeId, signal) {
  const response = await axiosInstance.get(`${recipeUrl(businessId, productId)}/${recipeId}`, {
    signal,
  });
  return response.data.data;
}

export async function updateRecipeConfiguration(businessId, productId, expectedVersion, recipe) {
  const response = await axiosInstance.put(`${recipeUrl(businessId, productId)}/configuration`, {
    expectedVersion,
    recipe,
  });
  return response.data.data;
}

export async function archiveActiveRecipe(businessId, productId, expectedVersion) {
  const response = await axiosInstance.patch(
    `${recipeUrl(businessId, productId)}/active/archive`,
    null,
    { params: { expectedVersion } },
  );
  return response.data.data;
}
