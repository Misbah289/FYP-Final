# Helper script to run npm commands in PowerShell
# Usage: .\run-npm.ps1 install
# Usage: .\run-npm.ps1 run dev

param(
    [Parameter(Mandatory=$false)]
    [string]$Command = "install"
)

# Run npm through cmd.exe to bypass PowerShell execution policy
cmd /c "npm $Command"

