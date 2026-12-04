import { toPaise } from "../../lib/money";
import { today } from "../../lib/reportDates";

export const expenseCategories = ["Raw Materials", "Rent", "Utilities", "Salary", "Transport", "Maintenance", "Other"];
export const expenseMethods = ["Cash", "UPI", "Card", "Bank Transfer"];
export const emptyExpenseFilters = { search: "", category: "", method: "", date: "" };

export function expenseForm(record) {
  return record?.id ? { ...record, amount: String(record.amountPaise / 100) } : {
    name: "", date: today(), category: expenseCategories[0], method: expenseMethods[0], amount: "", notes: "",
  };
}

export function expenseTotal(records) {
  return records.reduce((total, { amountPaise }) => total + amountPaise, 0);
}

export function filterExpenses(records, { search, category, method, date }, translate = (label) => label) {
  const query = search.toLowerCase();
  return records.filter((record) =>
    `${record.name} ${record.notes} ${record.category} ${translate(record.category)}`.toLowerCase().includes(query) &&
    (!category || record.category === category) &&
    (!method || record.method === method) &&
    (!date || record.date === date)
  ).sort((a, b) => b.date.localeCompare(a.date));
}

export function saveExpense(records, id, form) {
  const name = form.name.trim();
  const amountPaise = toPaise(form.amount);
  if (!name || !form.date || !Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    throw new Error("Enter a valid expense name, date and positive amount.");
  }

  const record = {
    id: id ?? crypto.randomUUID(),
    name,
    date: form.date,
    category: form.category,
    method: form.method,
    amountPaise,
    notes: form.notes.trim(),
  };
  if (id === undefined) return [...records, record];
  if (!records.some((expense) => expense.id === id)) throw new Error("Expense not found.");
  return records.map((expense) => expense.id === id ? record : expense);
}

export function expenseCsvRows(records, translate = (label) => label) {
  return [
    ["Date", "Expense", "Category", "Payment Method", "Amount (INR)", "Notes"].map((label) => translate(label)),
    ...records.map(({ date, name, category, method, amountPaise, notes }) => [date, name, translate(category), translate(method), (amountPaise / 100).toFixed(2), notes]),
  ];
}
