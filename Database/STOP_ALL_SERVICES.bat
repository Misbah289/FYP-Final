@echo off
echo ========================================
echo Stopping All Backend Services
echo ========================================
echo.

echo Stopping Node.js processes (Database Backend)...
taskkill /F /IM node.exe >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Node.js processes stopped
) else (
    echo ℹ️ No Node.js processes found
)

echo.
echo Stopping Python processes (Resume Parser)...
taskkill /F /IM python.exe >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Python processes stopped
) else (
    echo ℹ️ No Python processes found
)

echo.
echo ========================================
echo All services stopped!
echo ========================================
echo.
pause

