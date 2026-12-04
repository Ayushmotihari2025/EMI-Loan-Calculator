/*
 * ComparePage.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 3 (Team Leader), State, Event Logic and Integration
 *
 * WHAT IT DOES
 *   Lets the user enter two loans (Loan A and Loan B) and compares them.
 *   The same LoanForm component (Member 1) is used twice.
 *
 * STATE
 *   loanA - result of calculateLoan() for Loan A (or null)
 *   loanB - result of calculateLoan() for Loan B (or null)
 *
 * The comparison itself is NOT stored in state. It is worked out from
 * loanA and loanB every time the page renders, so it can never be out of date.
 *
 * DATA FLOW
 *   LoanForm (A) --> handleCalculateA --> loanA (state) --+
 *                                                         +--> compareLoans() --> ComparisonView
 *   LoanForm (B) --> handleCalculateB --> loanB (state) --+
 */

import { useState } from "react";
import LoanForm from "../components/forms/LoanForm.jsx";
import ComparisonView from "../components/ui/ComparisonView.jsx";
import { calculateLoan, compareLoans } from "../utils/emiCalculator.js";

function ComparePage() {
  const [loanA, setLoanA] = useState(null);
  const [loanB, setLoanB] = useState(null);

  function handleCalculateA(loanInputs) {
    setLoanA(calculateLoan(loanInputs));
  }

  function handleCalculateB(loanInputs) {
    setLoanB(calculateLoan(loanInputs));
  }

  // Only compare when both loans have been calculated.
  const comparison = loanA && loanB ? compareLoans(loanA, loanB) : null;

  return (
    <main className="page">
      <div className="page-header">
        <h1>Compare Loans</h1>
        <p>
          Enter two different loans and press Calculate on each. The comparison
          shows which one costs less.
        </p>
      </div>

      <div className="compare-forms">
        <LoanForm
          title="Loan A"
          idPrefix="loanA"
          buttonLabel="Calculate Loan A"
          onCalculate={handleCalculateA}
        />
        <LoanForm
          title="Loan B"
          idPrefix="loanB"
          buttonLabel="Calculate Loan B"
          onCalculate={handleCalculateB}
        />
      </div>

      <ComparisonView loanA={loanA} loanB={loanB} comparison={comparison} />
    </main>
  );
}

export default ComparePage;
