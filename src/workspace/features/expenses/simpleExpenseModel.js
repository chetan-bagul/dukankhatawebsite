// Convert expense form fields into the values expected by the operations API.

import { toPaise } from "../operations/money.js";
export function expenseAmounts(form) {
  let total = null,
    paid = null;
  try {
    if (form.amount !== "") total = toPaise(form.amount);
  } catch {
    /* invalid amount */
  }
  try {
    paid =
      form.paymentStatus === "PAID"
        ? total
        : form.paymentStatus === "UNPAID"
          ? 0
          : form.payment
            ? toPaise(form.payment)
            : 0;
  } catch {
    /* invalid payment */
  }
  return { total, paid, due: total != null && paid != null && paid <= total ? total - paid : null };
}
export function validateExpense(form, editing = false) {
  const { total, paid } = expenseAmounts(form);
  if (!form.name.trim() || !form.categoryId || !form.date || !(total > 0))
    throw new Error("Check your entries.");
  if (form.dueDate && form.dueDate < form.date) throw new Error("Due date cannot precede expense");
  if (
    !editing &&
    (!["PAID", "PARTIAL", "UNPAID"].includes(form.paymentStatus) ||
      paid == null ||
      paid > total ||
      (form.paymentStatus === "PARTIAL" && !(paid > 0 && paid < total)))
  )
    throw new Error("Partial payment must be greater than zero and less than the total.");
  return { total, paid };
}
