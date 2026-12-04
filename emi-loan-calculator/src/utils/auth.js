/*
 * auth.js
 * ----------------------------------------------------------------
 * ADDED FEATURE: Login and Registration
 *
 * *** DEMO AUTHENTICATION ONLY. NOT PRODUCTION-SECURE. ***
 * This is for the college demonstration. There is no server. Accounts live in
 * the browser's localStorage on THIS computer only:
 *
 *   "emi.users"   -> list of accounts { name, email, salt, passwordHash, createdAt }
 *   "emi.session" -> email of the user who is currently logged in
 *
 * What it does:    passwords are stored as a salted SHA-256 hash, never as plain text.
 * What it is NOT:  anyone who can open the browser's developer tools can read or
 *                  edit localStorage, hashing is a single fast round (no bcrypt / argon2),
 *                  and the "logged in" flag can be faked. A real application needs a
 *                  server that checks passwords and issues secure sessions.
 *
 * Functions (all return plain objects, nothing here uses React):
 *   registerUser({ name, email, password }) -> { ok: true, user } | { ok: false, field, message }
 *   loginUser({ email, password })          -> { ok: true, user } | { ok: false, message }
 *   getSessionUser()                        -> { name, email } or null
 *   logoutUser()                            -> clears the session
 */

import { sha256Hex } from "./sha256.js";
import { normalizeEmail } from "./authValidation.js";

export const USERS_KEY = "emi.users";
export const SESSION_KEY = "emi.session";

const STORAGE_ERROR =
  "Your browser is blocking local storage, so the account cannot be saved. " +
  "Please allow site data or leave private browsing mode.";

// localStorage is looked up on every call (and may be missing or blocked).
function getStorage() {
  try {
    return globalThis.localStorage || null;
  } catch (error) {
    return null;
  }
}

function readUsers(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(USERS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return []; // damaged data is treated as "no accounts"
  }
}

// A random value added to the password before hashing, so two users with
// the same password do not get the same hash.
function createSalt() {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hashPassword(password, salt) {
  return sha256Hex(salt + ":" + password);
}

// Only name and email are ever handed to the rest of the app.
function toPublicUser(user) {
  return { name: user.name, email: user.email };
}

export function registerUser({ name, email, password }) {
  const storage = getStorage();
  if (!storage) return { ok: false, field: "form", message: STORAGE_ERROR };

  const cleanEmail = normalizeEmail(email);
  const users = readUsers(storage);

  if (users.some((user) => user.email === cleanEmail)) {
    return {
      ok: false,
      field: "email",
      message: "An account with this email already exists. Please log in instead.",
    };
  }

  const salt = createSalt();
  const newUser = {
    name: String(name).trim(),
    email: cleanEmail,
    salt,
    passwordHash: hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };

  try {
    storage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
  } catch (error) {
    return { ok: false, field: "form", message: STORAGE_ERROR };
  }
  return { ok: true, user: toPublicUser(newUser) };
}

export function loginUser({ email, password }) {
  const storage = getStorage();
  if (!storage) return { ok: false, message: STORAGE_ERROR };

  const cleanEmail = normalizeEmail(email);
  const user = readUsers(storage).find((item) => item.email === cleanEmail);

  // One message for "no such email" and "wrong password", so the form does
  // not reveal which emails have accounts.
  if (!user || user.passwordHash !== hashPassword(password, user.salt)) {
    return { ok: false, message: "Incorrect email or password." };
  }

  try {
    storage.setItem(SESSION_KEY, user.email);
  } catch (error) {
    return { ok: false, message: STORAGE_ERROR };
  }
  return { ok: true, user: toPublicUser(user) };
}

export function getSessionUser() {
  const storage = getStorage();
  if (!storage) return null;

  try {
    const email = storage.getItem(SESSION_KEY);
    if (!email) return null;
    const user = readUsers(storage).find((item) => item.email === email);
    return user ? toPublicUser(user) : null;
  } catch (error) {
    return null;
  }
}

export function logoutUser() {
  const storage = getStorage();
  try {
    if (storage) storage.removeItem(SESSION_KEY);
  } catch (error) {
    // nothing to clear
  }
}
