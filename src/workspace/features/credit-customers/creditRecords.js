// Calculate customer balances from credit and payment records.

import { toPaise } from "../../lib/money";
import { inReportRange, today, isValidDateKey } from "../../lib/reportDates";

function transactionTotals(transactions) {
  return transactions.reduce(
    (sum, { type, amount }) => {
      sum[type] += amount;
      return sum;
    },
    { credit: 0, payment: 0 },
  );
}

export function customerBalance(customer) {
  const { credit, payment } = transactionTotals(customer.transactions);
  return Number(customer.openingBalancePaise || 0) + credit - payment;
}

export function customerReport(customers, range) {
  const summary = { credit: 0, payment: 0, due: 0, customerCount: 0 };
  const reports = [];

  for (const customer of customers) {
    const transactions = range
      ? customer.transactions.filter(({ date }) => inReportRange(date, range))
      : customer.transactions;
    const amounts = transactionTotals(transactions);
    const due = customerBalance(customer);
    summary.credit += amounts.credit;
    summary.payment += amounts.payment;
    summary.due += due;
    if (range && !transactions.length) continue;
    summary.customerCount += 1;

    reports.push({ customer, transactions, amounts, due });
  }

  return { summary, reports };
}

export function filterCustomerReports(reports, search, status) {
  if (!search && status === "all") return reports;
  const query = search.toLowerCase();
  return reports.filter(
    ({ customer, due }) =>
      `${customer.name} ${customer.phone}`.toLowerCase().includes(query) &&
      (status === "all" || (status === "pending" ? due > 0 : due === 0)),
  );
}

export function creditCsvRows(reports, translate) {
  const headers = [
    "Customer",
    "Mobile",
    "Date",
    "Type",
    "Amount (INR)",
    "Method",
    "Notes",
    "Items",
    "Cash given (INR)",
  ];
  return [
    translate ? headers.map((label) => translate(label)) : headers,
    ...reports.flatMap(({ customer, transactions }) => [
      ...(customer.openingBalancePaise > 0
        ? [
            [
              customer.name,
              customer.phone,
              "",
              translate ? translate("Opening balance") : "Opening balance",
              customer.openingBalancePaise / 100,
              "",
              "",
              "",
              0,
            ],
          ]
        : []),
      ...transactions.map((transaction) => {
        const items = transaction.items
          ?.map(
            ({ name, quantity, unitPrice }) =>
              `${name} × ${quantity} @ ${(unitPrice / 100).toFixed(2)}`,
          )
          .join("; ");
        const type = translate
          ? translate(creditTransactionLabel(transaction.type))
          : transaction.type;
        const method = translate ? translate(transaction.method) : transaction.method;
        return [
          customer.name,
          customer.phone,
          transaction.date,
          type,
          transaction.amount / 100,
          method,
          transaction.notes,
          items,
          (transaction.cashAdvancePaise || 0) / 100,
        ];
      }),
    ]),
  ];
}

export function creditTransactionLabel(type) {
  if (type === "credit") return "Credit";
  if (type === "payment") return "Payment";
  return type;
}

export function customerForm(customer) {
  return {
    name: customer?.name ?? "",
    phone: customer?.phone ?? "",
    address: customer?.address ?? "",
    amount: "",
    cashAdvance: "",
    quantities: {},
    date: today(),
    method: "Cash",
    notes: "",
  };
}

export function creditItemLines(items, quantities) {
  return items.map(({ id, name, price }) => {
    const quantity = Number(quantities[id] || 0);
    const unitPrice = toPaise(price);
    return { id, name, quantity, unitPrice, amount: quantity * unitPrice };
  });
}

export function saveCustomerDetails(customers, customerId, form) {
  const name = form.name.trim();
  const phone = form.phone.trim();
  if (!name || !/^\d{10}$/.test(phone))
    throw new Error("Enter a name and valid 10-digit mobile number.");
  if (customers.some((customer) => customer.phone === phone && customer.id !== customerId)) {
    throw new Error("This mobile number is already registered.");
  }
  const details = { name, phone, address: form.address.trim() };
  if (customerId === undefined)
    return [...customers, { id: crypto.randomUUID(), ...details, transactions: [] }];
  if (!customers.some(({ id }) => id === customerId)) throw new Error("Customer not found.");
  return customers.map((customer) =>
    customer.id === customerId ? { ...customer, ...details } : customer,
  );
}

export function saveCreditTransaction(customers, id, type, form, lines) {
  const customer = customers.find((entry) => entry.id === id);
  if (!customer) throw new Error("Customer not found.");
  if (!isValidDateKey(form.date)) throw new Error("Enter a valid date.");
  if (!["credit", "payment"].includes(type)) throw new Error("Enter a valid value.");
  if (type === "payment" && !["Cash", "UPI", "Bank Transfer"].includes(form.method))
    throw new Error("Enter a valid value.");

  const isCredit = type === "credit";
  const saleItems = isCredit ? lines.filter(({ quantity }) => quantity !== 0) : [];
  if (isCredit && !saleItems.length) throw new Error("Enter a quantity for at least one item.");
  if (
    saleItems.some(
      ({ quantity, unitPrice, amount }) =>
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        !Number.isSafeInteger(unitPrice) ||
        unitPrice < 1 ||
        !Number.isSafeInteger(amount),
    )
  )
    throw new Error("Enter valid whole-number quantities and check the item prices.");

  const amount = isCredit
    ? saleItems.reduce((sum, item) => sum + item.amount, 0)
    : toPaise(form.amount);
  if (!Number.isSafeInteger(amount) || amount <= 0)
    throw new Error("Enter a valid positive amount.");
  if (!isCredit && amount > customerBalance(customer))
    throw new Error("Payment cannot exceed the outstanding balance.");

  const transaction = {
    id: crypto.randomUUID(),
    type,
    amount,
    date: form.date,
    method: isCredit ? "Credit" : form.method,
    notes: form.notes.trim(),
    ...(isCredit && { items: saleItems }),
  };
  return customers.map((entry) =>
    entry.id === id ? { ...entry, transactions: [...entry.transactions, transaction] } : entry,
  );
}

export function removeCreditCustomer(customers, id) {
  if (customers.find((customer) => customer.id === id)?.transactions.length) {
    throw new Error("Customers with transaction history cannot be deleted.");
  }
  return customers.filter((customer) => customer.id !== id);
}
