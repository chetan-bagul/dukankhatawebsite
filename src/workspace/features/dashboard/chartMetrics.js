// Share labels and series colours between the chart and its legend.

export const paymentMetrics = [
  { key: "cash", name: "Cash", color: "var(--color-brand-600)" },
  { key: "upi", name: "UPI", color: "#0e7480" },
  { key: "credit", name: "Credit Sales", color: "#73569e" },
  { key: "expenses", name: "Expenses", color: "#b45309" },
];

export const analyticsMetrics = [
  ...paymentMetrics,
  { key: "recovery", name: "Credit Received", color: "#047857" },
  { key: "collection", name: "Total Collection", color: "var(--color-brand-500)", dash: "6 3" },
  { key: "sales", name: "Actual Sales", color: "var(--color-brand-950)" },
  { key: "net", name: "Net Collection", color: "var(--color-slate-600)", dash: "3 3" },
];
