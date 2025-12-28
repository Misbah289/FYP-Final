# Next Steps - PostgreSQL Setup

## Current Status
- ❌ PostgreSQL is **NOT installed** yet

## Step-by-Step Instructions

### Step 1: Install PostgreSQL

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download the latest version (PostgreSQL 14, 15, or 16)

2. **Run the Installer:**
   - Double-click the downloaded `.exe` file
   - Follow the installation wizard

3. **IMPORTANT Settings During Installation:**
   - **Password for `postgres` user**: `root` ⚠️ (Must match your project config)
   - **Port**: `5432` (default - keep it)
   - ✅ Select "PostgreSQL Server"
   - ✅ Select "Command Line Tools"
   - ✅ Select "pgAdmin 4" (optional but recommended)

4. **Complete Installation:**
   - Wait for installation to finish
   - Click "Finish"

### Step 2: Verify PostgreSQL is Running

After installation, PostgreSQL should start automatically. Verify:

```powershell
Get-Service | Where-Object {$_.DisplayName -like "*PostgreSQL*"}
```

You should see a service with Status = "Running"

**If not running:**
- Open Services (Win + R → `services.msc`)
- Find PostgreSQL service
- Right-click → "Start"

### Step 3: Run Database Setup Script

Once PostgreSQL is installed and running, execute:

```powershell
cd "C:\Users\Modern Computers\Desktop\FYP FINAL"
.\setup_database.ps1
```

This script will:
- ✅ Check if PostgreSQL is running
- ✅ Create required databases (`it_catalyst_dev` and `IT-Catalyst`)
- ✅ Verify connection

### Step 4: Run Database Migrations

After the setup script completes successfully:

```powershell
cd "C:\Users\Modern Computers\Desktop\FYP FINAL\Database"
npm run migrate
```

This will create all the necessary database tables.

### Step 5: (Optional) Seed Initial Data

```powershell
cd "C:\Users\Modern Computers\Desktop\FYP FINAL\Database"
npm run seed
```

### Step 6: Restart Your Backend Services

After database is set up, restart your backend services:

1. **Node.js Backend** (should reconnect automatically)
2. **Python Backend** (should reconnect automatically)

## Quick Verification

Test database connection:

```powershell
cd "C:\Users\Modern Computers\Desktop\FYP FINAL\Database"
node -e "require('dotenv').config(); const { Sequelize } = require('sequelize'); const sequelize = new Sequelize('it_catalyst_dev', 'postgres', 'root', { host: 'localhost', port: 5432, dialect: 'postgres' }); sequelize.authenticate().then(() => console.log('✅ Connected!')).catch(err => console.error('❌ Error:', err.message));"
```

Expected output: `✅ Connected!`

## Troubleshooting

### "Service not found"
- PostgreSQL is not installed yet
- Install PostgreSQL first (Step 1)

### "Connection refused"
- PostgreSQL service is not running
- Start it from Services (services.msc)

### "Password authentication failed"
- Password is incorrect
- Should be: `root`
- Or update your `.env` files to match your PostgreSQL password

### "Database does not exist"
- Run `.\setup_database.ps1` to create databases

## Summary Checklist

- [ ] Install PostgreSQL
- [ ] Set password to `root` during installation
- [ ] Verify PostgreSQL service is running
- [ ] Run `.\setup_database.ps1`
- [ ] Run `npm run migrate` in Database folder
- [ ] (Optional) Run `npm run seed`
- [ ] Verify connection with test command
- [ ] Restart backend services

---

**Need Help?** Check `POSTGRESQL_INSTALLATION_GUIDE.md` for detailed instructions.

