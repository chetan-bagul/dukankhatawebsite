// Convert between rupees and paise for display. A rupee contains 100 paise.

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const toPaise = (rupees) => Math.round(Number(rupees ?? 0) * 100);
export const formatRupees = (rupees) => currency.format(rupees);
export const formatPaise = (paise) => formatRupees(paise / 100);
