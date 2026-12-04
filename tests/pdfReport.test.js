// Logic tests for the PDF report (src/utils/pdfReport.js)
// Run with:  npm run test:logic
//
// jsPDF keeps the text of every page as plain strings, so these tests can check
// that the real calculated numbers are inside the PDF without a PDF reader.

import assert from "node:assert/strict";
import { buildLoanReport } from "../src/utils/pdfReport.js";
import { calculateLoan } from "../src/utils/emiCalculator.js";
import { formatNumber } from "../src/utils/formatters.js";

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("PASS  " + name);
  } catch (error) {
    console.log("FAIL  " + name);
    console.log("      " + error.message);
    process.exitCode = 1;
  }
}

// All text drawn on all pages, as one string.
function pdfText(doc) {
  return doc.internal.pages
    .filter((page) => Array.isArray(page))
    .map((page) => page.join("\n"))
    .join("\n");
}

const FIXED_DATE = new Date(2026, 11, 4); // 4 December 2026

test("PDF is a real PDF file", () => {
  const loan = calculateLoan({ amount: 500000, rate: 12, months: 12 });
  const doc = buildLoanReport(loan, "Asha Rao", FIXED_DATE);
  const bytes = new Uint8Array(doc.output("arraybuffer"));
  assert.equal(String.fromCharCode(...bytes.slice(0, 5)), "%PDF-");
  assert.ok(bytes.length > 2000);
});

test("PDF contains title, date, borrower and all summary values", () => {
  const loan = calculateLoan({ amount: 500000, rate: 12, months: 12 });
  const text = pdfText(buildLoanReport(loan, "Asha Rao", FIXED_DATE));
  for (const expected of [
    "EMI and Loan Calculator",
    "Report generated on: 4 December 2026",
    "Prepared for: Asha Rao",
    "Rs. 5,00,000.00", // principal
    "12%", // rate
    "1 year \\(12 months\\)", // tenure (PDF strings escape brackets with a backslash)
    "Rs. 44,424.39", // EMI
    "Rs. 33,092.76", // total interest
    "Rs. 5,33,092.76", // total repayment
  ]) {
    assert.ok(text.includes(expected), "missing in PDF: " + expected);
  }
});

test("borrower line is left out when there is no name", () => {
  const loan = calculateLoan({ amount: 100000, rate: 10, months: 6 });
  assert.ok(!pdfText(buildLoanReport(loan, "", FIXED_DATE)).includes("Prepared for"));
});

test("every schedule row (12 months) is in the PDF with its real values", () => {
  const loan = calculateLoan({ amount: 500000, rate: 12, months: 12 });
  const text = pdfText(buildLoanReport(loan, "Asha", FIXED_DATE));
  for (const row of loan.schedule) {
    for (const value of [row.openingBalance, row.emi, row.principalPaid, row.interest, row.closingBalance]) {
      assert.ok(text.includes("(" + formatNumber(value) + ")"), "month " + row.month + " missing " + formatNumber(value));
    }
  }
  assert.ok(text.includes("(0.00)"), "final closing balance 0.00 missing");
});

test("long schedule (30 years = 360 rows) runs over several pages with page numbers", () => {
  const loan = calculateLoan({ amount: 5000000, rate: 8.5, months: 360 });
  const doc = buildLoanReport(loan, "Asha", FIXED_DATE);
  const pages = doc.getNumberOfPages();
  assert.ok(pages >= 6 && pages <= 12, "unexpected page count " + pages);
  const text = pdfText(doc);
  for (let page = 1; page <= pages; page++) {
    assert.ok(text.includes("(Page " + page + " of " + pages + ")"), "page number " + page);
  }
  for (const row of loan.schedule) {
    assert.ok(text.includes("(" + formatNumber(row.closingBalance) + ")"), "month " + row.month + " closing balance missing");
  }
});

test("table header is repeated on every page", () => {
  const loan = calculateLoan({ amount: 5000000, rate: 8.5, months: 360 });
  const doc = buildLoanReport(loan, "Asha", FIXED_DATE);
  const pages = doc.internal.pages.filter((page) => Array.isArray(page));
  const withHeader = pages.filter((page) => page.join("\n").includes("(Opening balance \\(Rs.\\))"));
  assert.equal(withHeader.length, doc.getNumberOfPages());
});

test("zero-interest and 1-month loans produce a valid PDF", () => {
  for (const input of [{ amount: 120000, rate: 0, months: 12 }, { amount: 5000, rate: 0, months: 1 }, { amount: 1000000000, rate: 36, months: 600 }]) {
    const loan = calculateLoan(input);
    const doc = buildLoanReport(loan, "Test", FIXED_DATE);
    const text = pdfText(doc);
    assert.ok(!/NaN|Infinity|undefined/.test(text), "bad value in PDF for " + JSON.stringify(input));
    assert.ok(text.includes("(" + formatNumber(loan.schedule[loan.months - 1].closingBalance) + ")"));
  }
});

test("names with characters the PDF font cannot draw do not break the PDF", () => {
  const loan = calculateLoan({ amount: 100000, rate: 10, months: 6 });
  const text = pdfText(buildLoanReport(loan, "Zoë आशा", FIXED_DATE));
  assert.ok(text.includes("Prepared for: Zo"));
});

console.log("\n" + passed + " PDF checks passed" + (process.exitCode ? ", SOME FAILED" : ", none failed"));
