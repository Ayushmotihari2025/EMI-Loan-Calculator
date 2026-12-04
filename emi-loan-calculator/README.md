# EMI and Loan Calculator

**College Group Project No. 30** | Team of 3 | React.js + Vite

A web application that calculates the monthly EMI for a loan, shows the total interest and total payment, lists the full month-wise repayment schedule, and compares two loans side by side. It also has a demo login / registration, a light and dark theme, and a downloadable PDF loan report.

## Features

1. Enter the loan amount, annual interest rate and loan duration (in months or years)
2. Calculates the monthly EMI
3. Shows total interest payable
4. Shows total payment (principal + interest)
5. Month-wise repayment schedule (opening balance, EMI, interest, principal, closing balance)
6. Compare two loans (Loan A and Loan B) and see which one is cheaper
7. Clear loan summary
8. Input validation with error messages
9. Works on mobile and desktop
10. **Login and registration** (demo authentication, see the warning below) with show/hide password and logout
11. **Light and dark theme** with a sun / moon toggle, remembered after a refresh
12. **PDF loan report** with the loan summary and the complete month-wise schedule over as many pages as needed

## Technologies

- React.js 18 (functional components and hooks)
- Vite (project setup and dev server)
- JavaScript (ES6)
- HTML and CSS (plain CSS, no CSS framework)
- jsPDF and jspdf-autotable (PDF report, run entirely in the browser)

No backend, no database and no API key is needed. Loan data is kept in React state. The demo accounts, the login session and the theme choice are kept in the browser's localStorage.

## Setup and Run

You need Node.js (version 18 or newer) installed.

```bash
# 1. Go into the project folder
cd emi-loan-calculator

# 2. Install dependencies (only once)
npm install

# 3. Start the development server
npm run dev
```

