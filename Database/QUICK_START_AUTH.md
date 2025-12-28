# Quick Start Guide - Authentication API

## 🚀 Running the Server

### Step 1: Navigate to Backend Folder
```powershell
cd C:\Users\family\Desktop\IT-Catalyst\backend
```

### Step 2: Start the Development Server
```powershell
cmd /c npm run dev
```

**Expected Output:**
```
✅ Database connection established successfully
🚀 Server running at http://localhost:5000
📍 Environment: development
```

**Note:** If you see a warning about default JWT secrets, that's okay for development. Add JWT secrets to your `.env` file for production.

### Step 3: Verify Server is Running
Open your browser and visit:
- `http://localhost:5000` → Should show: "✅ IT Catalyst backend is running successfully!"
- `http://localhost:5000/api/health` → Should return JSON: `{ "message": "✅ Backend is connected successfully!" }`

## 📝 Environment Variables

Create or update your `.env` file in the `backend` folder:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=it_catalyst_dev
DB_USER=postgres
DB_PASS=your_postgres_password

# JWT Configuration (optional - defaults provided)
JWT_SECRET=yourSecretKey
JWT_REFRESH_SECRET=yourRefreshSecretKey
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
```

**Note:** If JWT secrets are missing, the server will use default values (with a warning). This is fine for development but **must be changed for production**.

## 🧪 Testing Authentication Endpoints

### 1. Register a New User

#### Using PowerShell:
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

#### Using cURL (Windows):
```bash
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"John Doe\",\"email\":\"john@example.com\",\"password\":\"Password123!\",\"role\":\"candidate\"}"
```

#### Using Postman:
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

**Expected Response (201 Created):**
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

#### Using PowerShell:
```powershell
$body = @{
    email = "john@example.com"
    password = "Password123!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

# Save tokens for later use
$accessToken = $response.data.accessToken
$refreshToken = $response.data.refreshToken

$response | ConvertTo-Json
```

#### Using cURL:
```bash
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"john@example.com\",\"password\":\"Password123!\"}"
```

**Expected Response (200 OK):**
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

### 3. Access Protected Route (Get Current User)

#### Using PowerShell:
```powershell
$headers = @{
    Authorization = "Bearer $accessToken"
}

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" `
    -Method GET `
    -Headers $headers

$response | ConvertTo-Json
```

#### Using cURL:
```bash
curl -X GET http://localhost:5000/api/auth/me ^
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Expected Response (200 OK):**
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

### 4. Refresh Access Token

#### Using PowerShell:
```powershell
$body = @{
    refreshToken = $refreshToken
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/refresh" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

# Update access token
$accessToken = $response.data.accessToken

$response | ConvertTo-Json
```

#### Using cURL:
```bash
curl -X POST http://localhost:5000/api/auth/refresh ^
  -H "Content-Type: application/json" ^
  -d "{\"refreshToken\":\"YOUR_REFRESH_TOKEN\"}"
```

## 📊 HTTP Status Codes

| Status Code | Meaning | When Used |
|-------------|---------|-----------|
| 200 | OK | Successful login, get current user, refresh token |
| 201 | Created | Successful registration |
| 400 | Bad Request | Validation errors (invalid input) |
| 401 | Unauthorized | Invalid credentials, missing/invalid token |
| 403 | Forbidden | Insufficient permissions, inactive account |
| 404 | Not Found | Route not found |
| 409 | Conflict | User already exists (registration) |
| 500 | Internal Server Error | Server errors |

## 🔒 Password Requirements

- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%*?&)

## 👤 Role Options

- `candidate` - Job seeker (creates CandidateProfile)
- `employer` - Company/employer (creates EmployerProfile)
- `admin` - Administrator (created via seeder only)

## 🎯 Common Errors

### 400 - Validation Error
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

### 401 - Invalid Credentials
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### 401 - Missing Token
```json
{
  "success": false,
  "message": "No token provided or invalid format. Use: Bearer <token>"
}
```

### 409 - User Already Exists
```json
{
  "success": false,
  "message": "User with this email already exists"
}
```

## 🔗 Frontend Integration

Your React frontend at `http://localhost:3000` can now make requests:

```javascript
// Example: Login from React
const login = async (email, password) => {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  
  if (data.success) {
    // Store tokens
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    return data.data.user;
  }
  
  throw new Error(data.message);
};

// Example: Protected API call
const getCurrentUser = async () => {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch('http://localhost:5000/api/auth/me', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  return response.json();
};
```

## ✅ Checklist

- [ ] Server runs without errors
- [ ] Database connection established
- [ ] Can register new users
- [ ] Can login and receive tokens
- [ ] Can access protected routes with token
- [ ] Frontend can connect without CORS errors
- [ ] All endpoints return correct HTTP status codes

## 🆘 Troubleshooting

### Server won't start
- Check if PostgreSQL is running
- Verify database credentials in `.env`
- Ensure port 5000 is not in use

### CORS errors
- Verify CORS is configured for `http://localhost:3000`
- Check that frontend is making requests to correct URL

### Authentication fails
- Verify JWT secrets are set (or using defaults)
- Check token format: `Bearer <token>`
- Ensure token hasn't expired (15 minutes for access token)

### Database errors
- Ensure database `it_catalyst_dev` exists
- Run migrations: `cmd /c npm run migrate`
- Run seeders: `cmd /c npm run seed`

