// Scope requests to one business. A missing payload defaults to GET and a supplied payload
// defaults to POST.

import axios from "../../lib/axiosInstance";
export async function operation(
  businessId,
  path,
  data,
  method = data === undefined ? "get" : "post",
  signal,
) {
  const response = await axios({ method, url: `/businesses/${businessId}/${path}`, data, signal });
  if (!response.data?.success) throw new Error(response.data?.message || "Request failed");
  return response.data.data;
}
export { toPaise } from "./money.js";
