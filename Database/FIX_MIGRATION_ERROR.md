# Fix Migration Error: "column job_id does not exist"

## Problem
The migration fails with: `ERROR: column "job_id" referenced in foreign key constraint does not exist`

## Solution

### Step 1: Check if tests table exists partially

If the migration failed partway through, the `tests` table might exist without proper structure. Check in your database:

```sql
-- Connect to PostgreSQL
psql -U postgres -d it_catalyst_dev

-- Check if table exists
\dt tests

-- If it exists, drop it
DROP TABLE IF EXISTS tests CASCADE;
```

### Step 2: Run Migration Again

The migration file has been fixed to match the working pattern from `applications` migration:

```bash
cd Database
npm run migrate
```

## Alternative: Manual Fix Script

If you have database access issues, you can manually run this SQL:

```sql
-- Drop table if exists
DROP TABLE IF EXISTS tests CASCADE;

-- Then run migration
npm run migrate
```

## What Was Fixed

1. Changed migration to match the exact pattern from `create-applications.js` migration
2. Used `references` directly in `createTable` (not separate `addForeignKey`)
3. Added proper JSDoc type annotation
4. Matched the exact structure that works for other tables

## Verification

After migration succeeds, verify:

```sql
-- Check table structure
\d tests

-- Should show:
-- - id (primary key)
-- - job_id (foreign key to jobs.id)
-- - All other columns
```

---

**Status**: Migration file fixed ✅
**Next**: Run `npm run migrate` after ensuring tests table doesn't exist partially

