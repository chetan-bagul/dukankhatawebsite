// Keep example values separate from the signed-in dashboard's API data.

// Deterministic fictional figures in rupees through today's date.
// These sample amounts are independent of all real shop data and backend logic.
export function makeDemoEntries(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type) => Number(parts.find((part) => part.type === type).value);
  const year = get("year"),
    month = get("month"),
    day = get("day");
  const end = new Date(Date.UTC(year, month - 1, day));
  // Keep the last three calendar days available even at the beginning of a month.
  const length = Math.max(day, 3);
  return Array.from({ length }, (_, index) => {
    const date = new Date(end.getTime() - (length - 1 - index) * 86400000);
    const n = date.getUTCDate();
    const cash = 2200 + ((n * 397) % 2600);
    const upi = 1800 + ((n * 283) % 2200);
    const credit = 200 + ((n * 137) % 1100);
    const expenses = 350 + ((n * 193) % 1700);
    const collection = cash + upi;
    return {
      date: date.toISOString().slice(0, 10),
      cash,
      upi,
      credit,
      expenses,
      collection,
      sales: collection + credit,
      net: collection - expenses,
      inMonth: date.getUTCMonth() === month - 1,
    };
  });
}
export function summarize(records) {
  const keys = ["cash", "upi", "credit", "expenses", "collection", "sales", "net"];
  return records.reduce(
    (sum, row) => {
      for (const key of keys) sum[key] += row[key];
      return sum;
    },
    Object.fromEntries(keys.map((key) => [key, 0])),
  );
}
