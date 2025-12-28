# PostgreSQL Sequence Fix

## Problem

The error `duplicate key value violates unique constraint "users_pkey"` with `Key (id)=(2) already exists` indicates that PostgreSQL's auto-increment sequence is out of sync with the actual data in the table.

This happens when:
- Data was inserted with specific IDs (e.g., seeders)
- The sequence wasn't updated to reflect the current max ID
- Sequelize tries to use the sequence, but it points to an ID that already exists

## Automatic Fix

The server now **automatically fixes sequences on startup**. When you restart the server, you should see:

```
✅ Database connection established successfully
[SEQUENCE] Fixing PostgreSQL sequences...
[SEQUENCE] ✅ Reset sequence for users.id
[SEQUENCE] ✅ Reset sequence for roles.id
[SEQUENCE] ✅ Reset sequence for employer_profiles.id
[SEQUENCE] ✅ Reset sequence for candidate_profiles.id
[SEQUENCE] ✅ Reset sequence for jobs.id
[SEQUENCE] ✅ Reset sequence for applications.id
[SEQUENCE] ✅ Reset sequence for payments.id
[SEQUENCE] ✅ All sequences fixed
```

## Manual Fix

If automatic fix doesn't work, run the manual script:

```powershell
cd C:\Users\family\Desktop\IT-Catalyst\backend
cmd /c npm run fix-sequences
```

Or directly:
```powershell
node scripts/fix-sequences.js
```

## What It Does

The fix resets each table's sequence to the current maximum ID + 1, ensuring the next auto-generated ID will be unique.

Example:
- If users table has max ID = 3
- Sequence will be reset to 3
- Next insert will use ID = 4

## Testing After Fix

1. **Restart the server:**
   ```powershell
   cmd /c npm run dev
   ```

2. **Check console for sequence fix messages**

3. **Try registration again in Postman:**
   ```json
   POST http://localhost:5000/api/auth/register
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "Password123!",
     "role": "candidate"
   }
   ```

4. **Expected result:** 201 Created with user data and tokens

## Prevention

The automatic fix runs on every server startup, so sequences will always be in sync. This is safe because:
- It only adjusts the sequence, never modifies data
- It's idempotent (can run multiple times safely)
- It uses PostgreSQL's built-in sequence functions

## Additional Notes

- The fix is non-destructive (doesn't delete or modify existing data)
- Sequences are table-specific and independent
- If you manually insert data with specific IDs, the sequence will be fixed on next server start

