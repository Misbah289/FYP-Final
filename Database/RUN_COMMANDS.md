# Step-by-Step Commands to Run Migrations and Seeders

## Prerequisites
1. PostgreSQL is running
2. Database `it_catalyst_dev` exists
3. `.env` file is configured with correct database credentials
4. Dependencies are installed (`npm install`)

## Step 1: Navigate to Backend Folder

**In PowerShell:**
```powershell
cd C:\Users\family\Desktop\IT-Catalyst\backend
```

**In Command Prompt:**
```cmd
cd C:\Users\family\Desktop\IT-Catalyst\backend
```

## Step 2: Verify Database Connection

Make sure your `.env` file has:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=it_catalyst_dev
DB_USER=postgres
DB_PASS=your_postgres_password
```

## Step 3: Update config.json (if needed)

Edit `src/config/config.json` and make sure the password matches your PostgreSQL password in all environments (development, test, production).

## Step 4: Run Migrations

This will create all database tables.

**In PowerShell:**
```powershell
cmd /c npm run migrate
```

**In Command Prompt:**
```cmd
npm run migrate
```

**Expected Output:**
```
Sequelize CLI [Node: X.X.X]

Loaded configuration file "src\config\config.json".
Using environment "development".
== 20240101000001-create-roles: migrating =======
== 20240101000001-create-roles: migrated (0.XXXs)
== 20240101000002-create-users: migrating =======
== 20240101000002-create-users: migrated (0.XXXs)
...
```

## Step 5: Run Seeders

This will populate the database with initial data (roles, admin user, sample data).

**In PowerShell:**
```powershell
cmd /c npm run seed
```

**In Command Prompt:**
```cmd
npm run seed
```

**Expected Output:**
```
Sequelize CLI [Node: X.X.X]

Loaded configuration file "src\config\config.json".
Using environment "development".
== 20240101000001-seed-roles: migrating =======
== 20240101000001-seed-roles: migrated (0.XXXs)
== 20240101000002-seed-sample-data: migrating =======
== 20240101000002-seed-sample-data: migrated (0.XXXs)
```

## Step 6: Verify in pgAdmin

1. Open pgAdmin
2. Connect to your PostgreSQL server
3. Navigate to Databases → it_catalyst_dev → Schemas → public → Tables
4. You should see these tables:
   - roles
   - users
   - employer_profiles
   - candidate_profiles
   - jobs
   - applications
   - payments

5. Check the data:
   - **roles** table should have 3 rows (admin, employer, candidate)
   - **users** table should have 3 rows:
     - admin@example.com (password: Admin@123)
     - employer@example.com (password: Employer@123)
     - candidate@example.com (password: Candidate@123)
   - **employer_profiles** should have 1 row
   - **candidate_profiles** should have 1 row
   - **jobs** should have 1 row

## Step 7: Test the Server

Start the development server:

**In PowerShell:**
```powershell
cmd /c npm run dev
```

**In Command Prompt:**
```cmd
npm run dev
```

You should see:
```
✅ Database connection established successfully
🚀 Server is running on port 5000
📍 Environment: development
```

## Troubleshooting

### Error: "password authentication failed"
- Check your PostgreSQL password in `.env` and `config.json`
- Make sure they match

### Error: "database does not exist"
- Create the database `it_catalyst_dev` in pgAdmin
- Or run: `CREATE DATABASE it_catalyst_dev;` in PostgreSQL

### Error: "relation already exists"
- The tables already exist
- Run `cmd /c npm run migrate:undo:all` to undo all migrations
- Then run `cmd /c npm run migrate` again

### Error: "duplicate key value"
- The seed data already exists
- Run `cmd /c npm run seed:undo:all` to undo all seeders
- Then run `cmd /c npm run seed` again

## Undo Commands (if needed)

### Undo last migration
```powershell
cmd /c npm run migrate:undo
```

### Undo all migrations
```powershell
cmd /c npm run migrate:undo:all
```

### Undo last seeder
```powershell
cmd /c npm run seed:undo
```

### Undo all seeders
```powershell
cmd /c npm run seed:undo:all
```

