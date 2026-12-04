/*
 * formatters.js
 * ----------------------------------------------------------------
 * OWNER: Member 2 (Components, Props, Lists, Layout and Styling)
 *
 * Small helper functions that turn numbers into readable text.
 * They only change how a value LOOKS, they never change the value.
 */

// Money in Indian format with the rupee sign.
// formatCurrency(1250000)    -> "₹12,50,000.00"
const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value) {
  return currencyFormatter.format(value);
}

// Plain number with Indian digit grouping (no rupee sign), used in the table.
// formatNumber(1250000) -> "12,50,000.00"
const numberFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatNumber(value) {
  return numberFormatter.format(value);
}

// Interest rate. formatRate(8.5) -> "8.5%"
export function formatRate(rate) {
  return rate + "%";
}

// Turn a number of months into friendly text.
// formatMonths(60)  -> "5 years (60 months)"
// formatMonths(30)  -> "2 years 6 months (30 months)"
// formatMonths(8)   -> "8 months"
export function formatMonths(months) {
  if (months < 12) {
    return months + (months === 1 ? " month" : " months");
  }

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  let text = years + (years === 1 ? " year" : " years");
  if (remainingMonths > 0) {
    text += " " + remainingMonths + (remainingMonths === 1 ? " month" : " months");
  }
  return text + " (" + months + " months)";
}
