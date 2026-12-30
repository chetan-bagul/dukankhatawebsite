// Read and update ingredients within the selected business.

import axiosInstance from "../../../lib/axiosInstance.js";

// Only active ingredients and packages are selectable in new recipes.
export async function getActiveIngredients(businessId, signal) {
  const response = await axiosInstance.get(`/businesses/${businessId}/ingredients`, {
    params: { active: true },
    signal,
  });
  return response.data.data;
}

export async function getActiveIngredientPackages(businessId, ingredientId, signal) {
  const response = await axiosInstance.get(
    `/businesses/${businessId}/ingredients/${ingredientId}/packages`,
    { params: { active: true }, signal },
  );
  return response.data.data;
}
