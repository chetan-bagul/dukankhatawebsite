const workspacePaths = new Set([
  "/dashboard", "/day-entry", "/credit-customers", "/expenses", "/items", "/profile",
]);

export function workspaceDestination(search) {
  const next = new URLSearchParams(search).get("next");
  if (!next || !workspacePaths.has(next.split("?")[0])) return "/dashboard";
  return next;
}

export function signInPath(destination) {
  return `/sign-in?next=${encodeURIComponent(destination)}`;
}
