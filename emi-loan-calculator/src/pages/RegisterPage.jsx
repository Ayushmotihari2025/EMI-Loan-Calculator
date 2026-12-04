/*
 * RegisterPage.jsx
 * ----------------------------------------------------------------
 * ADDED FEATURE: Login and Registration (demo authentication)
 *
 * WHAT IT DOES
 *   Registration form: name, email, password and confirm password.
 *   It validates the input, creates the account through the auth context
 *   and then sends the user to the login page with a success message.
 *
 * INPUTS (props)
 *   onRegistered(email) - called after the account is created
 *   onSwitchToLogin     - called when "Log in" is clicked
 *
 * STATE
 *   values    - what the user typed
 *   errors    - one message per invalid field
 *   formError - a general problem (for example browser storage is blocked)
 *
 * CONNECTS TO
 *   AuthLayout, FormField, PasswordField, authValidation.js, AuthContext.
 */

import { useState } from "react";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import FormField from "../components/forms/FormField.jsx";
import PasswordField from "../components/auth/PasswordField.jsx";
import { validateRegistration } from "../utils/authValidation.js";
import { useAuth } from "../context/AuthContext.jsx";

const EMPTY_VALUES = { name: "", email: "", password: "", confirmPassword: "" };

function RegisterPage({ onRegistered, onSwitchToLogin }) {
  const { register } = useAuth();
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setFormError("");

    // Remove the error of the field being edited. Editing the password also
    // clears the "do not match" message because it may now be correct.
    if (errors[name] || (name === "password" && errors.confirmPassword)) {
      const updated = { ...errors };
      delete updated[name];
      if (name === "password") delete updated.confirmPassword;
      setErrors(updated);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const foundErrors = validateRegistration(values);
    setErrors(foundErrors);
    setFormError("");
    if (Object.keys(foundErrors).length > 0) return;

    const result = register(values);
    if (!result.ok) {
      if (result.field === "form") {
        setFormError(result.message);
      } else {
        setErrors({ [result.field]: result.message });
      }
      return;
    }
    onRegistered(result.user.email);
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register to save time on every calculation and download reports."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="form-banner form-banner-error" role="alert">
            {formError}
          </p>
        )}

        <FormField
          id="register-name"
          name="name"
          label="Full name"
          inputMode="text"
          autoComplete="name"
          placeholder="e.g. Asha Rao"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
        />

        <FormField
          id="register-email"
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
          id="register-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          hint="Use at least 8 characters, with a letter and a number."
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />

        <PasswordField
          id="register-confirm"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Type the password again"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <button type="submit" className="btn-primary">
          Create account
        </button>
      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <button type="button" className="link-button" onClick={onSwitchToLogin}>
          Log in
        </button>
      </p>

      <p className="auth-demo-note">
        Demo project: accounts are stored only in this browser (localStorage)
        and are not production-secure.
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
