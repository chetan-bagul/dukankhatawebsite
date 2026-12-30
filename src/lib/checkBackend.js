// Check whether the configured backend responds during development.

import axios from "axios";

export async function checkBackend() {
  const baseURL = import.meta.env.VITE_API_BASE_URL || "/api/v1";
  const response = await axios.get("/auth/csrf", {
    baseURL,
    withCredentials: true,
    timeout: 8000,
  });
  const csrf = response.data?.data;
  return Boolean(csrf?.token && csrf?.headerName?.toLowerCase() === "x-csrf-token");
}
