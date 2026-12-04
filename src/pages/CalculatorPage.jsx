/*
 * CalculatorPage.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 3 (Team Leader), State, Event Logic and Integration
 *
 * WHAT IT DOES
 *   The main page. It joins the three modules together:
 *     Member 1's LoanForm        -> collects and validates the input
 *     Member 3's emiCalculator   -> does the maths
 *     Member 2's result components -> display the answer
 *
 * STATE
 *   result - the full loan result, or null before the first calculation.
 *
 * EVENT
 *   handleCalculate(inputs) runs when the form is valid and Calculate is
 *   clicked. It calls calculateLoan() and stores the answer in state.
 *   React then re-renders and the results appear.
 *
 * DATA FLOW
 *   LoanForm --{amount, rate, months}--> handleCalculate
 *            --calculateLoan()--> result (state)
 *            --props--> ResultCards, LoanSummary, RepaymentTable
 *            --props--> DownloadReportButton (PDF report, with the user's name)
 */

import { useState } from "react";
import LoanForm from "../components/forms/LoanForm.jsx";
import ResultCards from "../components/ui/ResultCards.jsx";
import LoanSummary from "../components/ui/LoanSummary.jsx";
import RepaymentTable from "../components/ui/RepaymentTable.jsx";
import DownloadReportButton from "../components/ui/DownloadReportButton.jsx";
import { calculateLoan } from "../utils/emiCalculator.js";
import { useAuth } from "../context/AuthContext.jsx";

function CalculatorPage() {
  const [result, setResult] = useState(null);
  const { user } = useAuth(); // the logged-in user's name goes on the PDF report

  function handleCalculate(loanInputs) {
    setResult(calculateLoan(loanInputs));
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>EMI Calculator</h1>
        <p>
          Enter your loan details to see the monthly EMI, the total interest and
          the full repayment schedule.
        </p>
      </div>

      <div className="calc-layout">
        <LoanForm
          title="Loan Details"
          idPrefix="calc"
          onCalculate={handleCalculate}
        />

        {result ? (
          <div className="results-column">
            <ResultCards result={result} />
            <DownloadReportButton
              result={result}
              borrowerName={user ? user.name : ""}
            />
            <LoanSummary result={result} />
            <RepaymentTable schedule={result.schedule} />
          </div>
        ) : (
          <div className="card">
            <h2 className="card-title">Results</h2>
            <p className="empty-message">
              Fill in the form and press Calculate. Your EMI, loan summary and
              month-wise schedule will appear here.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default CalculatorPage;
