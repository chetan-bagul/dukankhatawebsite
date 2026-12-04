import { toPaise } from "../../lib/money";

export function saveCatalogItem(items, id, name, price) {
  const label = name.trim();
  const amount = toPaise(price);
  if (!label || !Number.isSafeInteger(amount) || amount <= 0) throw new Error("Enter a name and a valid positive price.");
  if (items.some((item) => item.id !== id && item.name.toLowerCase() === label.toLowerCase())) {
    throw new Error("Item already exists.");
  }
  const next = { id: id ?? crypto.randomUUID(), name: label, price: amount / 100 };
  if (id === undefined) return [...items, next];
  if (!items.some((item) => item.id === id)) throw new Error("Item not found.");
  return items.map((item) => item.id === id ? next : item);
}
