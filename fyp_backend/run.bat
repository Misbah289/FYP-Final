@echo off
echo ========================================
echo Starting FastAPI Chatbot Backend
echo ========================================
echo.

REM Check if virtual environment exists
if not exist venv (
    echo ERROR: Virtual environment not found!
    echo Please run setup.bat first to create the virtual environment
    pause
    exit /b 1
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo ERROR: Failed to activate virtual environment
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo WARNING: .env file not found!
    echo Creating .env file from template...
    (
        echo # Database Configuration
        echo DB_NAME=it_catalyst_dev
        echo DB_USER=postgres
        echo DB_PASS=root
        echo DB_HOST=localhost
        echo DB_PORT=5432
        echo.
        echo # JWT Configuration ^(must match Node.js backend^)
        echo JWT_SECRET=default-secret-key-change-in-production
        echo JWT_ACCESS_EXPIRY=15m
        echo.
        echo # OpenAI Configuration ^(optional^)
        echo OPENAI_API_KEY=
        echo.
        echo # Server Configuration
        echo ENVIRONMENT=development
        echo CORS_ORIGINS=http://localhost:3000,http://localhost:5173
        echo.
        echo # Rate Limiting
        echo RATE_LIMIT_PER_MINUTE=60
    ) > .env
    echo .env file created! Please update it with your settings.
    echo.
)

REM Check if database tables exist (optional check)
echo Checking database connection...
python -c "from database import engine; engine.connect(); print('Database connection OK!')" 2>nul
if errorlevel 1 (
    echo WARNING: Could not connect to database
    echo Please check your .env file settings
    echo.
)

echo.
echo Starting FastAPI server...
echo Server will be available at: http://localhost:8000
echo API docs will be available at: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo.

REM Run the server
python main.py

pause

