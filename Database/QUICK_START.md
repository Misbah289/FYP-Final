# Quick Start Guide

## Running npm Commands in PowerShell

Due to PowerShell execution policy restrictions, use one of these methods:

### Method 1: Use Command Prompt (Easiest)
1. Press `Win + R`
2. Type `cmd` and press Enter
3. Navigate to the backend folder:
   ```
   cd C:\Users\family\Desktop\IT-Catalyst\backend
   ```
4. Run npm commands normally:
   ```
   npm install
   npm run dev
   ```

### Method 2: Run npm through cmd from PowerShell
In PowerShell, prefix npm commands with `cmd /c`:
```powershell
cmd /c npm install
cmd /c npm run dev
cmd /c npm start
```

### Method 3: Use the Helper Script
Run the helper script:
```powershell
.\run-npm.ps1 install
.\run-npm.ps1 "run dev"
```

### Method 4: Bypass Policy for Current Session
Run this once in your PowerShell session:
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
```
Then you can run npm commands normally in that session.

## Recommended Workflow
**Use Command Prompt (cmd.exe) for all npm commands** - it's the simplest solution and avoids all policy issues.

