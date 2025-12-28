# How to Run Backend Services

## Quick Start (Easiest Method)

### Option 1: Using Batch Scripts (Recommended)

1. **Start All Services:**
   - Double-click `START_ALL_SERVICES.bat` in the `Database` folder
   - This will start both services in separate windows

2. **Stop All Services:**
   - Double-click `STOP_ALL_SERVICES.bat` in the `Database` folder
   - Or simply close the service windows

---

## Manual Method

### Prerequisites

1. **Node.js** must be installed (check: `node --version`)
2. **Python** must be installed (check: `python --version`)
3. **PostgreSQL** must be running

### Step-by-Step Instructions

#### 1. Start Database Backend (Node.js - Port 5000)

Open a **new terminal/command prompt** and run:

```bash
cd "C:\Users\dell\Downloads\Final FYP main\Final FYP\Database"
node server.js
```

**Expected Output:**
```
Server running on port 5000
Database connected successfully
```

**Health Check:**
- Open browser: http://localhost:5000/health
- Should return: `{"status":"ok"}`

---

#### 2. Start Resume Parser (Python - Port 8001)

Open a **new terminal/command prompt** and run:

```bash
cd "C:\Users\dell\Downloads\Final FYP main\Final FYP\fyp_backend\resume_parser"
python main.py
```

**Expected Output:**
```
INFO:     Started server process
INFO:     Uvicorn running on http://0.0.0.0:8001
```

**Health Check:**
- Open browser: http://localhost:8001/health
- Should return: `{"status":"healthy","service":"resume-parser"}`

---

## Service Ports

| Service | Port | URL |
|---------|------|-----|
| Database Backend | 5000 | http://localhost:5000 |
| Resume Parser | 8001 | http://localhost:8001 |

---

## Troubleshooting

### Port Already in Use Error

If you see `EADDRINUSE: address already in use :::5000`:

**Windows PowerShell:**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Stop the process (replace PID with actual process ID)
taskkill /F /PID <PID>
```

**Or use the batch script:**
- Run `STOP_ALL_SERVICES.bat` first
- Then run `START_ALL_SERVICES.bat`

---

### Database Connection Error

If you see database connection errors:

1. **Check PostgreSQL is running:**
   ```powershell
   # Check PostgreSQL service
   Get-Service -Name postgresql*
   ```

2. **Start PostgreSQL if not running:**
   ```powershell
   # Start PostgreSQL service
   Start-Service postgresql-x64-<version>
   ```

3. **Verify database exists:**
   - Database name: `IT-Catalyst`
   - Check `.env` file in `Database` folder for correct credentials

---

### Python Module Not Found

If you see `ModuleNotFoundError`:

```bash
cd "C:\Users\dell\Downloads\Final FYP main\Final FYP\fyp_backend\resume_parser"
pip install -r requirements.txt
```

---

## Verification

After starting both services, verify they're running:

**PowerShell:**
```powershell
# Check Database Backend
Invoke-WebRequest -Uri http://localhost:5000/health -UseBasicParsing

# Check Resume Parser
Invoke-WebRequest -Uri http://localhost:8001/health -UseBasicParsing
```

Both should return `200 OK` status.

---

## Notes

- **Keep both terminal windows open** while services are running
- **Don't close the terminal windows** - closing them will stop the services
- Use `Ctrl+C` in the terminal to stop a service gracefully
- For production, consider using PM2 (Node.js) or systemd (Linux) to manage services

---

## Quick Reference Commands

### Start Services
```bash
# Database Backend
cd Database && node server.js

# Resume Parser
cd fyp_backend\resume_parser && python main.py
```

### Stop Services
- Press `Ctrl+C` in each terminal window
- Or run `STOP_ALL_SERVICES.bat`

### Check Status
- Database: http://localhost:5000/health
- Parser: http://localhost:8001/health

