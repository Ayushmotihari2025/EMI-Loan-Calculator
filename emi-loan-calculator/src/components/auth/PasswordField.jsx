/*
 * PasswordField.jsx
 * ----------------------------------------------------------------
 * ADDED FEATURE: Login and Registration
 *
 * WHAT IT DOES
 *   A password input (built on FormField) with a Show / Hide button.
 *   Pressing the eye button switches the input between type="password"
 *   (dots) and type="text" (readable).
 *
 * INPUTS (props)   same as FormField: id, name, label, value, onChange,
 *                  error, placeholder, hint, autoComplete
 *
 * STATE            visible - true while the password is shown as text.
 *                  Each PasswordField has its own, so "Password" and
 *                  "Confirm password" can be shown or hidden separately.
 */

import { useState } from "react";
import FormField from "../forms/FormField.jsx";

function EyeIcon({ crossed }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M3 3l18 18" />}
    </svg>
  );
}

function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  const label = visible ? "Hide password" : "Show password";

  return (
    <FormField {...props} type={visible ? "text" : "password"} inputMode="text">
      <button
        type="button"
        className="password-toggle"
        aria-label={label}
        aria-pressed={visible}
        title={label}
        onClick={() => setVisible(!visible)}
      >
        <EyeIcon crossed={visible} />
      </button>
    </FormField>
  );
}

export default PasswordField;
