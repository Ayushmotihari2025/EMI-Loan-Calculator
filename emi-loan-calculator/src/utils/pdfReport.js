/*
 * pdfReport.js
 * ----------------------------------------------------------------
 * ADDED FEATURE: PDF Loan Report
 *
 * Builds the downloadable PDF from a loan result created by calculateLoan().
 * Every number in the PDF comes from that result object (the same object the
 * result cards and the on-screen table use), nothing is typed in by hand.
 *
 * Libraries: jsPDF (creates the PDF) and jspdf-autotable (draws the table and
 * continues it across pages, repeating the header row on every page).
 * Neither needs a server, an API key or native binaries.
 *
 * Functions
 *   buildLoanReport(result, borrowerName, generatedOn) -> a jsPDF document
 *   downloadLoanReport(result, borrowerName)           -> saves it as a .pdf file
 *
 * NOTE ON THE RUPEE SIGN: the standard PDF fonts (Helvetica) do not contain the
 * Rs symbol, so the PDF writes "Rs." instead. Amounts still use Indian digit
 * grouping, e.g. Rs. 5,00,000.00.
 */

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { roundMoney } from "./emiCalculator.js";
import { formatMonths, formatNumber, formatRate } from "./formatters.js";

// Colours (same green as the website) as [red, green, blue]
const BRAND = [31, 92, 77];
const INK = [38, 48, 43];
const MUTED = [104, 111, 100];
const SOFT = [214, 230, 223];
const ZEBRA = [248, 245, 236];

const MARGIN = 14; // millimetres

const rupees = (value) => "Rs. " + formatNumber(value);

// The built-in PDF fonts only handle basic Latin letters. Anything else
// (for example Devanagari) would print as garbage, so show "?" instead.
function toPdfText(text) {
  return String(text).replace(/[^\x20-\x7E -ÿ]/g, "?");
}

// 4 December 2026
function formatReportDate(date) {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// 2026-12-04 (used in the file name)
function formatFileDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}

export function buildLoanReport(result, borrowerName = "", generatedOn = new Date()) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // ----- Title band -----
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, pageWidth, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("EMI and Loan Calculator", MARGIN, 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Loan Repayment Report", MARGIN, 21);

  // ----- Date and borrower -----
  doc.setTextColor(...INK);
  doc.setFontSize(10);
  doc.text("Report generated on: " + formatReportDate(generatedOn), MARGIN, 37);
  if (borrowerName && String(borrowerName).trim() !== "") {
    doc.text("Prepared for: " + toPdfText(String(borrowerName).trim()), MARGIN, 43);
  }

  // ----- Loan details table -----
  autoTable(doc, {
    startY: 49,
    margin: { left: MARGIN, right: MARGIN },
    theme: "grid",
    head: [["Loan details", "Value"]],
    body: [
      ["Loan principal amount", rupees(result.amount)],
      ["Annual interest rate", formatRate(result.rate)],
      ["Loan tenure", formatMonths(result.months)],
      ["Monthly EMI", rupees(result.emi)],
      ["Total interest payable", rupees(result.totalInterest)],
      ["Total repayment amount", rupees(result.totalPayment)],
    ],
    styles: { font: "helvetica", fontSize: 10, cellPadding: 2.4, textColor: INK, lineColor: [221, 213, 195], lineWidth: 0.2 },
    headStyles: { fillColor: BRAND, textColor: [255, 255, 255], fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 80, textColor: MUTED },
      1: { halign: "right", fontStyle: "bold" },
    },
  });

  // ----- Note about rounding -----
  let y = doc.lastAutoTable.finalY + 6;
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  const note = doc.splitTextToSize(
    "Calculated with the reducing-balance method. Amounts are rounded to the nearest paisa each month, " +
      "so the final instalment is adjusted slightly to bring the closing balance to exactly zero.",
    pageWidth - MARGIN * 2
  );
  doc.text(note, MARGIN, y);
  y += note.length * 4 + 6;

  // ----- Heading of the schedule -----
  if (y > pageHeight - 50) {
    doc.addPage();
    y = 20;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...INK);
  doc.text("Month-wise Amortization Schedule", MARGIN, y);

  // ----- The schedule: one row per month, continues over as many pages as needed -----
  const totalPrincipalPaid = roundMoney(
    result.schedule.reduce((sum, row) => sum + row.principalPaid, 0)
  );

  autoTable(doc, {
    startY: y + 3,
    margin: { left: MARGIN, right: MARGIN, bottom: 16 },
    theme: "grid",
    head: [[
      "Month",
      "Opening balance (Rs.)",
      "EMI (Rs.)",
      "Principal paid (Rs.)",
      "Interest paid (Rs.)",
      "Closing balance (Rs.)",
    ]],
    body: result.schedule.map((row) => [
      row.month,
      formatNumber(row.openingBalance),
      formatNumber(row.emi),
      formatNumber(row.principalPaid),
      formatNumber(row.interest),
      formatNumber(row.closingBalance),
    ]),
    foot: [[
      "Total",
      "",
      formatNumber(result.totalPayment),
      formatNumber(totalPrincipalPaid),
      formatNumber(result.totalInterest),
      "",
    ]],
    showHead: "everyPage", // header row is repeated at the top of every page
    showFoot: "lastPage",
    styles: { font: "helvetica", fontSize: 8.5, cellPadding: 1.8, textColor: INK, lineColor: [221, 213, 195], lineWidth: 0.2, halign: "right" },
    headStyles: { fillColor: BRAND, textColor: [255, 255, 255], fontStyle: "bold" },
    footStyles: { fillColor: SOFT, textColor: BRAND, fontStyle: "bold" },
    alternateRowStyles: { fillColor: ZEBRA },
    columnStyles: { 0: { halign: "center", cellWidth: 16 } },
  });

  // ----- Footer with page numbers on every page -----
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setDrawColor(221, 213, 195);
    doc.setLineWidth(0.2);
    doc.line(MARGIN, pageHeight - 11, pageWidth - MARGIN, pageHeight - 11);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text("EMI and Loan Calculator - Loan Repayment Report", MARGIN, pageHeight - 6);
    doc.text("Page " + page + " of " + pageCount, pageWidth - MARGIN, pageHeight - 6, { align: "right" });
  }

  return doc;
}

export function downloadLoanReport(result, borrowerName = "") {
  const now = new Date();
  const doc = buildLoanReport(result, borrowerName, now);
  doc.save("EMI-Loan-Report-" + formatFileDate(now) + ".pdf");
}
