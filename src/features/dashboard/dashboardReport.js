
// ==================== IMPORTS ====================

// Convert rupees into paise
import { toPaise } from "../../lib/money";
import { spreadsheetCsv } from "../../lib/csv";

// Check whether a date belongs to the selected report period
import { inReportRange } from "../../lib/reportDates";


// ==================== COLLECTION TABLE COLUMNS ====================

// Each array contains:
// [record property name, display column name]

export const collectionColumns = [
  ["cash", "Cash"],
  ["upi", "UPI"],
  ["credit", "Credit"],
  ["expenses", "Expenses"],
  ["collection", "Collection"],
  ["sales", "Actual Sales"],
];


// ==================== PREPARE COLLECTION RECORD ====================

function collectionRecord(record) {

  // Convert all monetary values into paise
  const cash = toPaise(record.cash);
  const upi = toPaise(record.upi);
  const credit = toPaise(record.credit);
  const expenses = toPaise(record.expenses);

  // Calculate total received collection
  const collection = cash + upi;

  // Use actualSales if available.
  // Otherwise, use totalSales.
  const savedSales = record.actualSales ?? record.totalSales;

  // Calculate actual sales
  let sales;

  if (savedSales == null) {

    sales = collection + credit + expenses;

  } else {

    sales = toPaise(savedSales);

  }

  // Calculate net collection
  const net = collection - expenses;

  // Return the original record with calculated values
  return {
    ...record,
    cash,
    upi,
    credit,
    expenses,
    collection,
    sales,
    net,
  };
}


// ==================== BUILD DASHBOARD REPORT ====================

export function buildDashboardReport(
  dayEntries,
  expenses,
  range
) {

  // ---------- STEP 1: Filter daily entries ----------

  const filteredEntries = dayEntries.filter(({ date }) => {

    return inReportRange(date, range);

  });


  // ---------- STEP 2: Prepare collection records ----------

  const records = filteredEntries.map(collectionRecord);


  // ---------- STEP 3: Create date-wise record Map ----------

  const recordsByDate = new Map(

    records.map((record) => {

      return [record.date, record];

    })

  );


  // ---------- STEP 4: Process expense records ----------

  for (const { date, amountPaise } of expenses) {

    // Skip expenses outside the selected date range
    if (!inReportRange(date, range)) {

      continue;

    }

    // Find the existing daily record using its date
    let record = recordsByDate.get(date);


    // ---------- STEP 5: Handle expense-only dates ----------

    // Create a new record if no day entry exists
    // for this expense date

    if (!record) {

      record = collectionRecord({
        id: `expenses-${date}`,
        date: date,
        expenseOnly: true,
      });

      // Add the new record to the Map
      recordsByDate.set(date, record);

      // Add the new record to the report array
      records.push(record);

    }


    // ---------- STEP 6: Update expense and net amounts ----------

    // Add the expense amount
    record.expenses += amountPaise;

    // Subtract the expense from net collection
    record.net -= amountPaise;

  }


  // ---------- STEP 7: Sort records by date ----------

  // Latest dates appear first

  records.sort((a, b) => {

    return b.date.localeCompare(a.date);

  });


  // ---------- STEP 8: Initialize financial totals ----------

  const totals = {
    cash: 0,
    upi: 0,
    credit: 0,
    expenses: 0,
    collection: 0,
    sales: 0,
    net: 0,
  };


  // ---------- STEP 9: Calculate all financial totals ----------

  // Loop through every daily record
  for (const record of records) {

    // Loop through every financial property
    for (const key of Object.keys(totals)) {

      // Add the current record value to the total
      totals[key] += record[key];

    }

  }


  // ---------- STEP 10: Return final dashboard report ----------

  return {
    records: records,
    totals: totals,
  };

}


// ==================== RANK CREDIT CUSTOMERS ====================

export function rankCreditCustomers(customers, range) {

  // ---------- STEP 1: Calculate individual customer credit ----------

  const customerCredits = customers.map(
    ({ id, name, transactions }) => {

      const credit = transactions.reduce(
        (sum, transaction) => {

          // Check transaction type and report date
          if (
            transaction.type === "credit" &&
            inReportRange(transaction.date, range)
          ) {

            return sum + transaction.amount;

          }

          // Ignore payments and out-of-range transactions
          return sum;

        },
        0
      );

      // Return customer information and calculated credit
      return {
        id: id,
        name: name,
        credit: credit,
      };

    }
  );


  // ---------- STEP 2: Remove zero-credit customers ----------

  const ranked = customerCredits.filter(({ credit }) => {

    return credit > 0;

  });


  // ---------- STEP 3: Sort customers ----------

  ranked.sort((a, b) => {

    // Sort alphabetically if credit amounts are equal
    if (a.credit === b.credit) {

      return a.name.localeCompare(b.name);

    }

    // Otherwise, sort from highest to lowest credit
    return b.credit - a.credit;

  });


  // ---------- STEP 4: Calculate combined credit ----------

  const total = ranked.reduce(
    (sum, customer) => {

      return sum + customer.credit;

    },
    0
  );


  // ---------- STEP 5: Return customer report ----------

  return {
    ranked: ranked,
    total: total,
  };

}


// ==================== GENERATE DASHBOARD CSV ====================

export function dashboardCsv(records, translate) {

  // ---------- STEP 1: Prepare CSV columns ----------

  const columns = [
    ...collectionColumns,
    ["net", "Net Collection"],
  ];


  // ---------- STEP 2: Prepare CSV column headings ----------

  const headers = [
    "Date",

    ...columns.map(([, title]) => {

      return title;

    }),
  ];


  // ---------- STEP 3: Prepare CSV data rows ----------

  const dataRows = records.map((record) => {

    // Convert monetary values from paise to rupees
    const amounts = columns.map(([key]) => {

      const amount = record[key] / 100;

      return amount.toFixed(2);

    });

    // Return date followed by financial values
    return [
      record.date,
      ...amounts,
    ];

  });


  // ---------- STEP 4: Combine headings and data rows ----------

  const header = translate ? spreadsheetCsv([headers.map((heading) => translate(heading))]) : headers.join(",");

  // ---------- STEP 5: Convert rows into CSV format ----------

  const csvRows = dataRows.map((row) => {

    return row.join(",");

  });


  // ---------- STEP 6: Return complete CSV content ----------

  return [header, ...csvRows].join("\n");

}
