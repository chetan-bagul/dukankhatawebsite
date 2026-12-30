// Resolve report shortcuts against the business date in India.

export function indiaDate(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(now);
}
export function period(mode, month, start, end, today = indiaDate()) {
  const shift = (n) => new Date(Date.parse(today) + n * 86400000).toISOString().slice(0, 10);
  switch (mode) {
    case "Today":
      return [today, today];
    case "Yesterday":
      return [shift(-1), shift(-1)];
    case "Last 7 days":
      return [shift(-6), today];
    case "This month":
      return [today.slice(0, 7) + "-01", today];
    case "This year":
      return [today.slice(0, 4) + "-01-01", today];
    case "Monthly": {
      if (!month) return null;
      const [y, m] = month.split("-").map(Number);
      return [month + "-01", new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10)];
    }
    case "Custom Range":
      return start && start <= (end || today) ? [start, end || today] : null;
    default:
      return ["", today];
  }
}
