/*
 * AuthLayout.jsx
 * ----------------------------------------------------------------
 * ADDED FEATURE: Login and Registration
 *
 * WHAT IT DOES
 *   The shared frame for the login and registration pages: a top bar with
 *   the project name and the sun / moon theme toggle, then a centred card
 *   holding the heading and the form passed in as children.
 *
 * INPUTS (props)
 *   title    - heading of the card, e.g. "Welcome back"
 *   subtitle - one line of help text under the heading
 *   children - the form (and links) shown inside the card
 *
 * CONNECTS TO
 *   Used by LoginPage.jsx and RegisterPage.jsx. Uses ThemeToggle.jsx.
 */

import ThemeToggle from "../ui/ThemeToggle.jsx";

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <header className="auth-header">
        <div className="auth-brand">
          <span className="auth-brand-title">EMI &amp; Loan Calculator</span>
          <span className="auth-brand-subtitle">College Project No. 30</span>
        </div>
        <ThemeToggle />
      </header>

      <main className="auth-main">
        <section className="card auth-card">
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </section>
      </main>
    </div>
  );
}

export default AuthLayout;
