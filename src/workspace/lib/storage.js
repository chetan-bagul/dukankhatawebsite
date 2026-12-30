// Read and update older browser records by key. These values live on this device.

export const RECORD_KEYS = {
  dayEntries: "dailyCollections",
  customers: "creditCustomers",
  items: "items",
  expenses: "expenses",
};

export function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function updateStoredList(key, update) {
  const current = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(current)) throw new Error("Stored records have an invalid format.");
  const next = update(current);
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}
