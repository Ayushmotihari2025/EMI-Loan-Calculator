/*
 * emiCalculator.js
 * ----------------------------------------------------------------
 * OWNER: Member 3 (Team Leader), State, Event Logic and Integration
 *
 * This file contains ALL the loan maths. It has no React code in it,
 * so it can be tested on its own (see tests/emiCalculator.test.js).
 *
 * Main functions:
 *   calculateEMI(principal, annualRate, months)  -> monthly EMI (number)
 *   generateSchedule(principal, annualRate, months) -> array of monthly rows
 *   calculateLoan({ amount, rate, months })      -> full result object
 *   compareLoans(loanA, loanB)                   -> comparison object
 *
 * Money is rounded to 2 decimals (paise) at every step.
 * The LAST month is adjusted so the closing balance is exactly 0.
 */

// Round a number to 2 decimal places (paise).
export function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// Convert the yearly interest rate (%) into a monthly rate (decimal).
// Example: 12% per year -> 0.01 per month.
export function getMonthlyRate(annualRate) {
  return annualRate / 12 / 100;
}

/*
 * Standard EMI formula:
 *   EMI = P * R * (1 + R)^N / ((1 + R)^N - 1)
 * P = principal, R = monthly rate, N = number of months.
 * If the rate is 0, the formula would divide by zero,
 * so we simply divide the principal equally: EMI = P / N.
 */
export function calculateEMI(principal, annualRate, months) {
  const monthlyRate = getMonthlyRate(annualRate);

  if (monthlyRate === 0) {
    return roundMoney(principal / months);
  }

  const growth = Math.pow(1 + monthlyRate, months); // (1 + R)^N
  const emi = (principal * monthlyRate * growth) / (growth - 1);
  return roundMoney(emi);
}

/*
 * Build the month-wise repayment schedule.
 * Each row looks like:
 *   { month, openingBalance, emi, interest, principalPaid, closingBalance }
 *
 * For every month:
 *   interest      = openingBalance * monthlyRate
 *   principalPaid = emi - interest
 *   closing       = openingBalance - principalPaid
 *
 * In the last month we pay whatever is left (opening + interest),
 * so rounding differences never leave a balance behind.
 */
export function generateSchedule(principal, annualRate, months) {
  const monthlyRate = getMonthlyRate(annualRate);
  const regularEmi = calculateEMI(principal, annualRate, months);
  const schedule = [];

  let openingBalance = roundMoney(principal);

  for (let month = 1; month <= months; month++) {
    const interest = roundMoney(openingBalance * monthlyRate);
    let principalPaid;
    let emi;

    if (month === months) {
      // Last installment: clear the full remaining balance.
      principalPaid = openingBalance;
      emi = roundMoney(principalPaid + interest);
    } else {
      emi = regularEmi;
      principalPaid = roundMoney(emi - interest);
    }

    const closingBalance = roundMoney(openingBalance - principalPaid);

    schedule.push({
      month,
      openingBalance,
      emi,
      interest,
      principalPaid,
      closingBalance,
    });

    openingBalance = closingBalance;
  }

  return schedule;
}

/*
 * Calculate everything for one loan.
 * Input : { amount, rate, months }   (all numbers)
 * Output: {
 *   amount, rate, months,
 *   emi, totalInterest, totalPayment, schedule
 * }
 * Totals are added up from the schedule, so the table and the
 * result cards always agree with each other.
 */
export function calculateLoan({ amount, rate, months }) {
  const schedule = generateSchedule(amount, rate, months);

  const totalInterest = roundMoney(
    schedule.reduce((sum, row) => sum + row.interest, 0)
  );
  const totalPayment = roundMoney(
    schedule.reduce((sum, row) => sum + row.emi, 0)
  );

  return {
    amount,
    rate,
    months,
    emi: calculateEMI(amount, rate, months),
    totalInterest,
    totalPayment,
    schedule,
  };
}

/*
 * Compare two calculated loans (the results of calculateLoan).
 * Differences are always shown as positive numbers, together with
 * a label telling which loan is cheaper.
 *   cheaperLoan: "A", "B" or "same"  (decided by total payment)
 */
export function compareLoans(loanA, loanB) {
  let cheaperLoan = "same";
  if (loanA.totalPayment < loanB.totalPayment) cheaperLoan = "A";
  if (loanB.totalPayment < loanA.totalPayment) cheaperLoan = "B";

  return {
    cheaperLoan,
    emiDifference: roundMoney(Math.abs(loanA.emi - loanB.emi)),
    interestDifference: roundMoney(
      Math.abs(loanA.totalInterest - loanB.totalInterest)
    ),
    totalPaymentDifference: roundMoney(
      Math.abs(loanA.totalPayment - loanB.totalPayment)
    ),
    lowerEmiLoan:
      loanA.emi === loanB.emi ? "same" : loanA.emi < loanB.emi ? "A" : "B",
    lowerInterestLoan:
      loanA.totalInterest === loanB.totalInterest
        ? "same"
        : loanA.totalInterest < loanB.totalInterest
        ? "A"
        : "B",
  };
}
