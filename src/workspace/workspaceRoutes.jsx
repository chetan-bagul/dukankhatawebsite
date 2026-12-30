// Lazy-load signed-in screens. Older purchase and production URLs open the corresponding
// inventory tab.

import { createElement, lazy } from "react";
import { Navigate } from "react-router-dom";

export const workspaceRoutes = [
  { path: "/dashboard", element: createElement(lazy(() => import("./pages/Dashboard"))) },
  { path: "/day-entry", element: createElement(lazy(() => import("./pages/DayEntry"))) },
  {
    path: "/credit-customers",
    element: createElement(lazy(() => import("./pages/CreditCustomers"))),
  },
  { path: "/items", element: createElement(lazy(() => import("./pages/ItemsList"))) },
  { path: "/inventory", element: createElement(lazy(() => import("./pages/InventoryPage"))) },
  { path: "/recipes", element: createElement(lazy(() => import("./pages/Recipes"))) },
  { path: "/expenses", element: createElement(lazy(() => import("./pages/Expenses"))) },
  { path: "/profile", element: createElement(lazy(() => import("./pages/Profile"))) },
  { path: "/purchases", element: <Navigate to="/inventory?view=purchases" replace /> },
  { path: "/production", element: <Navigate to="/inventory?view=production" replace /> },
];
