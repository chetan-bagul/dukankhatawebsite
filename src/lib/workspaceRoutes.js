// Build sign-in links that can return the user to a workspace destination.

const workspacePaths = new Set([
  "/dashboard",
  "/day-entry",
  "/credit-customers",
  "/expenses",
  "/purchases",
  "/production",
  "/items",
  "/inventory",
  "/profile",
  "/recipes",
]);

export function workspaceDestination(search) {
  const next = new URLSearchParams(search).get("next");
  if (!next || !workspacePaths.has(next.split("?")[0])) return "/dashboard";
  return next;
}

export function signInPath(destination) {
  return `/sign-in?next=${encodeURIComponent(destination)}`;
}
