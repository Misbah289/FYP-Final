@echo off
title Node.js Backend Server - Console Logs
color 0A
echo ========================================
echo   Node.js Backend Server
echo   Console Logs Visible Here
echo ========================================
echo.
echo Backend URL: http://localhost:5000
echo.
echo Console logs yahan dikhenge:
echo - Resume upload requests
echo - Parser service calls
echo - Errors aur warnings
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

cd /d "%~dp0"
node server.js

pause

