// Translate server customer records and money fields into values used by ledger components.

import { toPaise } from "../operations/money.js";
const methods = { CASH: "Cash", UPI: "UPI", BANK_TRANSFER: "Bank Transfer", CREDIT: "Credit" };
export function normalizeCustomer(c) {
  return {
    ...c,
    openingBalancePaise: Number(c.openingBalancePaise || 0),
    transactions: (c.transactions || []).map((t) => ({
      ...t,
      type: t.transactionType === "CREDIT" ? "credit" : "payment",
      amount: Number(t.amountPaise),
      date: t.transactionDate,
      method: methods[t.paymentMethod] || t.paymentMethod,
      cashAdvancePaise: Number(t.cashAdvancePaise || 0),
      items: (t.items || []).map((i) => ({
        id: i.productId,
        name: i.productName,
        quantity: Number(i.quantity),
        unitPrice: Number(i.unitPricePaise),
        amount: Number(i.lineTotalPaise),
      })),
    })),
  };
}
export const cashAmount = (v) => (String(v ?? "").trim() ? toPaise(v) : 0);
export function creditPayload(mode, form, lines, requestId) {
  if (mode === "add" || mode === "edit") {
    const details = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      notes: (form.customerNotes || "").trim(),
    };
    if (!details.name || !/^\d{10}$/.test(details.phone))
      throw new Error("Enter a name and valid 10-digit mobile number.");
    return mode === "add"
      ? { ...details, requestId, openingBalancePaise: cashAmount(form.opening) }
      : details;
  }
  const common = { requestId, date: form.date, notes: form.notes.trim() };
  if (mode === "payment") {
    const amountPaise = cashAmount(form.amount);
    if (amountPaise <= 0) throw new Error("Enter a valid positive amount.");
    return {
      ...common,
      amountPaise,
      paymentMethod: Object.keys(methods).find((k) => methods[k] === form.method),
    };
  }
  const items = lines
    .filter((l) => l.quantity !== 0)
    .map((l) => {
      if (
        !Number.isSafeInteger(l.quantity) ||
        l.quantity < 1 ||
        l.quantity > 1000000 ||
        !Number.isSafeInteger(l.unitPrice) ||
        l.unitPrice < 1
      )
        throw new Error("Enter valid whole-number quantities and check the item prices.");
      return { productId: l.id, quantity: l.quantity, expectedUnitPricePaise: l.unitPrice };
    });
  const cashAdvancePaise = cashAmount(form.cashAdvance);
  if (!items.length && !cashAdvancePaise)
    throw new Error("Enter item quantities or cash given on credit.");
  return { ...common, items, cashAdvancePaise };
}
export function customerRoute(mode, id) {
  if (mode === "add") return ["customers", "post"];
  if (mode === "edit") return [`customers/${id}`, "put"];
  if (mode === "credit") return [`customers/${id}/credits`, "post"];
  if (mode === "payment") return [`customers/${id}/payments`, "post"];
  return [`customers/${id}/${mode}`, "patch"];
}
