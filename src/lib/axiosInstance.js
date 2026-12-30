// Send session cookies with API calls and attach the server's CSRF token to writes.

import axios from "axios";
import { validateApiResponse } from "./apiResponse";
import { requestFeedback, requestIssue } from "./requestFeedback";
import { recordSessionActivity, clearSessionActivity } from "./sessionActivity";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  timeout: 15000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let sessionVersion = 0;
let pendingCsrf = null;

// Wrap only the transport adapter. A failed CSRF preflight still settles its own
// GET request, and the write is never counted if it was never sent.
const originalAdapter = axiosInstance.defaults.adapter;
axiosInstance.defaults.adapter = async (config) => {
  const finish = requestFeedback.start();
  try {
    const response = await axios.getAdapter(originalAdapter, config)(config);
    finish({ success: config.sessionVersion === sessionVersion });
    return response;
  } catch (error) {
    finish({
      issue: config.sessionVersion === sessionVersion ? requestIssue(error) : null,
    });
    throw error;
  }
};

export function getSessionVersion() {
  return sessionVersion;
}

export function advanceSessionVersion() {
  sessionVersion += 1;
  pendingCsrf = null;
  clearSessionActivity();
  requestFeedback.clearIssue();
  return sessionVersion;
}

function isPublicRequest(url) {
  return ["/auth/login", "/auth/register", "/auth/csrf"].includes(url);
}

function requiresCsrf(method) {
  return ["post", "put", "patch", "delete"].includes(method?.toLowerCase());
}

// Share one in-flight token request when several forms need a token at the same time.
export async function getCsrfToken() {
  if (pendingCsrf) return pendingCsrf;

  const version = sessionVersion;
  const request = axiosInstance.get("/auth/csrf").then((response) => {
    const csrf = response.data?.data;
    if (version !== sessionVersion) {
      throw new Error("Session changed during CSRF request.");
    }
    if (
      typeof csrf?.token !== "string" ||
      !csrf.token.trim() ||
      /[\r\n]/.test(csrf.token) ||
      typeof csrf.headerName !== "string" ||
      csrf.headerName.toLowerCase() !== "x-csrf-token"
    ) {
      throw new Error("Invalid CSRF response from server.");
    }
    return csrf;
  });

  pendingCsrf = request;
  try {
    return await request;
  } finally {
    if (pendingCsrf === request) pendingCsrf = null;
  }
}

// Record the current session version before dispatch so late responses can be recognized.
axiosInstance.interceptors.request.use(async (config) => {
  const version = sessionVersion;
  config.sessionVersion = version;

  if (requiresCsrf(config.method)) {
    const csrf = await getCsrfToken();
    if (version !== sessionVersion) {
      throw new Error("Session changed before request could be sent.");
    }
    config.headers.set(csrf.headerName, csrf.token);
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    if (response.config.sessionVersion !== sessionVersion)
      throw new axios.CanceledError("Session changed before response was received.");
    validateApiResponse(response.data);

    const url = response.config.url;
    if (url === "/auth/login") {
      recordSessionActivity(response.data?.data?.sessionTimeout);
    } else if (url !== "/auth/logout") {
      recordSessionActivity(response.headers["x-session-timeout"]);
    }
    return response;
  },
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.sessionVersion === sessionVersion &&
      !isPublicRequest(error.config?.url)
    ) {
      advanceSessionVersion();
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
