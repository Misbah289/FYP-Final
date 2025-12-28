@echo off
echo ========================================
echo Starting Node.js Backend Server
echo ========================================
echo.
echo Backend will run on: http://localhost:5000
echo Console logs will appear below:
echo.
echo Press Ctrl+C to stop the server
echo.
cd /d "%~dp0"
node server.js
pause

