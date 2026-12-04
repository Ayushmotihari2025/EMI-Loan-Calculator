/*
 * FormField.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 1 (Forms and Validation)
 *
 * WHAT IT DOES
 *   One labelled input box with an error message line below it.
 *   LoanForm uses it for the loan inputs. The login and registration
 *   forms reuse it too, so every form in the app looks the same.
 *
 * INPUTS (props)
 *   id          - unique id, links the label to the input
 *   label       - text shown above the box
 *   name        - field name (amount / rate / duration / email ...)
 *   value       - current text in the box
 *   onChange    - function called when the user types
 *   error       - error message text ("" or undefined = no error)
 *   placeholder - grey hint text inside the box
 *   hint        - small help text under the box
 *   children    - optional extra element beside the box (the Months/Years
 *                 dropdown, or the show/hide password button)
 *   type        - input type, default "text" ("email" / "password" for auth)
 *   inputMode   - mobile keyboard type, default "decimal" (numbers)
 *   autoComplete- browser autofill hint, default "off"
 *
 * OUTPUT
 *   A single aligned field. It holds no data itself, it only displays
 *   what the parent form gives it.
 *
 * CONNECTS TO
 *   Used by LoanForm.jsx, PasswordField.jsx, LoginPage.jsx, RegisterPage.jsx.
 *   Styled by styles/form.css.
 */

function FormField({
  id,
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  hint,
  children,
  type = "text",
  inputMode = "decimal",
  autoComplete = "off",
}) {
  const errorId = id + "-error";

  return (
    <div className={error ? "field field-invalid" : "field"}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>

      <div className="field-row">
        <input
          id={id}
          name={name}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          className="field-input"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errorId : undefined}
        />
        {children}
      </div>

      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="field-error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;
