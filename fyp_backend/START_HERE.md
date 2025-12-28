# 🎯 START HERE - Quick Setup Guide

## ⚡ Fastest Way to Get Started (3 Steps)

### Step 1: Install Python
1. Go to: https://www.python.org/downloads/
2. Download Python 3.8 or higher
3. **IMPORTANT**: During installation, check ✅ "Add Python to PATH"
4. Click "Install Now"

### Step 2: Run Setup
1. Go to the `fyp_backend` folder
2. **Double-click `setup.bat`**
3. Wait for it to finish (it will install everything automatically)

### Step 3: Run the Server
1. **Double-click `run.bat`**
2. The server will start at: http://localhost:8000

**Done! ✅** Your chatbot backend is now running!

---

## 📋 What Each File Does

| File | Purpose |
|------|---------|
| `setup.bat` | **Run this first!** Creates virtual environment and installs packages |
| `run.bat` | **Run this to start the server** |
| `activate_env.bat` | Activates virtual environment in a new window |
| `install_requirements.bat` | Reinstalls packages if needed |
| `test_setup.py` | Tests if everything is set up correctly |

---

## 🐛 Troubleshooting

### "python is not recognized"
- Python is not installed or not in PATH
- **Fix:** Reinstall Python and check "Add Python to PATH"

### "pip is not recognized"  
- Use `python -m pip` instead of just `pip`
- Example: `python -m pip install -r requirements.txt`

### "ModuleNotFoundError"
- Virtual environment not activated
- **Fix:** Run `venv\Scripts\activate.bat` first
- Then install: `python -m pip install -r requirements.txt`

### "Could not connect to database"
- PostgreSQL not running or wrong credentials
- **Fix:** Check your `.env` file settings

---

## ✅ Verify Setup

After running `setup.bat`, test everything:

```cmd
cd fyp_backend
venv\Scripts\activate.bat
python test_setup.py
```

If you see "✅ All tests passed!", you're ready!

---

## 📚 More Help

- **Detailed setup:** See `README_SETUP.md`
- **Windows guide:** See `QUICK_START_WINDOWS.md`
- **Full documentation:** See `README.md`

---

## 🚀 After Setup

1. Backend running? ✅ Check: http://localhost:8000
2. API docs? ✅ Check: http://localhost:8000/docs
3. Start frontend? Navigate to `fyp_frontend` and run `npm start`
4. Use chat? Go to http://localhost:3000/chat

---

**Need help?** Check the error messages - they usually tell you exactly what's wrong!

