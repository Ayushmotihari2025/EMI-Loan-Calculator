/*
 * LoginPage.jsx
 * ----------------------------------------------------------------
 * ADDED FEATURE: Login and Registration (demo authentication)
 *
 * WHAT IT DOES
 *   Email + password login form. It validates the input, then asks the
 *   auth context to log the user in. On success App.jsx notices that
 *   `user` is set and shows the calculator dashboard.
 *
 * INPUTS (props)
 *   notice              - green message shown above the form (for example
 *                         "Account created. Please log in.")
 *   initialEmail        - email to pre-fill (after registering)
 *   onSwitchToRegister  - called when "Create an account" is clicked
 *
 * STATE
 *   values    - what the user typed { email, password }
 *   errors    - one message per invalid field
 *   formError - message for a failed login (wrong email or password)
 *
 * CONNECTS TO
 *   AuthLayout, FormField, PasswordField, authValidation.js, AuthContext.
 */

import { useState } from "react";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import FormField from "../components/forms/FormField.jsx";
import PasswordField from "../components/auth/PasswordField.jsx";
import { validateLogin } from "../utils/authValidation.js";
import { useAuth } from "../context/AuthContext.jsx";

function LoginPage({ notice = "", initialEmail = "", onSwitchToRegister }) {
  const { login } = useAuth();
  const [values, setValues] = useState({ email: initialEmail, password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setFormError("");
    if (errors[name]) {
      const updated = { ...errors };
      delete updated[name];
      setErrors(updated);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const foundErrors = validateLogin(values);
    setErrors(foundErrors);
    setFormError("");
    if (Object.keys(foundErrors).length > 0) return;

    const result = login(values);
    if (!result.ok) {
      setFormError(result.message);
      setValues({ ...values, password: "" }); // clear the wrong password
    }
    // On success the auth context sets `user` and App shows the dashboard.
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to use the EMI calculator and compare loans."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {notice && (
          <p className="form-banner form-banner-success" role="status">
            {notice}
          </p>
        )}
        {formError && (
          <p className="form-banner form-banner-error" role="alert">
            {formError}
          </p>
        )}

        <FormField
          id="login-email"
          name="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordField
          id="login-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Your password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />

        <button type="submit" className="btn-primary">
          Log in
        </button>
      </form>

      <p className="auth-switch">
        New here?{" "}
        <button type="button" className="link-button" onClick={onSwitchToRegister}>
          Create an account
        </button>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
