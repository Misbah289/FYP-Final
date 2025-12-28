# FastAPI Chatbot Backend

A complete FastAPI chatbot backend that integrates with your existing React frontend and Sequelize database.

## Features

- ✅ RESTful API endpoints for chat functionality
- ✅ WebSocket support for real-time chat
- ✅ JWT authentication compatible with existing Node.js backend
- ✅ User isolation - users can only access their own conversations
- ✅ Message persistence in PostgreSQL database
- ✅ AI integration ready (OpenAI support included)
- ✅ Rate limiting for API protection
- ✅ Comprehensive error handling
- ✅ Database migrations with Alembic

## Project Structure

```
fyp_backend/
├── alembic/                 # Database migrations
│   ├── versions/           # Migration files
│   ├── env.py             # Alembic environment
│   └── script.py.mako     # Migration template
├── routers/                # API route handlers
│   ├── chat.py            # Chat REST endpoints
│   └── websocket.py       # WebSocket endpoint
├── config.py              # Configuration settings
├── database.py            # Database connection
├── models.py              # SQLAlchemy models
├── schemas.py             # Pydantic schemas
├── auth.py                # JWT authentication
├── ai_service.py          # AI service integration
├── rate_limiter.py        # Rate limiting
├── main.py                # FastAPI application
└── requirements.txt       # Python dependencies
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd fyp_backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in the `fyp_backend` directory:

```env
# Database Configuration
DB_NAME=it_catalyst_dev
DB_USER=postgres
DB_PASS=root
DB_HOST=localhost
DB_PORT=5432

# JWT Configuration (MUST match your Node.js backend)
JWT_SECRET=default-secret-key-change-in-production
JWT_ACCESS_EXPIRY=15m

# OpenAI Configuration (optional)
OPENAI_API_KEY=your_openai_api_key_here

# Server Configuration
ENVIRONMENT=development
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Rate Limiting
RATE_LIMIT_PER_MINUTE=60
```

**Important**: The `JWT_SECRET` must match the secret used in your Node.js backend for authentication to work.

### 3. Run Database Migrations

```bash
cd fyp_backend
alembic upgrade head
```

This will create the `conversations` and `messages` tables in your existing database.

### 4. Start the Server

```bash
cd fyp_backend
python main.py
```

Or using uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

## API Endpoints

### REST Endpoints

#### Send Message
```
POST /api/chat/send
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "message": "Hello, how can you help me?",
  "conversation_id": 1  // Optional
}
```

#### Get Conversation History
```
GET /api/chat/history/{conversation_id}
Authorization: Bearer <jwt_token>
```

#### Get All Conversations
```
GET /api/chat/conversations?skip=0&limit=20
Authorization: Bearer <jwt_token>
```

#### Create Conversation
```
POST /api/chat/conversations
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "New Conversation"  // Optional
}
```

#### Delete Conversation
```
DELETE /api/chat/conversations/{conversation_id}
Authorization: Bearer <jwt_token>
```

### WebSocket Endpoint

```
WS /api/ws?token=<jwt_token>
```

**Message Format:**
```json
{
  "type": "message",
  "content": "Hello!",
  "conversation_id": 1  // Optional
}
```

**Response Format:**
```json
{
  "type": "message",
  "role": "assistant",
  "content": "Hello! How can I help you?",
  "conversation_id": 1,
  "message_id": 123,
  "created_at": "2024-01-01T12:00:00"
}
```

## Database Models

### Conversation
- `id` (Integer, Primary Key)
- `user_id` (Integer, Foreign Key → users.id)
- `title` (String, Optional)
- `created_at` (DateTime)
- `updated_at` (DateTime)

### Message
- `id` (Integer, Primary Key)
- `conversation_id` (Integer, Foreign Key → conversations.id)
- `role` (String: 'user' or 'assistant')
- `content` (Text)
- `created_at` (DateTime)

## Authentication

The backend uses JWT tokens that are compatible with your existing Node.js authentication system. Tokens must be included in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

The JWT payload should contain:
- `userId`: User ID
- `email`: User email
- `role`: User role (admin/employer/candidate)

## AI Integration

The backend includes OpenAI integration. To enable AI responses:

1. Set `OPENAI_API_KEY` in your `.env` file
2. The AI service will automatically use OpenAI GPT-3.5-turbo

To use a different AI provider, modify `ai_service.py`.

## Rate Limiting

Rate limiting is configured per user (by user ID). Default limit is 60 requests per minute. Adjust in `.env`:

```
RATE_LIMIT_PER_MINUTE=60
```

## CORS Configuration

CORS is configured to allow requests from your React frontend. Update `CORS_ORIGINS` in `.env` if needed.

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error message here"
}
```

## Testing

### Using curl

```bash
# Send a message
curl -X POST http://localhost:8000/api/chat/send \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello!"}'

# Get conversations
curl http://localhost:8000/api/chat/conversations \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Python

```python
import requests

token = "YOUR_JWT_TOKEN"
headers = {"Authorization": f"Bearer {token}"}

# Send message
response = requests.post(
    "http://localhost:8000/api/chat/send",
    headers=headers,
    json={"message": "Hello!"}
)
print(response.json())
```

## Integration with React Frontend

### Example: Sending a message

```javascript
const sendMessage = async (message, conversationId = null) => {
  const token = localStorage.getItem('accessToken'); // From your auth system
  
  const response = await fetch('http://localhost:8000/api/chat/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message,
      conversation_id: conversationId
    })
  });
  
  return await response.json();
};
```

### Example: WebSocket connection

```javascript
const token = localStorage.getItem('accessToken');
const ws = new WebSocket(`ws://localhost:8000/api/ws?token=${token}`);

ws.onopen = () => {
  console.log('Connected to chat');
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received:', data);
};

// Send a message
ws.send(JSON.stringify({
  type: 'message',
  content: 'Hello!',
  conversation_id: 1
}));
```

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure database `it_catalyst_dev` exists

### Authentication Issues
- Verify `JWT_SECRET` matches your Node.js backend
- Check token format: `Bearer <token>`
- Ensure token hasn't expired

### Migration Issues
- Run `alembic upgrade head` to apply migrations
- Check database permissions
- Verify foreign key constraints (users table must exist)

## Production Deployment

For production:

1. Set strong `JWT_SECRET` in environment variables
2. Use environment-specific database credentials
3. Configure proper CORS origins
4. Use a production WSGI server (e.g., Gunicorn with Uvicorn workers)
5. Set up proper logging
6. Consider using Redis for rate limiting instead of in-memory

## License

This project is part of your FYP chatbot system.

