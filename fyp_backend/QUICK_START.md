# Quick Start Guide

## Prerequisites

- Python 3.8+
- PostgreSQL database (already set up)
- JWT token from your Node.js authentication

## Setup Steps

### 1. Install Python Dependencies

```bash
cd fyp_backend
pip install -r requirements.txt
```

### 2. Create .env File

Copy `.env.example` to `.env` and update with your settings:

```bash
# On Windows PowerShell
Copy-Item .env.example .env

# On Linux/Mac
cp .env.example .env
```

**Important**: Make sure `JWT_SECRET` matches your Node.js backend's JWT secret!

### 3. Run Database Migrations

```bash
alembic upgrade head
```

This creates the `conversations` and `messages` tables.

### 4. Start the Server

```bash
python main.py
```

Or:

```bash
uvicorn main:app --reload --port 8000
```

### 5. Test the API

Visit `http://localhost:8000/docs` for interactive API documentation.

## Getting a JWT Token

1. Login through your React frontend
2. Get the `accessToken` from localStorage or your auth response
3. Use it in API requests:

```bash
curl -X POST http://localhost:8000/api/chat/send \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello!"}'
```

## Common Issues

### "User not found" error
- Make sure you're using a valid JWT token
- Verify the token hasn't expired
- Check that `JWT_SECRET` matches your Node.js backend

### Database connection error
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure database `it_catalyst_dev` exists

### Migration errors
- Make sure the `users` table exists (from your Sequelize setup)
- Check database permissions
- Try: `alembic upgrade head --sql` to see the SQL that will run

## Next Steps

1. Integrate with your React frontend
2. Configure OpenAI API key for AI responses
3. Test WebSocket connections
4. Adjust rate limits as needed

