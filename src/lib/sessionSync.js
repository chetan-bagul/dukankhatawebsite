// Cross-tab notifications contain only a random revision, never an account or session token.
// Receiving tabs must recheck the actual cookie with the backend.
export const SESSION_SIGNAL = "dukankhata.auth.revision";
export function announceSessionChange() {
  try {
    localStorage.setItem(SESSION_SIGNAL, crypto.randomUUID());
  } catch {
    // The visibility/focus recheck still works when browser storage is blocked.
  }
}
