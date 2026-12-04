/*
 * ResultCards.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 2 (Components, Props, Lists, Layout and Styling)
 *
 * WHAT IT DOES
 *   Shows the three main results in a row:
 *   Monthly EMI, Total Interest and Total Payment.
 *
 * INPUTS (props)
 *   result - the loan result object created by calculateLoan() (Member 3).
 *            Fields used: result.emi, result.totalInterest, result.totalPayment
 *
 * OUTPUT
 *   Three ResultCard components (created from a list with map()).
 *
 * CONNECTS TO
 *   Uses ResultCard.jsx and formatters.js.
 *   Used by CalculatorPage.jsx (Member 3).
 */

import ResultCard from "./ResultCard.jsx";
import { formatCurrency } from "../../utils/formatters.js";

function ResultCards({ result }) {
  const cards = [
    { label: "Monthly EMI", value: formatCurrency(result.emi), highlight: true },
    { label: "Total interest payable", value: formatCurrency(result.totalInterest) },
    { label: "Total payment", value: formatCurrency(result.totalPayment) },
  ];

  return (
    <div className="result-cards">
      {cards.map((card) => (
        <ResultCard
          key={card.label}
          label={card.label}
          value={card.value}
          highlight={card.highlight}
        />
      ))}
    </div>
  );
}

export default ResultCards;
