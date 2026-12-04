/*
 * Navbar.jsx
 * ----------------------------------------------------------------
 * OWNER: Member 2 (Components, Props, Lists, Layout and Styling)
 * (theme toggle, user name and Logout added in the feature update)
 *
 * WHAT IT DOES
 *   The bar at the top with the project name, two navigation buttons
 *   ("EMI Calculator" and "Compare Loans"), the sun / moon theme toggle,
 *   the logged-in user's name and a Logout button.
 *
 * INPUTS (props)
 *   currentPage - which page is open now ("calculator" or "compare")
 *   onNavigate  - function called with the page name when a button is clicked
 *   userName    - name of the logged-in user (shown on the right)
 *   onLogout    - function called when the Logout button is clicked
 *
 * OUTPUT
 *   Calls onNavigate("calculator") / onNavigate("compare") or onLogout().
 *   The active page button is highlighted.
 *
 * CONNECTS TO
 *   Used by App.jsx (Member 3), which keeps the current page in state.
 *   Uses ThemeToggle.jsx. The page buttons are created with map().
 */

import ThemeToggle from "./ThemeToggle.jsx";

const NAV_ITEMS = [
  { id: "calculator", label: "EMI Calculator" },
  { id: "compare", label: "Compare Loans" },
];

function Navbar({ currentPage, onNavigate, userName, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="navbar-title">EMI &amp; Loan Calculator</span>
          <span className="navbar-subtitle">College Project No. 30</span>
        </div>

        <nav className="navbar-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                item.id === currentPage ? "nav-button nav-active" : "nav-button"
              }
              aria-current={item.id === currentPage ? "page" : undefined}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <ThemeToggle />
          {userName && (
            <span className="navbar-user" title={userName}>
              {userName}
            </span>
          )}
          <button type="button" className="logout-button" onClick={onLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
