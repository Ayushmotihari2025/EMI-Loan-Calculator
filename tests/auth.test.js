// Logic tests for the demo authentication (sha256.js, authValidation.js, auth.js)
// Run with:  npm run test:logic

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { sha256Hex } from "../src/utils/sha256.js";
import { validateLogin, validateRegistration } from "../src/utils/authValidation.js";

// auth.js uses the browser's localStorage, so we give Node a small fake one.
function installFakeStorage() {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    clear: () => data.clear(),
  };
  return data;
}
const store = installFakeStorage();
const { registerUser, loginUser, getSessionUser, logoutUser, USERS_KEY, SESSION_KEY } =
  await import("../src/utils/auth.js");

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

// ---------- sha256 ----------
test("sha256: known test vectors", () => {
  assert.equal(sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(sha256Hex(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
});

test("sha256: matches Node crypto for many inputs (incl. long, unicode, 55/56/64-byte edges)", () => {
  const samples = ["a", "Password123", "ñ₹आ", "x".repeat(55), "x".repeat(56), "x".repeat(63), "x".repeat(64), "x".repeat(1000)];
  for (let i = 0; i < 200; i++) samples.push("sample-" + i + ":" + "y".repeat(i));
  for (const text of samples) {
    assert.equal(sha256Hex(text), createHash("sha256").update(text).digest("hex"));
  }
});

// ---------- validation ----------
test("login validation: empty fields", () => {
  const errors = validateLogin({ email: "", password: "" });
  assert.ok(errors.email && errors.password);
});

test("login validation: bad email formats", () => {
  for (const email of ["abc", "a@b", "a@b.c", "a b@c.com", "@c.com"]) {
    assert.ok(validateLogin({ email, password: "x" }).email, email);
  }
  assert.deepEqual(validateLogin({ email: "me@example.com", password: "x" }), {});
});

test("registration validation: all fields empty -> 4 errors", () => {
  const errors = validateRegistration({ name: "", email: "", password: "", confirmPassword: "" });
  assert.deepEqual(Object.keys(errors).sort(), ["confirmPassword", "email", "name", "password"]);
});

test("registration validation: weak and mismatched passwords", () => {
  const base = { name: "Asha", email: "asha@example.com" };
  assert.ok(validateRegistration({ ...base, password: "short1", confirmPassword: "short1" }).password);
  assert.ok(validateRegistration({ ...base, password: "onlyletters", confirmPassword: "onlyletters" }).password);
  assert.ok(validateRegistration({ ...base, password: "12345678", confirmPassword: "12345678" }).password);
  assert.equal(
    validateRegistration({ ...base, password: "Secret123", confirmPassword: "Secret124" }).confirmPassword,
    "Passwords do not match."
  );
  assert.deepEqual(validateRegistration({ ...base, password: "Secret123", confirmPassword: "Secret123" }), {});
});

test("registration validation: name rules", () => {
  const rest = { email: "a@b.co", password: "Secret123", confirmPassword: "Secret123" };
  assert.ok(validateRegistration({ ...rest, name: " " }).name);
  assert.ok(validateRegistration({ ...rest, name: "A" }).name);
  assert.ok(validateRegistration({ ...rest, name: "A".repeat(61) }).name);
});

// ---------- auth.js ----------
test("register -> stored hash, not the password", () => {
  const result = registerUser({ name: "  Asha Rao ", email: "Asha@Example.com", password: "Secret123" });
  assert.equal(result.ok, true);
  assert.deepEqual(result.user, { name: "Asha Rao", email: "asha@example.com" });
  const raw = store.get(USERS_KEY);
  assert.ok(!raw.includes("Secret123"), "plain password must not be stored");
  const saved = JSON.parse(raw)[0];
  assert.equal(saved.passwordHash.length, 64);
  assert.equal(saved.passwordHash, sha256Hex(saved.salt + ":Secret123"));
});

test("register: duplicate email (any letter case) is rejected", () => {
  const result = registerUser({ name: "Other", email: "ASHA@example.com", password: "Another123" });
  assert.equal(result.ok, false);
  assert.equal(result.field, "email");
  assert.equal(JSON.parse(store.get(USERS_KEY)).length, 1);
});

test("two users with the same password get different hashes (salt)", () => {
  registerUser({ name: "Ravi", email: "ravi@example.com", password: "Secret123" });
  const users = JSON.parse(store.get(USERS_KEY));
  assert.notEqual(users[0].passwordHash, users[1].passwordHash);
});

test("login: wrong password and unknown email give the same message", () => {
  const wrong = loginUser({ email: "asha@example.com", password: "Wrong123" });
  const unknown = loginUser({ email: "nobody@example.com", password: "Secret123" });
  assert.equal(wrong.ok, false);
  assert.equal(unknown.ok, false);
  assert.equal(wrong.message, unknown.message);
  assert.equal(getSessionUser(), null);
});

test("login: correct credentials (email case-insensitive) start a session", () => {
  const result = loginUser({ email: " ASHA@example.com ", password: "Secret123" });
  assert.equal(result.ok, true);
  assert.equal(store.get(SESSION_KEY), "asha@example.com");
  assert.deepEqual(getSessionUser(), { name: "Asha Rao", email: "asha@example.com" });
});

test("logout clears the session", () => {
  logoutUser();
  assert.equal(getSessionUser(), null);
  assert.equal(store.has(SESSION_KEY), false);
});

test("session for a deleted account is ignored", () => {
  store.set(SESSION_KEY, "ghost@example.com");
  assert.equal(getSessionUser(), null);
});

test("damaged users data does not crash", () => {
  store.set(USERS_KEY, "{not json");
  assert.equal(loginUser({ email: "asha@example.com", password: "Secret123" }).ok, false);
  assert.equal(registerUser({ name: "New", email: "new@example.com", password: "Secret123" }).ok, true);
});

test("blocked storage gives a clear error instead of crashing", () => {
  const original = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("SecurityError");
    },
  });
  const result = registerUser({ name: "Blocked", email: "b@example.com", password: "Secret123" });
  assert.equal(result.ok, false);
  assert.match(result.message, /blocking local storage/);
  assert.equal(getSessionUser(), null);
  Object.defineProperty(globalThis, "localStorage", { configurable: true, writable: true, value: original });
});

console.log("\n" + passed + " auth checks passed" + (process.exitCode ? ", SOME FAILED" : ", none failed"));
