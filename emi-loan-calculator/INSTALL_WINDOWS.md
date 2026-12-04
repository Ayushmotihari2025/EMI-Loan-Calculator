# Running the EMI and Loan Calculator on Windows

## 1. Install Node.js (one time only)

1. Go to https://nodejs.org and download the **LTS** version (Node 18 or newer).
2. Run the installer and keep the default options.
3. Open **Command Prompt** or PowerShell and check it worked:

   ```
   node -v
   npm -v
   ```

   Both commands should print a version number.

## 2. Extract the ZIP

1. Right-click `emi-loan-calculator.zip` and choose **Extract All...**
2. Pick a simple location, for example `C:\Projects\`.
3. You should end up with the folder `C:\Projects\emi-loan-calculator\`
   (the one that contains `package.json`).

## 3. Open in VS Code

1. Open VS Code.
2. **File > Open Folder...** and select the `emi-loan-calculator` folder
   (the one that directly contains `package.json`, not a folder above it).
3. Open the built-in terminal with **Terminal > New Terminal**.

## 4. Install and run

In the VS Code terminal run:

```
npm install
npm run dev
```

- `npm install` downloads the libraries (needs internet, takes about a minute, only needed once).
- `npm run dev` starts the app. Open the address it prints, usually
  **http://localhost:5173**, in your browser (or Ctrl+Click the link).
- Press **Ctrl + C** in the terminal to stop the server.

## First use: create an account

The app opens on a **Login** page. Click **Create an account**, register, then log in.
This is demo login only: the account is stored in your browser on this PC and is not
production-secure. The sun / moon switch changes between light and dark mode, and the
**Download PDF Report** button appears after you press Calculate.

## 5. Other useful commands

```
npm run test:logic    runs the calculation and validation tests
npm run build         creates the production build in the dist folder
npm run preview       previews the production build
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm is not recognized` | Close and reopen VS Code / the terminal after installing Node.js. If it still fails, restart the PC. |
| PowerShell says "running scripts is disabled" | Run `npm` from **Command Prompt** instead: in the VS Code terminal dropdown choose **Command Prompt**. Or run once in PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `Could not read package.json` / `ENOENT` | You are in the wrong folder. Open the folder that directly contains `package.json`. |
| `An Application Control policy has blocked this file` (mentions `rollup.win32-x64-msvc.node`) | Windows security (Smart App Control or a college / work policy) is blocking a file the bundler needs. This is not a project bug and cannot be fixed by the project. Do not disable Windows security. Ask the PC's administrator to allow that file, or use a PC without the restriction. |
| Port 5173 already in use | Vite will pick the next port (5174...). Use the address shown in the terminal. |
| Folder is inside another `emi-loan-calculator` folder | Windows sometimes extracts into a nested folder. Open the inner one that has `package.json`. |
