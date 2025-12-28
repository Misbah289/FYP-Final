@echo off
REM Simple script to activate virtual environment
REM Usage: Just double-click this file or run it from command prompt

if not exist venv (
    echo ERROR: Virtual environment not found!
    echo Please run setup.bat first
    pause
    exit /b 1
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo Virtual environment activated!
echo You can now run Python commands.
echo.
echo To run the server: python main.py
echo To deactivate: deactivate
echo.

cmd /k

