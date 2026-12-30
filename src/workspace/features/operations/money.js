// Parse decimal text into integer paise. Reject extra decimal places instead of rounding
// silently.

export function toPaise(value) {
  const match = String(value)
    .trim()
    .match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) throw new Error("Enter an amount with up to two decimal places.");
  const amount = Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"));
  if (!Number.isSafeInteger(amount) || amount > 99999999999999 || amount < 0)
    throw new Error("Amount out of range");
  return amount;
}
