/*
 * authValidation.js
 * ----------------------------------------------------------------
 * ADDED FEATURE: Login and Registration
 *
 * Checks what the user typed in the login and registration forms.
 * Same idea as validation.js (the loan form): every function returns an
 * object with one error message per bad field. An EMPTY object {} means
 * everything is valid.
 *
 *   validateLogin({ email, password })
 *   validateRegistration({ name, email, password, confirmPassword })
 */

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 64;

// Simple email check: something@something.something (no spaces).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function checkEmail(email) {
  const value = String(email).trim();
  if (value === "") return "Please enter your email address.";
  if (!EMAIL_PATTERN.test(value)) return "Please enter a valid email address, like name@example.com.";
  return "";
}

export function validateLogin({ email, password }) {
  const errors = {};

  const emailError = checkEmail(email);
  if (emailError) errors.email = emailError;

  if (String(password) === "") errors.password = "Please enter your password.";

  return errors;
}

export function validateRegistration({ name, email, password, confirmPassword }) {
  const errors = {};

  // ----- Name -----
  const cleanName = String(name).trim();
  if (cleanName === "") {
    errors.name = "Please enter your name.";
  } else if (cleanName.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (cleanName.length > 60) {
    errors.name = "Name cannot be more than 60 characters.";
  }

  // ----- Email -----
  const emailError = checkEmail(email);
  if (emailError) errors.email = emailError;

  // ----- Password -----
  const passwordText = String(password);
  if (passwordText === "") {
    errors.password = "Please create a password.";
  } else if (passwordText.length < PASSWORD_MIN_LENGTH) {
    errors.password = "Password must be at least " + PASSWORD_MIN_LENGTH + " characters.";
  } else if (passwordText.length > PASSWORD_MAX_LENGTH) {
    errors.password = "Password cannot be more than " + PASSWORD_MAX_LENGTH + " characters.";
  } else if (!/[A-Za-z]/.test(passwordText) || !/[0-9]/.test(passwordText)) {
    errors.password = "Password must contain at least one letter and one number.";
  }

  // ----- Confirm password -----
  if (String(confirmPassword) === "") {
    errors.confirmPassword = "Please confirm your password.";
  } else if (passwordText !== String(confirmPassword)) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}
