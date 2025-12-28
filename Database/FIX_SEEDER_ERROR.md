# Fixing Seeder JSONB Error

## Problem
The seeder failed when trying to insert JSONB data into the `candidate_profiles` table because JSONB columns need special handling in raw SQL inserts.

## Solution
The seeder has been fixed to use parameterized queries for JSONB columns. However, since the previous run partially succeeded, we need to undo it first.

## Steps to Fix

### Step 1: Undo the Failed Seeder
Since the seeder partially ran (roles and users were created), we need to undo it:

**In PowerShell:**
```powershell
cd C:\Users\family\Desktop\IT-Catalyst\backend
cmd /c npm run seed:undo
```

This will undo the last seeder that ran (the sample data seeder).

**Note:** If you see an error because the candidate_profile wasn't created, that's okay - the undo will still work for the parts that were created.

### Step 2: Clean Up Manually (if needed)
If the undo doesn't work completely, you can manually delete the data:

1. Open pgAdmin
2. Connect to your database
3. Run these SQL commands:

```sql
-- Delete sample data (be careful - this deletes ALL data in these tables)
DELETE FROM jobs;
DELETE FROM candidate_profiles;
DELETE FROM employer_profiles;
DELETE FROM users WHERE email IN ('employer@example.com', 'candidate@example.com');
```

Or if you want to start fresh, you can undo all seeders:

```powershell
cmd /c npm run seed:undo:all
```

### Step 3: Run the Fixed Seeder
Now run the seeder again with the fix:

**In PowerShell:**
```powershell
cmd /c npm run seed
```

This should now work correctly!

## What Was Fixed

The seeder now uses parameterized SQL queries for JSONB columns instead of trying to insert JavaScript objects directly. This ensures proper JSON serialization and prevents SQL injection.

### Before (Broken):
```javascript
education: [
  { degree: '...', institution: '...' }
]
```

### After (Fixed):
```javascript
const educationJson = JSON.stringify(educationData);
await queryInterface.sequelize.query(
  `INSERT INTO candidate_profiles (...) VALUES (..., $1::jsonb, ...)`,
  { bind: [educationJson, experienceJson] }
);
```

## Verify Success

After running the seeder, verify in pgAdmin:

1. **candidate_profiles** table should have 1 row
2. **education** column should contain valid JSONB:
   ```json
   [{"degree": "Bachelor of Science in Computer Science", ...}]
   ```
3. **experience** column should contain valid JSONB:
   ```json
   [{"title": "Full Stack Developer", ...}]
   ```

## If You Still Get Errors

1. Make sure PostgreSQL is running
2. Check that migrations ran successfully: `cmd /c npm run migrate`
3. Verify database connection in `.env` and `config.json`
4. Check that the `candidate_profiles` table exists with JSONB columns

