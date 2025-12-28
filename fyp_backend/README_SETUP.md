# 🚀 Complete Setup Guide - Windows

## Quick Start (3 Steps)

### Step 1: Install Python
1. Download Python 3.8+ from: https://www.python.org/downloads/
2. **IMPORTANT**: Check ✅ "Add Python to PATH" during installation
3. Verify: Open Command Prompt and type `python --version`

### Step 2: Run Setup
1. Navigate to `fyp_backend` folder
2. **Double-click `setup.bat`**
3. Wait for it to complete (it will create virtual environment and install packages)

### Step 3: Run the Server
1. **Double-click `run.bat`**
2. Server will start at http://localhost:8000

That's it! ✅

---

## Detailed Instructions

### If `setup.bat` doesn't work, follow these steps:

#### 1. Open Command Prompt
- Press `Win + R`
- Type `cmd` and press Enter
- Navigate to the backend folder:
  ```cmd
  cd E:\Chatbot\fyp_backend
  ```

#### 2. Check Python Installation
```cmd
python --version
```
If you see an error, Python is not installed or not in PATH.

**Fix:**
- Install Python from https://www.python.org/downloads/
- During installation, check "Add Python to PATH"
- Restart Command Prompt after installation

#### 3. Create Virtual Environment
```cmd
python -m venv venv
```

#### 4. Activate Virtual Environment
```cmd
venv\Scripts\activate.bat
```
You should see `(venv)` in your command prompt.

#### 5. Install Packages
```cmd
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

#### 6. Create .env File
Create a file named `.env` in the `fyp_backend` folder with:
```env
DB_NAME=it_catalyst_dev
DB_USER=postgres
DB_PASS=root
DB_HOST=localhost
DB_PORT=5432
JWT_SECRET=default-secret-key-change-in-production
ENVIRONMENT=development
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
RATE_LIMIT_PER_MINUTE=60
```

#### 7. Run Database Migrations
```cmd
alembic upgrade head
```

#### 8. Run the Server
```cmd
python main.py
```

---

## Common Problems & Solutions

### Problem: "python is not recognized"
**Solution:**
- Python is not in PATH
- Reinstall Python and check "Add Python to PATH"
- Or add Python manually to System PATH

### Problem: "pip is not recognized"
**Solution:**
Use `python -m pip` instead:
```cmd
python -m pip install -r requirements.txt
```

### Problem: "venv\Scripts\activate.bat not found"
**Solution:**
Virtual environment not created. Run:
```cmd
python -m venv venv
```

### Problem: "ModuleNotFoundError: No module named 'fastapi'"
**Solution:**
1. Make sure virtual environment is activated (see `(venv)` in prompt)
2. Install requirements:
   ```cmd
   python -m pip install -r requirements.txt
   ```

### Problem: "Could not connect to database"
**Solution:**
1. Make sure PostgreSQL is running
2. Check `.env` file has correct database credentials
3. Verify database `it_catalyst_dev` exists

### Problem: Port 8000 already in use
**Solution:**
1. Find what's using port 8000:
   ```cmd
   netstat -ano | findstr :8000
   ```
2. Stop that process or change port in `main.py`

---

## Available Scripts

### `setup.bat`
- Creates virtual environment
- Installs all packages
- Sets up everything automatically

### `run.bat`
- Activates virtual environment
- Creates .env if missing
- Starts the server

### `activate_env.bat`
- Just activates the virtual environment
- Opens a new command prompt with venv activated

### `install_requirements.bat`
- Only installs/updates packages
- Use this if you need to reinstall dependencies

### `test_setup.py`
- Tests if everything is set up correctly
- Run: `python test_setup.py`

---

## Verification

After setup, test everything:

```cmd
cd fyp_backend
venv\Scripts\activate.bat
python test_setup.py
```

If all tests pass, you're ready to go! ✅

---

## Running the Server

### Option 1: Use run.bat (Easiest)
Just double-click `run.bat`

### Option 2: Manual
```cmd
cd fyp_backend
venv\Scripts\activate.bat
python main.py
```

### Option 3: Using uvicorn directly
```cmd
venv\Scripts\activate.bat
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

---

## Next Steps

1. ✅ Backend is running at http://localhost:8000
2. Start your Node.js backend (if using authentication)
3. Start your React frontend
4. Navigate to http://localhost:3000/chat

---

## Getting Help

If you still have issues:
1. Run `python test_setup.py` to see what's wrong
2. Check the error messages carefully
3. Make sure Python is in PATH
4. Make sure virtual environment is activated
5. Make sure all packages are installed

---

**Remember:** Always activate the virtual environment before running Python commands!

