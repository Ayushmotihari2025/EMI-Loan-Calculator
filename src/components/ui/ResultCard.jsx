/*
 * ResultCard.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 2 (Components, Props, Lists, Layout and Styling)
 *
 * WHAT IT DOES
 *   A small reusable card that shows one label and one big value,
 *   for example  "Monthly EMI"  /  "₹44,424.39".
 *
 * INPUTS (props)
 *   label     - small text above the value
 *   value     - the text to show (already formatted, e.g. "₹44,424.39")
 *   highlight - true makes the card stand out (used for the main EMI card)
 *
 * OUTPUT
 *   One card. It has no state and does no calculation.
 *
 * CONNECTS TO
 *   Used by ResultCards.jsx (EMI / interest / total payment)
 *   and by ComparisonView.jsx (difference cards).
 */

function ResultCard({ label, value, highlight = false }) {
  return (
    <div className={highlight ? "result-card result-card-main" : "result-card"}>
      <span className="result-label">{label}</span>
      <span className="result-value">{value}</span>
    </div>
  );
}

export default ResultCard;
