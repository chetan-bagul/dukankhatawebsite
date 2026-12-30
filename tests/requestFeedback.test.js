import test from "node:test";
import assert from "node:assert/strict";
import { createRequestTracker, requestIssue } from "../src/lib/requestFeedback.js";

test("Concurrent requests keep the indicator busy until all settle", () => {
  const tracker = createRequestTracker();
  const first = tracker.start();
  const second = tracker.start();
  assert.equal(tracker.getSnapshot().pending, 2);
  first({ success: true });
  first({ success: true });
  assert.equal(tracker.getSnapshot().pending, 1);
  second();
  assert.deepEqual(tracker.getSnapshot(), { pending: 0, issue: null });
});

test("Parallel success does not clear a failure, later success recovers", () => {
  const tracker = createRequestTracker();
  const first = tracker.start();
  const second = tracker.start();
  first({ issue: "server" });
  second({ success: true });
  assert.equal(tracker.getSnapshot().issue, "server");
  const next = tracker.start();
  next({ success: true });
  assert.equal(tracker.getSnapshot().issue, null);
});

test("Cancellation and business errors stay out of global connection feedback", () => {
  assert.equal(requestIssue({ code: "ERR_CANCELED" }), null);
  assert.equal(requestIssue({ response: { status: 401 } }), null);
  assert.equal(requestIssue({ response: { status: 409 } }), null);
  assert.equal(requestIssue({ code: "ERR_NETWORK" }), "network");
  assert.equal(requestIssue({ code: "ETIMEDOUT" }), "timeout");
  assert.equal(requestIssue({ code: "ECONNABORTED" }), "timeout");
  assert.equal(requestIssue({ response: { status: 503 } }), "server");
});

test("Dismissing a notification does not cancel in-flight requests", () => {
  const tracker = createRequestTracker();
  const finish = tracker.start();
  const fail = tracker.start();
  fail({ issue: "network" });
  tracker.clearIssue();
  assert.deepEqual(tracker.getSnapshot(), { pending: 1, issue: null });
  finish({ success: true });
  assert.deepEqual(tracker.getSnapshot(), { pending: 0, issue: null });
});
