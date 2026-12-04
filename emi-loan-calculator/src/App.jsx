/*
 * App.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 3 (Team Leader), State, Event Logic and Integration
 *
 * WHAT IT DOES
 *   The root component. It decides what to show:
 *     - nobody logged in  -> the Login page or the Register page
 *     - user logged in    -> Navbar + the Calculator or Compare page
 *
 * STATE
 *   currentPage     - "calculator" or "compare" (dashboard pages)
 *   authView        - "login" or "register" (shown while logged out)
 *   registeredEmail - email of a just-created account, to pre-fill login
 *
 * Both dashboard pages stay loaded and the inactive one is only hidden, so
 * the user's typed values and results are not lost when switching pages.
 * When the user logs out the dashboard is removed completely, so the next
 * person never sees the previous person's loan data.
 *
 * CONNECTS TO
 *   AuthContext (who is logged in), Navbar (Member 2),
 *   CalculatorPage / ComparePage (Member 3), LoginPage / RegisterPage.
 */

import { useState } from "react";
import Navbar from "./components/ui/Navbar.jsx";
import CalculatorPage from "./pages/CalculatorPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function App() {
  const { user, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState("calculator");
  const [authView, setAuthView] = useState("login");
  const [registeredEmail, setRegisteredEmail] = useState("");

  function handleRegistered(email) {
    setRegisteredEmail(email);
    setAuthView("login");
  }

  function handleLogout() {
    logout();
    setCurrentPage("calculator"); // next login starts on the calculator
    setRegisteredEmail("");
    setAuthView("login");
  }

  // ----- Not logged in -----
  if (!user) {
    if (authView === "register") {
      return (
        <RegisterPage
          onRegistered={handleRegistered}
          onSwitchToLogin={() => setAuthView("login")}
        />
      );
    }
    return (
      <LoginPage
        initialEmail={registeredEmail}
        notice={registeredEmail ? "Account created. Please log in to continue." : ""}
        onSwitchToRegister={() => {
          setRegisteredEmail("");
          setAuthView("register");
        }}
      />
    );
  }

  // ----- Logged in: the calculator dashboard -----
  return (
    <>
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        userName={user.name}
        onLogout={handleLogout}
      />

      <div hidden={currentPage !== "calculator"}>
        <CalculatorPage />
      </div>
      <div hidden={currentPage !== "compare"}>
        <ComparePage />
      </div>
    </>
  );
}

export default App;
