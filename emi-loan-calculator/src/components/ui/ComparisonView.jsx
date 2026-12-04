/*
 * ComparisonView.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 2 (Components, Props, Lists, Layout and Styling)
 *
 * WHAT IT DOES
 *   Shows Loan A and Loan B side by side in a table, marks the better
 *   value in each row, and tells the user which loan is cheaper overall.
 *   Before both loans are calculated it shows a short waiting message.
 *
 * INPUTS (props)
 *   loanA      - result of calculateLoan() for Loan A, or null if not calculated yet
 *   loanB      - result of calculateLoan() for Loan B, or null if not calculated yet
 *   comparison - result of compareLoans(loanA, loanB), or null
 *                { cheaperLoan, emiDifference, interestDifference,
 *                  totalPaymentDifference, lowerEmiLoan, lowerInterestLoan }
 *
 * OUTPUT
 *   A verdict box, a comparison table and three difference cards.
 *
 * CONNECTS TO
 *   Uses ResultCard.jsx and formatters.js.
 *   Used by ComparePage.jsx (Member 3), which does the calculations.
 */

import ResultCard from "./ResultCard.jsx";
import {
  formatCurrency,
  formatMonths,
  formatRate,
} from "../../utils/formatters.js";

function ComparisonView({ loanA, loanB, comparison }) {
  // Waiting state: one or both loans have not been calculated yet.
  if (!loanA || !loanB || !comparison) {
    const missing = [];
    if (!loanA) missing.push("Loan A");
    if (!loanB) missing.push("Loan B");

    return (
      <section className="card">
        <h2 className="card-title">Comparison</h2>
        <p className="empty-message">
          Calculate {missing.join(" and ")} to see the comparison.
        </p>
      </section>
    );
  }

  // Each row of the table. "better" tells which column to highlight.
  const rows = [
    { label: "Loan amount", a: formatCurrency(loanA.amount), b: formatCurrency(loanB.amount), better: null },
    { label: "Annual interest rate", a: formatRate(loanA.rate), b: formatRate(loanB.rate), better: null },
    { label: "Duration", a: formatMonths(loanA.months), b: formatMonths(loanB.months), better: null },
    { label: "Monthly EMI", a: formatCurrency(loanA.emi), b: formatCurrency(loanB.emi), better: comparison.lowerEmiLoan },
    { label: "Total interest", a: formatCurrency(loanA.totalInterest), b: formatCurrency(loanB.totalInterest), better: comparison.lowerInterestLoan },
    { label: "Total payment", a: formatCurrency(loanA.totalPayment), b: formatCurrency(loanB.totalPayment), better: comparison.cheaperLoan },
  ];

  const differences = [
    { label: "EMI difference", value: formatCurrency(comparison.emiDifference) },
    { label: "Interest difference", value: formatCurrency(comparison.interestDifference) },
    { label: "Total payment difference", value: formatCurrency(comparison.totalPaymentDifference) },
  ];

  // Sentence shown at the top.
  let verdict;
  if (comparison.cheaperLoan === "same") {
    verdict = "Both loans cost the same in total.";
  } else {
    verdict =
      "Loan " + comparison.cheaperLoan + " is cheaper by " +
      formatCurrency(comparison.totalPaymentDifference) + " in total payment.";
  }

  return (
    <section className="card comparison">
      <h2 className="card-title">Comparison</h2>

      <p className="verdict">{verdict}</p>

      <div className="table-wrapper">
        <table className="comparison-table">
          <thead>
            <tr>
              <th scope="col"></th>
              <th scope="col">Loan A</th>
              <th scope="col">Loan B</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                <td className={row.better === "A" ? "better-value" : ""}>{row.a}</td>
                <td className={row.better === "B" ? "better-value" : ""}>{row.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="card-note">Green cells show the lower (better) value in that row.</p>

      <div className="result-cards">
        {differences.map((item) => (
          <ResultCard key={item.label} label={item.label} value={item.value} />
        ))}
      </div>
    </section>
  );
}

export default ComparisonView;
