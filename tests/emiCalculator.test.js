// Simple logic tests for emiCalculator.js and validation.js
// Run with:  npm run test:logic
// (No testing library needed, it uses Node's built-in assert.)

import assert from "node:assert/strict";
import {
  calculateEMI,
  calculateLoan,
  compareLoans,
  generateSchedule,
} from "../src/utils/emiCalculator.js";
import { validateLoan } from "../src/utils/validation.js";

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("PASS  " + name);
  } catch (error) {
    console.log("FAIL  " + name);
    console.log("      " + error.message);
    process.exitCode = 1;
  }
}

// ---------- Calculation tests ----------

test("1. Normal loan: 10,00,000 at 10% for 20 years -> EMI 9650.22", () => {
  assert.equal(calculateEMI(1000000, 10, 240), 9650.22);
  const loan = calculateLoan({ amount: 1000000, rate: 10, months: 240 });
  assert.equal(loan.schedule.length, 240);
  assert.ok(loan.totalInterest > 0);
  // total payment = principal + interest
  assert.equal(
    Math.round((loan.amount + loan.totalInterest) * 100),
    Math.round(loan.totalPayment * 100)
  );
});

test("1b. Normal loan: 5,00,000 at 12% for 12 months -> EMI 44424.39", () => {
  assert.equal(calculateEMI(500000, 12, 12), 44424.39);
});

test("2. Zero interest loan: 1,20,000 for 12 months -> EMI 10000, interest 0", () => {
  const loan = calculateLoan({ amount: 120000, rate: 0, months: 12 });
  assert.equal(loan.emi, 10000);
  assert.equal(loan.totalInterest, 0);
  assert.equal(loan.totalPayment, 120000);
  assert.equal(loan.schedule[11].closingBalance, 0);
});

test("2b. Zero interest with uneven split (100000 / 3 months) ends at 0", () => {
  const schedule = generateSchedule(100000, 0, 3);
  assert.equal(schedule[2].closingBalance, 0);
  const paid = schedule.reduce((s, r) => s + r.principalPaid, 0);
  assert.equal(Math.round(paid * 100), 10000000);
});

test("9. Final balance is exactly 0 for many different loans", () => {
  const amounts = [1000, 54321.55, 250000, 1000000, 7777777.77, 5000000000];
  const rates = [0, 0.5, 7.35, 12, 18.99, 36];
  const monthsList = [1, 2, 7, 12, 36, 60, 240, 600];
  let count = 0;
  for (const amount of amounts) {
    for (const rate of rates) {
      for (const months of monthsList) {
        const schedule = generateSchedule(amount, rate, months);
        const last = schedule[schedule.length - 1];
        assert.equal(
          last.closingBalance,
          0,
          `amount=${amount} rate=${rate} months=${months} ended at ${last.closingBalance}`
        );
        // every closing balance becomes the next opening balance
        for (let i = 1; i < schedule.length; i++) {
          assert.equal(schedule[i].openingBalance, schedule[i - 1].closingBalance);
        }
        count++;
      }
    }
  }
  console.log("      (checked " + count + " loan combinations)");
});

test("9b. Principal paid adds up to the loan amount", () => {
  const loan = calculateLoan({ amount: 345678.9, rate: 9.25, months: 47 });
  const paid = loan.schedule.reduce((s, r) => s + r.principalPaid, 0);
  assert.equal(Math.round(paid * 100), Math.round(345678.9 * 100));
});

test("9c. Each row: emi = interest + principalPaid", () => {
  const loan = calculateLoan({ amount: 800000, rate: 8.5, months: 60 });
  for (const row of loan.schedule) {
    assert.equal(
      Math.round((row.interest + row.principalPaid) * 100),
      Math.round(row.emi * 100)
    );
  }
});

test("7. Very high loan amount (100 crore) still ends at 0", () => {
  const loan = calculateLoan({ amount: 1000000000, rate: 12, months: 360 });
  assert.equal(loan.schedule[359].closingBalance, 0);
  assert.ok(Number.isFinite(loan.emi));
  assert.ok(Number.isFinite(loan.totalPayment));
});

test("8. Comparison: higher rate loan costs more", () => {
  const a = calculateLoan({ amount: 500000, rate: 8, months: 60 });
  const b = calculateLoan({ amount: 500000, rate: 12, months: 60 });
  const result = compareLoans(a, b);
  assert.equal(result.cheaperLoan, "A");
  assert.equal(result.lowerEmiLoan, "A");
  assert.equal(result.lowerInterestLoan, "A");
  assert.ok(result.totalPaymentDifference > 0);
  assert.equal(compareLoans(b, a).cheaperLoan, "B");
});

