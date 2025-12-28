@echo off
echo ========================================
echo Starting All Backend Services
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is installed
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH!
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)

REM Change to project root directory
cd /d "%~dp0\.."
set "PROJECT_ROOT=%CD%"

echo Project Root: %PROJECT_ROOT%
echo.

REM Stop any existing Node.js processes on port 5000
echo Checking for existing processes on port 5000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000 ^| findstr LISTENING') do (
    echo Stopping process %%a on port 5000...
    taskkill /F /PID %%a >nul 2>&1
)

REM Stop any existing Python processes (resume parser)
echo Checking for existing Python processes...
taskkill /F /IM python.exe /FI "WINDOWTITLE eq *resume*" >nul 2>&1

timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo Starting Database Backend (Port 5000)
echo ========================================
echo.

REM Start Database Backend in a new window
start "Database Backend - Port 5000" cmd /k "cd /d "%PROJECT_ROOT%\Database" && echo Starting Database Backend... && node server.js"

timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo Starting Resume Parser (Port 8001)
echo ========================================
echo.

REM Start Resume Parser in a new window
start "Resume Parser - Port 8001" cmd /k "cd /d "%PROJECT_ROOT%\fyp_backend\resume_parser" && echo Starting Resume Parser... && python main.py"

timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo Services Started!
echo ========================================
echo.
echo Database Backend: http://localhost:5000
echo Resume Parser: http://localhost:8001
echo.
echo Two new windows have been opened:
echo - Database Backend window (Port 5000)
echo - Resume Parser window (Port 8001)
echo.
echo To stop services, close the respective windows or run STOP_ALL_SERVICES.bat
echo.
pause

