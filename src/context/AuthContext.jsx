/*
 * AuthContext.jsx
 * ----------------------------------------------------------------
 * ADDED FEATURE: Login and Registration (demo authentication)
 *
 * WHAT IT DOES
 *   Keeps track of who is logged in (state) and shares that with the whole
 *   app through React Context. It is a thin layer over utils/auth.js,
 *   which does the real work with localStorage.
 *
 * WHAT COMPONENTS GET (useAuth())
 *   user                         - { name, email } or null when logged out
 *   register({name,email,password}) - creates an account (does NOT log in)
 *   login({email,password})      - starts a session; on success `user` is set
 *   logout()                     - ends the session; `user` becomes null
 *
 * On first load the saved session (if any) is restored, so a refresh keeps
 * the user logged in.
 *
 * USED BY
 *   main.jsx wraps the app in <AuthProvider>. App.jsx shows the login pages
 *   while `user` is null and the dashboard when it is set.
 */

import { createContext, useCallback, useContext, useState } from "react";
import {
  getSessionUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../utils/auth.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSessionUser);

  const register = useCallback((details) => registerUser(details), []);

  const login = useCallback((credentials) => {
    const result = loginUser(credentials);
    if (result.ok) setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
