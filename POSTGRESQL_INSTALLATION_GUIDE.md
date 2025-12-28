# PostgreSQL Installation Guide for Windows

## Step 1: Download PostgreSQL

1. Visit: **https://www.postgresql.org/download/windows/**
2. Click **"Download the installer"**
3. Download the latest version (recommended: PostgreSQL 14, 15, or 16)

## Step 2: Install PostgreSQL

### During Installation:

1. **Welcome Screen**: Click "Next"

2. **Installation Directory**: 
   - Accept default: `C:\Program Files\PostgreSQL\[version]`
   - Click "Next"

3. **Select Components**:
   - ✅ **PostgreSQL Server** (REQUIRED)
   - ✅ **pgAdmin 4** (Recommended - GUI tool)
   - ✅ **Stack Builder** (Optional)
   - ✅ **Command Line Tools** (REQUIRED)
   - Click "Next"

4. **Data Directory**: 
   - Accept default: `C:\Program Files\PostgreSQL\[version]\data`
   - Click "Next"

5. **Password** (IMPORTANT!):
   - **Password**: `root` (to match your project configuration)
   - **Username**: `postgres` (default)
   - ⚠️ **Remember this password!**
   - Click "Next"

6. **Port**:
   - Keep default: `5432`
   - Click "Next"

7. **Locale**: 
   - Select "Default locale"
   - Click "Next"

8. **Pre-Installation Summary**: 
   - Review settings
   - Click "Next" to install

9. **Complete Installation**:
   - Wait for installation to finish
   - Uncheck "Launch Stack Builder" (optional)
   - Click "Finish"

## Step 3: Verify Installation

After installation, PostgreSQL service should start automatically. Verify:

1. Open **Services** (Win + R → `services.msc`)
2. Look for service named: `postgresql-x64-[version]`
3. Status should be **"Running"**

## Step 4: Create Database

After installation, run the setup script:

```powershell
cd "C:\Users\Modern Computers\Desktop\FYP FINAL"
.\setup_database.ps1
```

Or manually:

1. Open **pgAdmin 4** from Start Menu
2. Connect to server (password: `root`)
3. Right-click "Databases" → "Create" → "Database"
4. Name: `it_catalyst_dev`
5. Click "Save"

## Step 5: Run Database Migrations

```powershell
cd "C:\Users\Modern Computers\Desktop\FYP FINAL\Database"
npm run migrate
```

## Troubleshooting

### Service Not Starting:
- Open Services (Win + R → `services.msc`)
- Find PostgreSQL service
- Right-click → "Start"
- If it fails, check Windows Event Viewer for errors

### Can't Connect:
- Verify service is running
- Check password is `root`
- Verify port is `5432`
- Check firewall settings

### Port Already in Use:
- Another PostgreSQL instance might be running
- Check: `netstat -ano | findstr :5432`
- Stop conflicting service

## Quick Test

After installation, test connection:

```powershell
cd "C:\Users\Modern Computers\Desktop\FYP FINAL\Database"
node -e "require('dotenv').config(); const { Sequelize } = require('sequelize'); const sequelize = new Sequelize('it_catalyst_dev', 'postgres', 'root', { host: 'localhost', port: 5432, dialect: 'postgres' }); sequelize.authenticate().then(() => console.log('✅ Connected!')).catch(err => console.error('❌ Error:', err.message));"
```

Expected output: `✅ Connected!`

