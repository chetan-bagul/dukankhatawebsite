// Keep date keys in year-month-day order so range comparisons work across month boundaries.

export const dateKey = (date) =>
  `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const today = () => dateKey(new Date());
export const dateLabel = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function inReportRange(date, range) {
  return !range || (date >= range.start && date <= range.end);
}

export function isValidDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000"))
    return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function reportFilterRange(period, month, custom, currentDate = today()) {
  const valid = (range) => ({ valid: true, range });
  const invalid = (error) => ({ valid: false, error });
  if (period === "all") return valid(null);
  if (period === "month") {
    if (!isValidDateKey(`${month}-01`)) return invalid("Choose the report dates.");
    const last = new Date(`${month}-01T00:00:00`);
    last.setMonth(last.getMonth() + 1, 0);
    return valid({ start: `${month}-01`, end: dateKey(last) });
  }
  const { start, end } = custom;
  if (!start && !end) return valid(null);
  if (!isValidDateKey(start) || (end && !isValidDateKey(end)))
    return invalid("Choose the report dates.");
  const effectiveEnd = end || currentDate;
  if (start > effectiveEnd) return invalid("End date must be on or after the start date.");
  return valid({ start, end: effectiveEnd });
}
