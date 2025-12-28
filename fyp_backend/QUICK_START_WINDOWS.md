# Quick Start Guide for Windows

## 🚀 Fastest Way to Get Started

### Step 1: Install Python (if not already installed)

1. Download Python 3.8+ from: https://www.python.org/downloads/
2. **IMPORTANT**: During installation, check ✅ "Add Python to PATH"
3. Verify installation:
   ```cmd
   python --version
   ```

### Step 2: Setup the Backend

**Option A: Automatic Setup (Recommended)**
1. Double-click `setup.bat` in the `fyp_backend` folder
2. Wait for setup to complete
3. Done! ✅

**Option B: Manual Setup**
```cmd
cd fyp_backend

REM Create virtual environment
python -m venv venv

REM Activate virtual environment
venv\Scripts\activate.bat

REM Install packages
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

### Step 3: Configure Environment

1. Create `.env` file in `fyp_backend` folder (or edit if exists)
2. Add your settings:
   ```env
   DB_NAME=it_catalyst_dev
   DB_USER=postgres
   DB_PASS=root
   DB_HOST=localhost
   DB_PORT=5432
   JWT_SECRET=your-secret-key-here
   ENVIRONMENT=development
   CORS_ORIGINS=http://localhost:3000,http://localhost:5173
   ```

### Step 4: Run Database Migrations

```cmd
cd fyp_backend
venv\Scripts\activate.bat
alembic upgrade head
```

### Step 5: Run the Server

**Option A: Use the run script**
- Double-click `run.bat`

**Option B: Manual run**
```cmd
cd fyp_backend
venv\Scripts\activate.bat
python main.py
```

The server will start at: http://localhost:8000

## 📋 Common Issues & Solutions

### Issue: "python is not recognized"

**Solution:**
1. Python is not installed or not in PATH
2. Reinstall Python and check "Add Python to PATH"
3. Or add Python manually to PATH:
   - Find Python installation (usually `C:\Python3x\` or `C:\Users\YourName\AppData\Local\Programs\Python\Python3x\`)
   - Add to System PATH in Environment Variables

### Issue: "pip is not recognized"

**Solution:**
Use `python -m pip` instead of just `pip`:
```cmd
python -m pip install -r requirements.txt
```

### Issue: "venv\Scripts\activate.bat not found"

**Solution:**
The virtual environment wasn't created. Run:
```cmd
python -m venv venv
```

### Issue: "ModuleNotFoundError" when running

**Solution:**
1. Make sure virtual environment is activated (you should see `(venv)` in prompt)
2. Install requirements:
   ```cmd
   python -m pip install -r requirements.txt
   ```

### Issue: Database connection error

**Solution:**
1. Make sure PostgreSQL is running
2. Check `.env` file has correct database credentials
3. Verify database `it_catalyst_dev` exists

### Issue: Port 8000 already in use

**Solution:**
1. Change port in `main.py` (line 92)
2. Or stop the other service using port 8000

## 🔧 Useful Commands

### Activate Virtual Environment
```cmd
cd fyp_backend
venv\Scripts\activate.bat
```

### Deactivate Virtual Environment
```cmd
deactivate
```

### Install/Update Packages
```cmd
python -m pip install -r requirements.txt
```

### Run Migrations
```cmd
alembic upgrade head
```

### Check Python Version
```cmd
python --version
```

### Check Installed Packages
```cmd
python -m pip list
```

## 📝 File Structure

```
fyp_backend/
├── setup.bat              # Run this first (setup everything)
├── run.bat                # Run this to start server
├── activate_env.bat       # Activate virtual environment
├── install_requirements.bat  # Install packages only
├── main.py                # Main application file
├── requirements.txt       # Python dependencies
├── .env                   # Configuration (create this)
└── venv/                  # Virtual environment (created by setup)
```

## ✅ Verification Checklist

- [ ] Python 3.8+ installed
- [ ] Virtual environment created (`venv` folder exists)
- [ ] Packages installed (run `python -m pip list` to check)
- [ ] `.env` file created with correct settings
- [ ] Database migrations run (`alembic upgrade head`)
- [ ] Server starts without errors (`python main.py`)

## 🎯 Next Steps

1. Start the backend: `run.bat` or `python main.py`
2. Start your Node.js backend (if using authentication)
3. Start your React frontend
4. Navigate to `http://localhost:3000/chat`

---

**Need Help?** Check the main README.md or CHATBOT_SETUP_GUIDE.md

