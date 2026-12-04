/*
 * LoanForm.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 1 (Forms and Validation)
 *
 * WHAT IT DOES
 *   Shows the loan details form: loan amount, annual interest rate and
 *   loan duration (with a Months / Years dropdown), plus a Calculate button.
 *   When the button is pressed it checks every field. If something is
 *   wrong it shows error messages. If everything is fine it sends the
 *   numbers to the parent page.
 *
 * INPUTS (props)
 *   title        - heading of the form, e.g. "Loan Details" or "Loan A"
 *   idPrefix     - makes input ids unique when the form is used twice
 *                  on one page (Compare page uses "loanA" and "loanB")
 *   buttonLabel  - text on the button (default "Calculate")
 *   onCalculate  - function from the parent page. It is called with
 *                  { amount, rate, months } as NUMBERS, only when valid.
 *
 * OUTPUT
 *   Calls onCalculate({ amount, rate, months }).
 *
 * CONNECTS TO
 *   - uses FormField.jsx for each input
 *   - uses validation.js (validateLoan, parseLoanInputs)
 *   - used by CalculatorPage.jsx and ComparePage.jsx (Member 3)
 *
 * The form keeps its own state (what is typed + the error messages).
 * It knows nothing about EMI maths.
 */

import { useState } from "react";
import FormField from "./FormField.jsx";
import { validateLoan, parseLoanInputs } from "../../utils/validation.js";

const EMPTY_FORM = { amount: "", rate: "", duration: "", unit: "years" };

function LoanForm({
  title = "Loan Details",
  idPrefix = "loan",
  buttonLabel = "Calculate",
  onCalculate,
}) {
  // What the user has typed so far (all kept as text).
  const [values, setValues] = useState(EMPTY_FORM);
  // Error messages, one per field. {} means no errors.
  const [errors, setErrors] = useState({});

  // Runs on every keystroke / dropdown change.
  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });

    // Remove the old error of this field while the user fixes it.
    if (errors[name] || (name === "unit" && errors.duration)) {
      const updatedErrors = { ...errors };
      delete updatedErrors[name];
      if (name === "unit") delete updatedErrors.duration;
      setErrors(updatedErrors);
    }
  }

  // Runs when the Calculate button is pressed (or Enter is pressed).
  function handleSubmit(event) {
    event.preventDefault(); // stop the page from reloading

    const foundErrors = validateLoan(values);
    setErrors(foundErrors);

    if (Object.keys(foundErrors).length === 0) {
      onCalculate(parseLoanInputs(values));
    }
  }

  return (
    <form className="loan-form card" onSubmit={handleSubmit} noValidate>
      <h2 className="card-title">{title}</h2>

      <FormField
        id={idPrefix + "-amount"}
        name="amount"
        label="Loan amount (₹)"
        placeholder="e.g. 500000"
        value={values.amount}
        onChange={handleChange}
        error={errors.amount}
      />

      <FormField
        id={idPrefix + "-rate"}
        name="rate"
        label="Annual interest rate (%)"
        placeholder="e.g. 8.5"
        value={values.rate}
        onChange={handleChange}
        error={errors.rate}
      />

      <FormField
        id={idPrefix + "-duration"}
        name="duration"
        label="Loan duration"
        placeholder="e.g. 5"
        value={values.duration}
        onChange={handleChange}
        error={errors.duration}
      >
        <select
          name="unit"
          className="field-select"
          value={values.unit}
          onChange={handleChange}
          aria-label="Duration unit"
        >
          <option value="years">Years</option>
          <option value="months">Months</option>
        </select>
      </FormField>

      <button type="submit" className="btn-primary">
        {buttonLabel}
      </button>
    </form>
  );
}

export default LoanForm;
