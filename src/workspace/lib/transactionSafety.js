// Keep pending financial requests in this tab, scoped to the authenticated owner and shop.
// The server is the authority: only endpoints with requestId replay support may use this journal.
export const pendingOperationKey = (owner, business, scope) =>
  `dukankhata.owner.${owner}.business.${business}.pending.${scope}.v1`;

export const definitiveRejection = (status) => [400, 404, 409, 422].includes(status);

export function readPending(storage, key) {
  const raw = storage.getItem(key);
  if (raw === null) return null;
  const value = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Pending transaction is unreadable. Contact support before saving.");
  return value;
}

export function reservePending(storage, key, value) {
  // Refuse to overwrite a different unresolved transaction. Same payload may be replayed.
  const existing = readPending(storage, key);
  if (existing && JSON.stringify(existing) !== JSON.stringify(value))
    throw new Error("Resolve the previous pending save first.");
  storage.setItem(key, JSON.stringify(value));
  return existing !== null;
}

export function clearPending(storage, key) {
  storage.removeItem(key);
}

// A first explicit validation/conflict rejection can be corrected. Once a request has
// an uncertain outcome, do not discard its identity on later auth/conflict/network errors.
export function shouldClearRejected(status, replaying) {
  return !replaying && definitiveRejection(status);
}

export function requireSavedRecord(value) {
  if (!value || !Number.isSafeInteger(value.id) || value.id < 1)
    throw new Error("Unable to confirm. Refresh before trying again.");
  return value;
}
