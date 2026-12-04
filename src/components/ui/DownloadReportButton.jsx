/*
 * DownloadReportButton.jsx
 * ----------------------------------------------------------------
 * ADDED FEATURE: PDF Loan Report
 *
 * WHAT IT DOES
 *   A clearly visible "Download PDF Report" button for the results section.
 *   When clicked it creates the PDF from the current loan result and the browser
 *   downloads it.
 *
 * INPUTS (props)
 *   result       - the loan result created by calculateLoan() (Member 3)
 *   borrowerName - name of the logged-in user, printed on the report
 *
 * STATE
 *   status - "idle" | "loading" | "error"
 *            loading: button is disabled and shows "Preparing PDF..."
 *            error:   a message appears if the PDF could not be created
 *
 * PERFORMANCE
 *   The PDF library is fairly large, so it is loaded with import() only when
 *   the button is first clicked. The calculator itself loads without it.
 *
 * CONNECTS TO
 *   Used by CalculatorPage.jsx. Calls utils/pdfReport.js.
 */

import { useState } from "react";

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />
    </svg>
  );
}

function DownloadReportButton({ result, borrowerName }) {
  const [status, setStatus] = useState("idle");

  async function handleDownload() {
    setStatus("loading");
    try {
      const { downloadLoanReport } = await import("../../utils/pdfReport.js");
      downloadLoanReport(result, borrowerName);
      setStatus("idle");
    } catch (error) {
      console.error("PDF report failed:", error);
      setStatus("error");
    }
  }

  return (
    <div className="results-toolbar">
      <div className="results-toolbar-text">
        <strong>Loan report</strong>
        <span>
          Includes the summary and all {result.months} monthly instalments.
        </span>
      </div>

      <button
        type="button"
        className="btn-primary btn-inline"
        onClick={handleDownload}
        disabled={status === "loading"}
      >
        <DownloadIcon />
        {status === "loading" ? "Preparing PDF..." : "Download PDF Report"}
      </button>

      {status === "error" && (
        <p className="report-error" role="alert">
          Sorry, the PDF could not be created. Please try again.
        </p>
      )}
    </div>
  );
}

export default DownloadReportButton;
