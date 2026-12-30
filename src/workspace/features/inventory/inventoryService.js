// Keep inventory paths and requests together so stock forms can focus on user input.

import client from "../../lib/axiosInstance";

export function inventoryApi(businessId) {
  const base = `/businesses/${businessId}/inventory`;
  const get = (path, signal, params) =>
    client.get(base + path, { signal, params }).then((response) => response.data.data);
  const save = (method, path, data) =>
    client.request({ method, url: base + path, data }).then((response) => response.data.data);

  return {
    summary: (signal) => get("/summary", signal),
    items: (params, signal) => get("/items", signal, params),
    lowStock: (params, signal) => get("/low-stock", signal, params),
    item: (id, signal) => get(`/items/${id}`, signal),
    lookup: (type, id, signal) =>
      get(`/${type === "INGREDIENT" ? "ingredients" : "products"}/${id}`, signal),
    initialize: (data) => save("post", "/items", data),
    tracking: (id, data) => save("patch", `/ingredients/${id}/tracking`, data),
    adjustment: (id, data) => save("post", `/items/${id}/adjustments`, data),
    loss: (id, data) => save("post", `/items/${id}/losses`, data),
    minimum: (id, minimumStockLevel) =>
      save("patch", `/items/${id}/minimum-stock`, { minimumStockLevel }),
    history: (params, signal) => get("/movements", signal, params),
    movement: (id, signal) => get(`/movements/${id}`, signal),
  };
}

export const movements = {
  OPENING_STOCK: "Opening stock",
  ADJUSTMENT_IN: "Stock in",
  ADJUSTMENT_OUT: "Stock out",
  WASTAGE: "Wastage",
  DAMAGE: "Damage",
  PURCHASE: "Purchase",
  PRODUCTION_CONSUMPTION: "Production use",
  PRODUCT_SALE: "Product sale",
  RETURN_IN: "Return in",
  RETURN_OUT: "Return out",
};

export const units = { ML: "ml", GRAM: "g", PIECE: "pcs" };

export function errorText(error, t) {
  const status = error?.response?.status;
  if (!status || status >= 500) return t("Unable to confirm. Refresh before trying again.");
  const message = error.response.data?.message;
  return typeof message === "string" ? t(message) : t("Check your entries.");
}