test("8b. Comparison: identical loans -> same", () => {
  const a = calculateLoan({ amount: 500000, rate: 10, months: 36 });
  const b = calculateLoan({ amount: 500000, rate: 10, months: 36 });
  const result = compareLoans(a, b);
  assert.equal(result.cheaperLoan, "same");
  assert.equal(result.totalPaymentDifference, 0);
});

test("8c. Comparison: lower rate but longer tenure can cost more", () => {
  const a = calculateLoan({ amount: 500000, rate: 9, months: 120 });
  const b = calculateLoan({ amount: 500000, rate: 10, months: 36 });
  const result = compareLoans(a, b);
  assert.equal(result.lowerEmiLoan, "A");
  assert.equal(result.cheaperLoan, "B");
});

// ---------- Validation tests ----------

test("3. Empty input fields -> 3 errors", () => {
  const errors = validateLoan({ amount: "", rate: "", duration: "", unit: "years" });
  assert.ok(errors.amount && errors.rate && errors.duration);
});

test("3b. Whitespace-only fields -> errors", () => {
  const errors = validateLoan({ amount: "  ", rate: " ", duration: " ", unit: "months" });
  assert.ok(errors.amount && errors.rate && errors.duration);
});

test("4. Negative loan amount -> error", () => {
  const errors = validateLoan({ amount: "-5000", rate: "10", duration: "12", unit: "months" });
  assert.ok(errors.amount);
  assert.ok(!errors.rate && !errors.duration);
});

test("4b. Zero loan amount -> error", () => {
  const errors = validateLoan({ amount: "0", rate: "10", duration: "12", unit: "months" });
  assert.ok(errors.amount);
});

test("5. Negative interest rate -> error", () => {
  const errors = validateLoan({ amount: "100000", rate: "-2", duration: "12", unit: "months" });
  assert.ok(errors.rate);
  assert.ok(!errors.amount && !errors.duration);
});

test("5b. Interest rate above 100 -> error", () => {
  const errors = validateLoan({ amount: "100000", rate: "101", duration: "12", unit: "months" });
  assert.ok(errors.rate);
});

test("5c. Zero interest rate is allowed", () => {
  const errors = validateLoan({ amount: "100000", rate: "0", duration: "12", unit: "months" });
  assert.deepEqual(errors, {});
});

test("6. Invalid duration: 0, negative, decimal months, too long", () => {
  assert.ok(validateLoan({ amount: "1000", rate: "5", duration: "0", unit: "months" }).duration);
  assert.ok(validateLoan({ amount: "1000", rate: "5", duration: "-3", unit: "years" }).duration);
  assert.ok(validateLoan({ amount: "1000", rate: "5", duration: "2.5", unit: "months" }).duration);
  assert.ok(validateLoan({ amount: "1000", rate: "5", duration: "51", unit: "years" }).duration);
  assert.ok(validateLoan({ amount: "1000", rate: "5", duration: "601", unit: "months" }).duration);
  assert.ok(validateLoan({ amount: "1000", rate: "5", duration: "abc", unit: "months" }).duration);
});

test("6b. Valid durations: 2.5 years (=30 months), 50 years, 600 months", () => {
  assert.deepEqual(validateLoan({ amount: "1000", rate: "5", duration: "2.5", unit: "years" }), {});
  assert.deepEqual(validateLoan({ amount: "1000", rate: "5", duration: "50", unit: "years" }), {});
  assert.deepEqual(validateLoan({ amount: "1000", rate: "5", duration: "600", unit: "months" }), {});
});

test("7b. Very high loan amount above 100 crore -> error", () => {
  const errors = validateLoan({ amount: "1000000001", rate: "10", duration: "12", unit: "months" });
  assert.ok(errors.amount);
  const ok = validateLoan({ amount: "1000000000", rate: "10", duration: "12", unit: "months" });
  assert.deepEqual(ok, {});
});

test("Valid normal input -> no errors", () => {
  const errors = validateLoan({ amount: "500000", rate: "8.5", duration: "5", unit: "years" });
  assert.deepEqual(errors, {});
});

console.log("\n" + passed + " checks passed" + (process.exitCode ? ", SOME FAILED" : ", none failed"));
