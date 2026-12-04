/*
 * validation.js
 * ----------------------------------------------------------------
 * OWNER: Member 1 (Forms and Validation)
 *
 * Checks the values typed into the loan form.
 * The form keeps everything as text (strings), exactly as the user typed it.
 *
 * validateLoan({ amount, rate, duration, unit })
 *   -> returns an object with one error message per bad field.
 *      Example: { amount: "Loan amount must be greater than 0." }
 *      An EMPTY object {} means everything is valid.
 *
 * parseLoanInputs({ amount, rate, duration, unit })
 *   -> converts valid text into numbers: { amount, rate, months }
 *      (call this only AFTER validateLoan returned no errors)
 */

// Limits used by the form (easy to change in one place).
export const LIMITS = {
  maxAmount: 1000000000, // 100 crore
  maxRate: 100, // percent per year
  maxMonths: 600, // 50 years
};

// Turn typed text into a number. Returns NaN if it is empty or not a number.
function toNumber(text) {
  const trimmed = String(text).trim();
  if (trimmed === "") return NaN;
  return Number(trimmed);
}

// Convert the duration and its unit (months / years) into total months.
function toTotalMonths(duration, unit) {
  const value = toNumber(duration);
  return unit === "years" ? value * 12 : value;
}

export function validateLoan({ amount, rate, duration, unit }) {
  const errors = {};

  // ----- Loan amount -----
  const amountNumber = toNumber(amount);
  if (String(amount).trim() === "") {
    errors.amount = "Please enter the loan amount.";
  } else if (!Number.isFinite(amountNumber)) {
    errors.amount = "Loan amount must be a number.";
  } else if (amountNumber <= 0) {
    errors.amount = "Loan amount must be greater than 0.";
  } else if (amountNumber > LIMITS.maxAmount) {
    errors.amount = "Loan amount cannot be more than ₹100 crore (1,00,00,00,000).";
  }

  // ----- Interest rate -----
  const rateNumber = toNumber(rate);
  if (String(rate).trim() === "") {
    errors.rate = "Please enter the annual interest rate.";
  } else if (!Number.isFinite(rateNumber)) {
    errors.rate = "Interest rate must be a number.";
  } else if (rateNumber < 0) {
    errors.rate = "Interest rate cannot be negative.";
  } else if (rateNumber > LIMITS.maxRate) {
    errors.rate = "Interest rate cannot be more than 100%.";
  }

  // ----- Loan duration -----
  const durationNumber = toNumber(duration);
  const totalMonths = toTotalMonths(duration, unit);
  if (String(duration).trim() === "") {
    errors.duration = "Please enter the loan duration.";
  } else if (!Number.isFinite(durationNumber)) {
    errors.duration = "Loan duration must be a number.";
  } else if (durationNumber <= 0) {
    errors.duration = "Loan duration must be greater than 0.";
  } else if (Math.abs(totalMonths - Math.round(totalMonths)) > 1e-9) {
    errors.duration =
      unit === "years"
        ? "Duration in years must work out to a whole number of months (for example 2 or 2.5)."
        : "Duration in months must be a whole number.";
  } else if (Math.round(totalMonths) < 1) {
    errors.duration = "Loan duration must be at least 1 month.";
  } else if (Math.round(totalMonths) > LIMITS.maxMonths) {
    errors.duration = "Loan duration cannot be more than 50 years (600 months).";
  }

  return errors;
}

export function parseLoanInputs({ amount, rate, duration, unit }) {
  return {
    amount: toNumber(amount),
    rate: toNumber(rate),
    months: Math.round(toTotalMonths(duration, unit)),
  };
}
