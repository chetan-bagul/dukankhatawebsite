// Share the last session activity time so the app can decide when to check for expiry.

let expirationTime = 0;
let sessionTimeout = 0;

export function recordSessionActivity(timeoutSeconds) {
  const timeout = Number(timeoutSeconds);

  if (!Number.isFinite(timeout) || timeout <= 0) {
    return;
  }

  sessionTimeout = timeout;

  expirationTime = Date.now() + timeout * 1000;

  window.dispatchEvent(new Event("auth:activity"));
}

export function getSessionExpiration() {
  return expirationTime;
}

export function getSessionTimeout() {
  return sessionTimeout;
}

export function clearSessionActivity() {
  expirationTime = 0;

  sessionTimeout = 0;
}
