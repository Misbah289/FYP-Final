# Authentication System Testing Guide

## Overview
Complete JWT-based authentication system with access tokens (15min) and refresh tokens (7 days).

## Environment Variables

Add these to your `.env` file:

```env
# JWT Configuration
JWT_SECRET=yourSecretKey
JWT_REFRESH_SECRET=yourRefreshSecretKey
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
```

**Important:** Use strong, random secrets in production. Generate them using:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## API Endpoints

### 1. Register User
**POST** `/api/auth/register`

**Request Body:**
```json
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

### 2. Login
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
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

### 3. Refresh Token
**POST** `/api/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 4. Logout
**POST** `/api/auth/logout`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### 5. Forgot Password (Stub)
**POST** `/api/auth/forgot`

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "If an account with that email exists, a password reset link has been sent.",
  "resetToken": "reset_1234567890_abc123"
}
```

### 6. Reset Password (Stub)
**POST** `/api/auth/reset`

**Request Body:**
```json
{
  "token": "reset_1234567890_abc123",
  "password": "NewPassword123!"
}
```

### 7. Get Current User
**GET** `/api/auth/me`

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 4,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "candidate",
      "status": "active",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "candidateProfile": {
        "id": 2,
        "userId": 4,
        "skills": null,
        "education": [],
        "experience": []
      }
    }
  }
}
```

## Testing with PowerShell (Windows)

### Step 1: Start the Server
```powershell
cd C:\Users\family\Desktop\IT-Catalyst\backend
cmd /c npm run dev
```

### Step 2: Register a New User

```powershell
$body = @{
    name = "John Doe"
    email = "john@example.com"
    password = "Password123!"
    role = "candidate"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

$response | ConvertTo-Json
```

**Save the tokens:**
```powershell
$accessToken = $response.data.accessToken
$refreshToken = $response.data.refreshToken
```

### Step 3: Login

```powershell
$body = @{
    email = "john@example.com"
    password = "Password123!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

$response | ConvertTo-Json
```

### Step 4: Access Protected Route

```powershell
$headers = @{
    Authorization = "Bearer $accessToken"
}

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" `
    -Method GET `
    -Headers $headers

$response | ConvertTo-Json
```

### Step 5: Refresh Token

```powershell
$body = @{
    refreshToken = $refreshToken
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/refresh" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

$response | ConvertTo-Json

# Update access token
$accessToken = $response.data.accessToken
```

### Step 6: Logout

```powershell
$body = @{
    refreshToken = $refreshToken
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/logout" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

$response | ConvertTo-Json
```

## Testing with cURL (Windows)

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"John Doe\",\"email\":\"john@example.com\",\"password\":\"Password123!\",\"role\":\"candidate\"}"
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"john@example.com\",\"password\":\"Password123!\"}"
```

### Get Current User (Protected)
```bash
curl -X GET http://localhost:5000/api/auth/me ^
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Refresh Token
```bash
curl -X POST http://localhost:5000/api/auth/refresh ^
  -H "Content-Type: application/json" ^
  -d "{\"refreshToken\":\"YOUR_REFRESH_TOKEN\"}"
```

## Testing with Postman

### 1. Register Request
- **Method:** POST
- **URL:** `http://localhost:5000/api/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "role": "candidate"
}
```

### 2. Login Request
- **Method:** POST
- **URL:** `http://localhost:5000/api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "email": "john@example.com",
  "password": "Password123!"
}
```

### 3. Get Current User (Protected)
- **Method:** GET
- **URL:** `http://localhost:5000/api/auth/me`
- **Headers:** 
  - `Content-Type: application/json`
  - `Authorization: Bearer YOUR_ACCESS_TOKEN`

### 4. Refresh Token
- **Method:** POST
- **URL:** `http://localhost:5000/api/auth/refresh`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

## Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

## Role Options

- `candidate` - Job seeker
- `employer` - Company/employer
- `admin` - Administrator (created via seeder only)

## Error Responses

### Validation Error (400)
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

### Unauthorized (401)
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### Forbidden (403)
```json
{
  "success": false,
  "message": "Access denied. Required role: admin"
}
```

## Middleware Usage

### Protect a Route
```javascript
const { verifyToken } = require('./middleware/authMiddleware');

router.get('/protected', verifyToken, (req, res) => {
  res.json({ user: req.user });
});
```

### Require Specific Role
```javascript
const { verifyToken, requireRole } = require('./middleware/authMiddleware');

router.get('/admin-only', 
  verifyToken, 
  requireRole('admin'), 
  (req, res) => {
    res.json({ message: 'Admin access granted' });
  }
);
```

### Require Multiple Roles
```javascript
router.get('/employer-or-admin', 
  verifyToken, 
  requireRole('admin', 'employer'), 
  (req, res) => {
    res.json({ message: 'Access granted' });
  }
);
```

## Notes

1. **Refresh Token Storage:** Currently using in-memory Set. In production, use Redis or database.
2. **Password Reset:** Currently stubbed. Implement email service for production.
3. **Token Expiry:** Access tokens expire in 15 minutes, refresh tokens in 7 days.
4. **Security:** Always use HTTPS in production.

