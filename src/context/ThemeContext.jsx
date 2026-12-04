/*
 * ThemeContext.jsx
 * ----------------------------------------------------------------
 * ADDED FEATURE: Light and Dark mode
 *
 * WHAT IT DOES
 *   Remembers whether the app is in "light" or "dark" mode and shares it with
 *   every component through React Context (so we do not have to pass it down
 *   as props through every level).
 *
 * HOW THE THEME IS APPLIED
 *   The theme name is written to the data-theme attribute on <html>.
 *   global.css has one set of colour variables for light and one for dark,
 *   so changing this attribute restyles the whole app.
 *
 * HOW IT IS SAVED
 *   When the user toggles the theme it is stored in localStorage under the key
 *   "emi.theme". index.html reads that key before the page paints, so the
 *   chosen theme survives a refresh without a flash of the wrong colours.
 *   If nothing is saved yet, the computer's own light/dark setting is used.
 *
 * USED BY
 *   main.jsx wraps the app in <ThemeProvider>.
 *   ThemeToggle.jsx calls useTheme() to read and change the theme.
 */

import { createContext, useCallback, useContext, useState } from "react";

export const THEME_STORAGE_KEY = "emi.theme";

const ThemeContext = createContext(null);

// index.html already set data-theme, so we simply read it back.
function readInitialTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme);

  const changeTheme = useCallback((newTheme) => {
    document.documentElement.setAttribute("data-theme", newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (error) {
      // Storage can be blocked (private window). The theme still changes,
      // it just will not be remembered after a refresh.
    }
    setTheme(newTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    changeTheme(theme === "dark" ? "light" : "dark");
  }, [theme, changeTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return context;
}
