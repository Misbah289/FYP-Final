# Fixing npm in PowerShell

## The Problem
PowerShell is blocking npm scripts due to execution policy restrictions.

## Solution Options

### Option 1: Use Command Prompt (Easiest - Recommended)
1. Open **Command Prompt** (cmd.exe) instead of PowerShell
2. Navigate to the backend folder:
   ```
   cd C:\Users\family\Desktop\IT-Catalyst\backend
   ```
3. Run npm install:
   ```
   npm install
   ```

### Option 2: Change PowerShell Execution Policy (Current User Only)
Run this command in PowerShell (doesn't require admin):
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
Then try `npm install` again.

### Option 3: Bypass for Current Session Only
Run this command in PowerShell:
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
```
Then try `npm install`. This only affects the current PowerShell session.

### Option 4: Run as Administrator (If needed)
1. Right-click PowerShell
2. Select "Run as Administrator"
3. Run:
   ```powershell
   Set-ExecutionPolicy RemoteSigned
   ```
4. Confirm with "Y"

## Recommended: Use Command Prompt
For development, using Command Prompt (cmd) is often simpler and avoids these policy issues.

