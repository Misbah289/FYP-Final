# Registration Endpoint - Debugging & Fixes

## 🔧 Issues Fixed

### 1. **Improved Error Handling**
- Added detailed error logging with `[REGISTER]` prefix
- Specific error handling for Sequelize validation errors
- Better error messages for different error types
- Stack traces in development mode

### 2. **Role Validation**
- Validates role before creating user
- Checks if role exists in roles table (optional check)
- Clear error message for invalid roles

### 3. **Password Hashing**
- Explicit error handling for password hashing
- Confirms password is hashed before saving

### 4. **Database Error Handling**
- Handles SequelizeValidationError (400)
- Handles SequelizeUniqueConstraintError (409)
- Handles SequelizeDatabaseError (500)
- Generic error fallback

### 5. **Startup Role Creation**
- Created `src/utils/ensureRoles.js` to auto-create roles at startup
- Roles (admin, employer, candidate) are created if missing
- Called automatically when server starts

## 📋 Registration Flow

1. **Validate Input** → Check required fields
2. **Validate Role** → Ensure role is valid (admin/employer/candidate)
3. **Check Role in DB** → Verify role exists in roles table (optional)
4. **Check Existing User** → Prevent duplicate emails
5. **Hash Password** → Secure password with bcrypt
6. **Create User** → Save to database
7. **Create Profile** → Create EmployerProfile or CandidateProfile
8. **Generate Tokens** → Create JWT access & refresh tokens
9. **Return Response** → 201 with user data and tokens

## 🧪 Testing Registration

### Success Case (201 Created)

**Request:**
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "role": "candidate"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 4,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "candidate",
      "status": "active"
    }
  }
}
```

### Error Cases

#### 400 - Missing Fields
```json
{
  "success": false,
  "message": "Missing required fields: name, email, password, and role are required"
}
```

#### 400 - Invalid Role
```json
{
  "success": false,
  "message": "Invalid role. Must be one of: admin, employer, candidate"
}
```

#### 400 - Validation Error
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

#### 409 - Email Already Exists
```json
{
  "success": false,
  "message": "Email already exists"
}
```

#### 500 - Database Error
```json
{
  "success": false,
  "message": "Database error occurred",
  "error": "Detailed error message (development only)"
}
```

## 🔍 Debugging Tips

### Check Console Logs

When registration fails, check the server console for logs starting with `[REGISTER]`:

```
[REGISTER] Attempting to register user: { name: 'John Doe', email: 'john@example.com', role: 'candidate' }
[REGISTER] Password hashed successfully
[REGISTER] User created successfully: { id: 4, email: 'john@example.com', role: 'candidate' }
[REGISTER] Candidate profile created for user: 4
[REGISTER] Tokens generated successfully
[REGISTER] Registration successful for user: 4
```

### Common Issues

1. **Database Not Connected**
   - Check: `✅ Database connection established successfully`
   - Fix: Verify PostgreSQL is running and `.env` has correct credentials

2. **Roles Table Missing**
   - Check: `[ROLES] All default roles are ready`
   - Fix: Run migrations: `cmd /c npm run migrate`

3. **Users Table Missing**
   - Check: Database connection established
   - Fix: Run migrations: `cmd /c npm run migrate`

4. **Validation Errors**
   - Check: Console logs show validation error details
   - Fix: Ensure email format is valid, password meets requirements

5. **Unique Constraint**
   - Check: `[REGISTER] User already exists: email@example.com`
   - Fix: Use a different email or delete existing user

## 🚀 Testing with PowerShell

### Register User
```powershell
$body = @{
    name = "Test User"
    email = "test@example.com"
    password = "Password123!"
    role = "candidate"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
        -Method POST `
        -Body $body `
        -ContentType "application/json"
    
    Write-Host "✅ Registration successful!"
    $response | ConvertTo-Json -Depth 10
} catch {
    Write-Host "❌ Registration failed!"
    $_.Exception.Response | Format-List
    $_.ErrorDetails.Message
}
```

### Test Login
```powershell
$body = @{
    email = "test@example.com"
    password = "Password123!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

$response | ConvertTo-Json
```

## ✅ Verification Checklist

- [ ] Server starts without errors
- [ ] Database connection established
- [ ] Roles are created/verified at startup
- [ ] Registration endpoint returns 201 for valid input
- [ ] Registration endpoint returns 409 for duplicate email
- [ ] Registration endpoint returns 400 for invalid input
- [ ] Login endpoint returns 200 with tokens
- [ ] User profile (EmployerProfile/CandidateProfile) is created
- [ ] Console logs show detailed registration process
- [ ] Error messages are clear and helpful

## 📝 Notes

- User model uses `role` as a string field, not a foreign key
- Roles table is maintained for data consistency but not required for User creation
- Profile creation failure doesn't prevent user registration (logged as warning)
- All errors are logged with detailed information for debugging

