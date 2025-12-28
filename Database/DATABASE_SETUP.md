# Database Setup Guide

## Issue: Database Connection Failed

Agar aapko "Database error while checking user" error aa raha hai, to yeh steps follow karo:

## Step 1: PostgreSQL Service Start Karo

### Windows PowerShell se:
```powershell
# PostgreSQL service check karo
Get-Service -Name "*postgres*"

# Agar service stopped hai, to start karo
Start-Service postgresql-x64-14
# Ya phir apni PostgreSQL version ke according service name use karo
```

### Ya phir Services app se:
1. Windows + R press karo
2. `services.msc` type karo
3. PostgreSQL service dhoondho
4. Right-click karke "Start" karo

## Step 2: Database Create Karo

`.env` file mein database name `IT-Catalyst` hai. Database create karo:

```sql
-- PostgreSQL command line se ya pgAdmin se:
CREATE DATABASE "IT-Catalyst";
```

### Ya phir psql se:
```bash
psql -U postgres
CREATE DATABASE "IT-Catalyst";
\q
```

## Step 3: Verify Database Connection

Database folder mein yeh command run karo:
```powershell
cd "C:\Users\dell\Downloads\Final FYP main\Final FYP\Database"
node -e "require('dotenv').config(); const { Sequelize } = require('sequelize'); const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, { host: process.env.DB_HOST, port: process.env.DB_PORT, dialect: 'postgres' }); sequelize.authenticate().then(() => console.log('✅ Connected!')).catch(err => console.error('❌ Error:', err.message));"
```

## Step 4: Run Migrations

Database create hone ke baad migrations run karo:
```powershell
cd "C:\Users\dell\Downloads\Final FYP main\Final FYP\Database"
npm run migrate
```

## Step 5: Seed Roles (Optional)

Default roles create karo:
```powershell
npm run seed
```

## Current .env Configuration

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=IT-Catalyst
DB_USER=postgres
DB_PASS=root
```

## Troubleshooting

1. **PostgreSQL service running nahi hai:**
   - Services app se start karo
   - Ya phir PostgreSQL installation check karo

2. **Database exists nahi karta:**
   - Database manually create karo (Step 2)

3. **Wrong password:**
   - `.env` file mein correct password set karo

4. **Port already in use:**
   - Check karo ke koi aur service port 5432 use to nahi kar rahi

## Quick Test

Backend server restart karo aur console mein database connection message check karo:
```
✅ Database connection established successfully
```

Agar yeh message nahi aata, to database connection issue hai.

