// Re-export the same client so workspace calls share cookies and interceptors with login.

export * from "../../lib/axiosInstance.js";
export { default } from "../../lib/axiosInstance.js";
