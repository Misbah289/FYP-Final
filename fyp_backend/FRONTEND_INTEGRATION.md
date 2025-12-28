# Frontend Integration Guide

This guide shows how to integrate the FastAPI chatbot backend with your React frontend.

## API Base URL

```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

## Authentication

The backend uses JWT tokens from your existing Node.js authentication. Get the token from your auth system:

```javascript
// Get token from localStorage (after login)
const token = localStorage.getItem('accessToken'); // or however you store it

// Include in all requests
const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
};
```

## REST API Integration

### 1. Send a Message

```javascript
const sendMessage = async (message, conversationId = null) => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/chat/send`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: message,
        conversation_id: conversationId
      })
    });

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

// Usage
const result = await sendMessage('Hello, how can you help me?');
console.log(result.data.ai_message.content); // AI response
```

### 2. Get All Conversations

```javascript
const getConversations = async (skip = 0, limit = 20) => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(
      `${API_BASE_URL}/chat/conversations?skip=${skip}&limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch conversations');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching conversations:', error);
    throw error;
  }
};
```

### 3. Get Conversation History

```javascript
const getConversationHistory = async (conversationId) => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(
      `${API_BASE_URL}/chat/history/${conversationId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch conversation history');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching conversation history:', error);
    throw error;
  }
};
```

### 4. Create New Conversation

```javascript
const createConversation = async (title = null) => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/chat/conversations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: title
      })
    });

    if (!response.ok) {
      throw new Error('Failed to create conversation');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating conversation:', error);
    throw error;
  }
};
```

### 5. Delete Conversation

```javascript
const deleteConversation = async (conversationId) => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(
      `${API_BASE_URL}/chat/conversations/${conversationId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete conversation');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error deleting conversation:', error);
    throw error;
  }
};
```

## WebSocket Integration

### React Component Example

```javascript
import React, { useState, useEffect, useRef } from 'react';

const ChatComponent = ({ conversationId = null }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef(null);

  useEffect(() => {
    // Get token
    const token = localStorage.getItem('accessToken');
    if (!token) {
      console.error('No token found');
      return;
    }

    // Connect to WebSocket
    const ws = new WebSocket(`ws://localhost:8000/api/ws?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to chat');
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'message') {
        setMessages(prev => [...prev, {
          role: data.role,
          content: data.content,
          id: data.message_id,
          createdAt: data.created_at
        }]);
      } else if (data.type === 'error') {
        console.error('WebSocket error:', data.message);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    ws.onclose = () => {
      console.log('Disconnected from chat');
      setIsConnected(false);
    };

    // Cleanup
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  const sendMessage = () => {
    if (!inputMessage.trim() || !isConnected) return;

    const message = {
      type: 'message',
      content: inputMessage,
      conversation_id: conversationId
    };

    wsRef.current.send(JSON.stringify(message));
    setInputMessage('');
  };

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
      </div>
      
      <div className="chat-input">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message..."
          disabled={!isConnected}
        />
        <button onClick={sendMessage} disabled={!isConnected}>
          Send
        </button>
      </div>
      
      <div className="connection-status">
        {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
      </div>
    </div>
  );
};

export default ChatComponent;
```

## Complete Chat Service Example

Create a service file: `src/services/chatService.js`

```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ChatService {
  getAuthHeaders() {
    const token = localStorage.getItem('accessToken');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  async sendMessage(message, conversationId = null) {
    const response = await fetch(`${API_BASE_URL}/chat/send`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ message, conversation_id: conversationId })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to send message');
    }

    return response.json();
  }

  async getConversations(skip = 0, limit = 20) {
    const response = await fetch(
      `${API_BASE_URL}/chat/conversations?skip=${skip}&limit=${limit}`,
      { headers: this.getAuthHeaders() }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch conversations');
    }

    return response.json();
  }

  async getConversationHistory(conversationId) {
    const response = await fetch(
      `${API_BASE_URL}/chat/history/${conversationId}`,
      { headers: this.getAuthHeaders() }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch conversation history');
    }

    return response.json();
  }

  async createConversation(title = null) {
    const response = await fetch(`${API_BASE_URL}/chat/conversations`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ title })
    });

    if (!response.ok) {
      throw new Error('Failed to create conversation');
    }

    return response.json();
  }

  async deleteConversation(conversationId) {
    const response = await fetch(
      `${API_BASE_URL}/chat/conversations/${conversationId}`,
      {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete conversation');
    }

    return response.json();
  }

  createWebSocketConnection(conversationId = null) {
    const token = localStorage.getItem('accessToken');
    const ws = new WebSocket(
      `ws://localhost:8000/api/ws?token=${token}`
    );

    return ws;
  }
}

export default new ChatService();
```

## Error Handling

```javascript
const handleApiError = (error) => {
  if (error.response) {
    // API responded with error
    switch (error.response.status) {
      case 401:
        // Unauthorized - token expired or invalid
        // Redirect to login
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        break;
      case 403:
        // Forbidden - user doesn't have access
        alert('Access denied');
        break;
      case 429:
        // Rate limit exceeded
        alert('Too many requests. Please wait a moment.');
        break;
      default:
        alert('An error occurred. Please try again.');
    }
  } else {
    // Network error
    alert('Network error. Please check your connection.');
  }
};
```

## Environment Variables

Add to your React `.env`:

```env
REACT_APP_API_URL=http://localhost:8000/api
```

## Testing

1. Make sure the FastAPI backend is running
2. Login through your React app to get a JWT token
3. Test the API calls using the browser console or React components
4. Check the Network tab in DevTools to see API requests

## CORS

The backend is configured to accept requests from:
- `http://localhost:3000` (default React dev server)
- `http://localhost:5173` (Vite dev server)

If you're using a different port, update `CORS_ORIGINS` in the backend `.env` file.

