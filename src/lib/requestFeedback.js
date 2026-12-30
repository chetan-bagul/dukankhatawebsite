// Track transport requests without changing any API payload, response or retry policy.
export function createRequestTracker() {
  let snapshot = { pending: 0, issue: null };
  let nextId = 0;
  let issueId = 0;
  let recoveryAfterId = 0;
  const listeners = new Set();

  function publish(next) {
    snapshot = next;
    listeners.forEach((listener) => listener());
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    clearIssue() {
      if (snapshot.issue) publish({ ...snapshot, issue: null });
    },
    start() {
      const id = ++nextId;
      publish({ ...snapshot, pending: snapshot.pending + 1 });
      let finished = false;

      // Each request settles exactly once, including canceled requests.
      return ({ issue, success = false } = {}) => {
        if (finished) return;
        finished = true;
        let nextIssue = snapshot.issue;
        if (issue && id >= issueId) {
          issueId = id;
          recoveryAfterId = nextId;
          nextIssue = issue;
        } else if (success && id > recoveryAfterId) {
          nextIssue = null;
        }
        publish({ pending: snapshot.pending - 1, issue: nextIssue });
      };
    },
  };
}

export function requestIssue(error) {
  if (error?.code === "ERR_CANCELED" || error?.name === "CanceledError") return null;
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") return "timeout";
  if (error?.code === "ERR_NETWORK") return "network";
  if (error?.response?.status >= 500) return "server";
  // Validation, permissions and authentication keep their existing form-specific handling.
  return null;
}

export const requestFeedback = createRequestTracker();
