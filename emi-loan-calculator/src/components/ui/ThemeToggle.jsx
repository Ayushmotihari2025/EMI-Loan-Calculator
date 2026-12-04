/*
 * ThemeToggle.jsx
 * ----------------------------------------------------------------
 * ADDED FEATURE: Light and Dark mode
 *
 * WHAT IT DOES
 *   A small switch with a sun icon (light mode) and a moon icon (dark mode).
 *   The icon of the active theme is highlighted. Clicking it switches theme.
 *
 * INPUTS (props)   none. It reads and changes the theme through useTheme().
 *
 * ACCESSIBILITY
 *   It is a real <button> with role="switch", so keyboard and screen-reader
 *   users can use it. aria-checked is true while dark mode is on.
 *
 * USED BY
 *   Navbar.jsx (after login) and AuthLayout.jsx (login / register pages).
 */

import { useTheme } from "../../context/ThemeContext.jsx";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="theme-toggle"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
    >
      <span className={isDark ? "theme-icon" : "theme-icon theme-icon-active"}>
        <SunIcon />
      </span>
      <span className={isDark ? "theme-icon theme-icon-active" : "theme-icon"}>
        <MoonIcon />
      </span>
    </button>
  );
}

export default ThemeToggle;