Open the address shown in the terminal (usually http://localhost:5173).

Other commands:

```bash
npm run test:logic   # runs the calculation, validation, login and PDF tests
npm run build        # creates the production build in the dist folder
npm run preview      # previews the production build
```

## EMI Formula

```
EMI = P x R x (1 + R)^N / ((1 + R)^N - 1)

P = loan amount (principal)
R = monthly interest rate = annual rate / 12 / 100
N = total number of monthly installments
```

If the interest rate is 0, the formula cannot be used (it divides by zero), so the EMI is simply `P / N`.

**Rounding:** every amount is rounded to 2 decimals (paise). The last month's installment is adjusted so the closing balance becomes exactly 0.

## Validation Rules

| Field | Rule |
|---|---|
| Loan amount | Required, greater than 0, at most Rs. 100 crore (1,00,00,00,000) |
| Annual interest rate | Required, 0 to 100 (0 is allowed, negative is not) |
| Loan duration | Required, greater than 0, must work out to a whole number of months, between 1 and 600 months (50 years) |

## New Features (feature update)

### 1. Login and registration (demo authentication)

> **This is demo authentication for a college project. It is NOT production-secure.**
> There is no server. Accounts are saved in this browser's `localStorage`, so they exist only on this computer and in this browser. Anyone who can open the browser developer tools can read or change that data. Passwords are saved as a salted SHA-256 hash (never as plain text), but this is a single fast hash and a real application needs a server with a proper password-hashing method (bcrypt / argon2) and secure sessions.

- The app opens on the **Login** page. Choose **Create an account** to register.
- Registration asks for name, email, password and confirm password. Rules: name 2 to 60 characters, a valid email, password 8 to 64 characters with at least one letter and one number, and both passwords must match. Emails are unique (letter case ignored).
- After registering you are sent to the login page with your email filled in.
- The eye button next to a password box shows or hides the password.
- After logging in you land on the EMI calculator. The navbar shows your name and a **Log out** button.
- Refreshing the page keeps you logged in. Logging out removes the loan data from the screen.
- Wrong email and wrong password give the same message, so the form does not reveal which emails exist.

To reset all demo data, clear the site data for `localhost` in the browser (or run `localStorage.clear()` in the browser console).

### 2. Light and dark mode

- Use the sun / moon switch in the top bar (it is also on the login and register pages).
- The choice is saved in `localStorage` (`emi.theme`) and applied before the page paints, so there is no flash on refresh. If nothing is saved, the computer's own light / dark setting is used.
- All colours come from CSS variables in `src/styles/global.css` (`:root` for light, `:root[data-theme="dark"]` for dark), so every page, form, table and card follows the theme.
- The app has no charts, so there is nothing chart-related to theme.

### 3. PDF loan report

- After pressing Calculate, a **Download PDF Report** button appears in the results.
- The PDF contains: the title "EMI and Loan Calculator", the generation date, the borrower's name (the logged-in user), principal, annual rate, tenure, monthly EMI, total interest, total repayment, and the complete month-wise schedule (month, opening balance, EMI, principal paid, interest paid, closing balance) with a totals row.
- Long schedules continue over several pages (a 30-year loan is 11 pages), the table header repeats on every page and every page has "Page n of N".
- Every number comes from the same calculation result that the screen shows, nothing is typed in by hand.
- The button shows "Preparing PDF..." while working and an error message if the PDF cannot be created.
- The PDF library is loaded only when the button is first clicked, so it does not slow down the calculator.
- The PDF writes amounts as `Rs.` (for example `Rs. 5,00,000.00`) because the standard PDF fonts have no rupee symbol. A name containing letters outside Latin-1 (for example Devanagari) is printed with `?` for those letters, for the same reason.

## Tests

```bash
npm run test:logic
```

| File | What it checks |
|---|---|
| `tests/emiCalculator.test.js` | EMI formula, zero interest, final balance 0, large loans, loan comparison, loan form validation |
| `tests/auth.test.js` | SHA-256 against Node's crypto, login / registration validation, register / login / logout, duplicate emails, damaged or blocked storage |
| `tests/pdfReport.test.js` | PDF is created, contains the real values, every schedule row, page numbers, repeated header on long schedules |

The browser behaviour (screens, theme, downloads) is not covered by these Node tests. It was checked by hand-written browser scripts during development, which are not part of this project.

## Folder Structure

```
emi-loan-calculator/
├── index.html
├── package.json
├── README.md
├── INSTALL_WINDOWS.md             step-by-step Windows guide
├── tests/
│   ├── emiCalculator.test.js      calculation + loan validation tests
│   ├── auth.test.js               [feature update] login / registration tests
│   └── pdfReport.test.js          [feature update] PDF report tests
└── src/
    ├── main.jsx                   entry point (wraps the app in the theme + auth providers)
    ├── App.jsx                    [Member 3] login pages or dashboard, current page
    ├── context/                   [feature update]
    │   ├── ThemeContext.jsx       light / dark state, saved in localStorage
    │   └── AuthContext.jsx        who is logged in
    ├── components/
    │   ├── forms/                 MEMBER 1
    │   │   ├── LoanForm.jsx
    │   │   └── FormField.jsx      (now also used by the login / register forms)
    │   ├── auth/                  [feature update]
    │   │   ├── AuthLayout.jsx
    │   │   └── PasswordField.jsx
    │   └── ui/                    MEMBER 2
    │       ├── Navbar.jsx         (now with theme toggle, user name, logout)
    │       ├── ResultCard.jsx
    │       ├── ResultCards.jsx
    │       ├── LoanSummary.jsx
    │       ├── RepaymentTable.jsx
    │       ├── ComparisonView.jsx
    │       ├── ThemeToggle.jsx            [feature update]
    │       └── DownloadReportButton.jsx   [feature update]
    ├── pages/
    │   ├── CalculatorPage.jsx     MEMBER 3
    │   ├── ComparePage.jsx        MEMBER 3
    │   ├── LoginPage.jsx          [feature update]
    │   └── RegisterPage.jsx       [feature update]
    ├── utils/
    │   ├── emiCalculator.js       MEMBER 3  (EMI formula, schedule, comparison)
    │   ├── validation.js          MEMBER 1
    │   ├── formatters.js          MEMBER 2
    │   ├── auth.js                [feature update] demo accounts in localStorage
    │   ├── authValidation.js      [feature update]
    │   ├── sha256.js              [feature update] password hashing
    │   └── pdfReport.js           [feature update] builds the PDF
    └── styles/
        ├── global.css             MEMBER 2  (colour variables for light + dark)
        ├── layout.css             MEMBER 2
        ├── components.css         MEMBER 2
        ├── form.css               MEMBER 1
        └── auth.css               [feature update]
```

## Team Responsibilities

### Member 1: Forms and Validation
- `components/forms/LoanForm.jsx`: the loan form, error messages and Calculate button
- `components/forms/FormField.jsx`: one reusable labelled input with its error line
- `utils/validation.js`: all validation rules
- `styles/form.css`: form styling

### Member 2: Components, Props, Lists, Layout and Styling
- `components/ui/ResultCard.jsx` and `ResultCards.jsx`: reusable result cards (EMI, interest, total payment)
- `components/ui/LoanSummary.jsx`: loan summary
- `components/ui/RepaymentTable.jsx`: month-wise table (rows created with `map()`)
- `components/ui/ComparisonView.jsx`: loan comparison UI
- `components/ui/Navbar.jsx`: navigation bar
- `utils/formatters.js`: rupee and number formatting
- `styles/global.css`, `layout.css`, `components.css`: colours, fonts, layout, responsive design

### Member 3 (Team Leader): State, Event Logic and Integration
- `utils/emiCalculator.js`: EMI formula, monthly schedule, loan comparison
- `pages/CalculatorPage.jsx` and `pages/ComparePage.jsx`: React state, click handling, connecting all modules
- `App.jsx`: page switching
- Integration, testing and bug fixing

## How the modules connect

```
LoanForm (Member 1)        validates the input, then calls onCalculate({ amount, rate, months })
        |
        v
Pages (Member 3)           handleCalculate -> calculateLoan() -> saves result in state
        |
        v
UI components (Member 2)   receive the result as props and display it
```

## Data shapes (agreed between members)

**Form output** (Member 1 gives to Member 3):
```js
{ amount: 500000, rate: 8.5, months: 60 }
```

**Loan result** (Member 3 gives to Member 2):
```js
{
  amount, rate, months,
  emi, totalInterest, totalPayment,
  schedule: [
    { month, openingBalance, emi, interest, principalPaid, closingBalance },
    ...
  ]
}
```

**Comparison** (Member 3 gives to Member 2):
```js
{
  cheaperLoan: "A" | "B" | "same",
  lowerEmiLoan, lowerInterestLoan,
  emiDifference, interestDifference, totalPaymentDifference
}
```

## Assumptions

- Currency is Indian Rupees, formatted in the Indian number system (for example 12,50,000).
- Navigation uses simple React state instead of React Router.
- The cheaper loan in the comparison is decided by **total payment**.

## Troubleshooting

| Problem | What it means / what to do |
|---|---|
| `npm is not recognized` | Install Node.js (LTS) and reopen VS Code or the terminal. |
| `Could not read package.json` | You are in the wrong folder. Open the folder that directly contains `package.json`. |
| PowerShell says scripts are disabled | Use **Command Prompt** in the VS Code terminal instead, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once. |
| `Error: An Application Control policy has blocked this file` mentioning `@rollup/rollup-win32-x64-msvc/rollup.win32-x64-msvc.node` | Windows (Smart App Control, WDAC or a college / work policy) is refusing to load the native file that Vite's bundler (Rollup) uses. This is a Windows security policy, not a bug in the project, and it is **not fixed by this project**. Do not try to turn the protection off. Safe options: ask the administrator of the PC to allow that file, or run the project on a computer without that restriction. |
| I forgot my demo password | There is no reset. Clear the site data for `localhost` in the browser (this deletes all demo accounts) and register again. |
| Login says the browser is blocking local storage | Allow site data / cookies for the page, or leave private browsing mode. |
| The PDF button shows an error | The PDF library failed to load (for example, a network problem while using the dev server). Refresh the page and try again. |
| The theme looks wrong after changing it | Hard-refresh with Ctrl + Shift + R. The saved choice is the `emi.theme` entry in localStorage. |
