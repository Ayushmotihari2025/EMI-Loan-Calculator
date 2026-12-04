/*
 * LoanSummary.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 2 (Components, Props, Lists, Layout and Styling)
 *
 * WHAT IT DOES
 *   A clear summary of the loan: what the user entered and what it works out to.
 *
 * INPUTS (props)
 *   result - the loan result object created by calculateLoan() (Member 3).
 *            Fields used: amount, rate, months, emi, totalInterest, totalPayment
 *
 * OUTPUT
 *   A list of "label ..... value" rows (created with map()).
 *
 * CONNECTS TO
 *   Uses formatters.js. Used by CalculatorPage.jsx (Member 3).
 */

import {
  formatCurrency,
  formatMonths,
  formatRate,
} from "../../utils/formatters.js";

function LoanSummary({ result }) {
  const rows = [
    { label: "Loan amount (principal)", value: formatCurrency(result.amount) },
    { label: "Annual interest rate", value: formatRate(result.rate) },
    { label: "Loan duration", value: formatMonths(result.months) },
    { label: "Monthly EMI", value: formatCurrency(result.emi) },
    { label: "Total interest payable", value: formatCurrency(result.totalInterest) },
    { label: "Total payment (principal + interest)", value: formatCurrency(result.totalPayment) },
  ];

  return (
    <section className="card">
      <h2 className="card-title">Loan Summary</h2>
      <dl className="summary-list">
        {rows.map((row) => (
          <div className="summary-row" key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default LoanSummary;
