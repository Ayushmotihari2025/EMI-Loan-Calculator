/*
 * RepaymentTable.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 2 (Components, Props, Lists, Layout and Styling)
 *
 * WHAT IT DOES
 *   Shows the month-wise repayment schedule as a table:
 *   Month | Opening balance | EMI | Interest | Principal | Closing balance
 *
 * INPUTS (props)
 *   schedule - array made by generateSchedule() (Member 3). Each item is
 *              { month, openingBalance, emi, interest, principalPaid, closingBalance }
 *
 * OUTPUT
 *   A scrollable table with one row per month. Rows are created with map().
 *   The header stays visible while scrolling long schedules.
 *
 * CONNECTS TO
 *   Uses formatters.js. Used by CalculatorPage.jsx (Member 3).
 */

import { formatNumber } from "../../utils/formatters.js";

function RepaymentTable({ schedule }) {
  return (
    <section className="card">
      <h2 className="card-title">Month-wise Repayment Schedule</h2>
      <p className="card-note">All amounts are in rupees (₹).</p>

      <div className="table-wrapper" tabIndex={0}>
        <table className="schedule-table">
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Opening balance</th>
              <th scope="col">EMI</th>
              <th scope="col">Interest</th>
              <th scope="col">Principal</th>
              <th scope="col">Closing balance</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((row) => (
              <tr key={row.month}>
                <td>{row.month}</td>
                <td>{formatNumber(row.openingBalance)}</td>
                <td>{formatNumber(row.emi)}</td>
                <td>{formatNumber(row.interest)}</td>
                <td>{formatNumber(row.principalPaid)}</td>
                <td>{formatNumber(row.closingBalance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default RepaymentTable;
