# Authentication System Setup

## Files Created

### Core Files
1. **src/utils/jwt.js** - JWT token generation and verification utilities
2. **src/validations/authValidation.js** - Zod validation schemas for all auth endpoints
3. **src/middleware/authMiddleware.js** - Authentication and authorization middleware
4. **src/controllers/authController.js** - All authentication controller functions
5. **src/routes/auth.js** - Authentication route definitions

### Updated Files
- **src/app.js** - Added auth routes
- **package.json** - Fixed Zod version to 3.22.4
- **.env.example** - Added JWT configuration variables

## Environment Variables

Add these to your `.env` file:

```env
# JWT Configuration
JWT_SECRET=yourSecretKey
JWT_REFRESH_SECRET=yourRefreshSecretKey
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
```

**Generate secure secrets:**
```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Run this twice to get two different secrets for JWT_SECRET and JWT_REFRESH_SECRET.

## Installation

### Step 1: Install Dependencies
```powershell
cd C:\Users\family\Desktop\IT-Catalyst\backend
cmd /c npm install
```

This will install/update Zod to the correct version (3.22.4).

### Step 2: Update .env File
1. Copy `.env.example` to `.env` (if not already done)
2. Add JWT secrets:
   ```env
   JWT_SECRET=your_generated_secret_here
   JWT_REFRESH_SECRET=your_other_generated_secret_here
   JWT_ACCESS_EXPIRY=15m
   JWT_REFRESH_EXPIRY=7d
   ```

### Step 3: Start Server
```powershell
cmd /c npm run dev
```

## API Endpoints Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/refresh` | Refresh access token | No |
| POST | `/api/auth/logout` | Logout user | No |
| POST | `/api/auth/forgot` | Request password reset | No |
| POST | `/api/auth/reset` | Reset password | No |
| GET | `/api/auth/me` | Get current user | Yes |

## Quick Test

### 1. Register a User
```powershell
$body = @{
    name = "Test User"
    email = "test@example.com"
    password = "Test123!"
    role = "candidate"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

### 2. Login
```powershell
$body = @{
    email = "test@example.com"
    password = "Test123!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

$token = $response.data.accessToken
```

### 3. Access Protected Route
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" `
    -Method GET `
    -Headers $headers
```

## Features

✅ JWT access tokens (15 minutes expiry)
✅ JWT refresh tokens (7 days expiry)
✅ Password hashing with bcryptjs
✅ Zod input validation
✅ Role-based access control
✅ Token verification middleware
✅ Automatic profile creation (employer/candidate)
✅ Password strength validation
✅ Secure error messages

## Security Notes

1. **Refresh Token Storage:** Currently in-memory. For production, use Redis or database.
2. **Password Reset:** Stubbed for now. Implement email service.
3. **HTTPS:** Always use HTTPS in production.
4. **Secrets:** Use strong, random secrets (64+ bytes).
5. **Token Expiry:** Access tokens expire quickly (15min) for security.

## Next Steps

1. Test all endpoints using the examples in `AUTH_TESTING.md`
2. Implement email service for password reset
3. Add refresh token storage in database/Redis
4. Add rate limiting for auth endpoints
5. Implement 2FA if needed

