/**
 * Chat API Service
 * Handles all communication with the chatbot backend
 */

const API_BASE_URL = process.env.REACT_APP_PYTHON_API_URL || 'http://localhost:8000/api';

/**
 * Get JWT token from localStorage
 * For demo mode: If no token exists, we'll need to authenticate with Node.js backend
 * or use a demo token generator for testing
 */
const getToken = () => {
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  
  // Check for token from Node.js backend
  if (userData.token || userData.accessToken) {
    return userData.token || userData.accessToken;
  }
  
  // For demo/testing: If user exists but no token, they need to login via Node.js backend
  // The chat requires JWT authentication from the Node.js backend
  if (userData.email) {
    console.warn('No JWT token found. Please login via the Node.js backend to use the chat feature.');
    return null;
  }
  
  return null;
};

/**
 * Get authorization headers
 */
const getAuthHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

/**
 * Send a chat message
 */
export const sendMessage = async (message, conversationId = null) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/send`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        message,
        conversation_id: conversationId,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to send message');
    }

    return await response.json();
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * Get conversation history
 */
export const getConversationHistory = async (conversationId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/history/${conversationId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch conversation history');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching conversation history:', error);
    throw error;
  }
};

/**
 * Get all conversations for the current user
 */
export const getConversations = async (skip = 0, limit = 20) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/chat/conversations?skip=${skip}&limit=${limit}`,
      {
        method: 'GET',
        headers: getAuthHeaders(),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch conversations');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching conversations:', error);
    throw error;
  }
};

/**
 * Create a new conversation
 */
export const createConversation = async (title = null) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/conversations`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create conversation');
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating conversation:', error);
    throw error;
  }
};

/**
 * Delete a conversation
 */
export const deleteConversation = async (conversationId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/conversations/${conversationId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete conversation');
    }

    return await response.json();
  } catch (error) {
    console.error('Error deleting conversation:', error);
    throw error;
  }
};

/**
 * Create WebSocket connection for real-time chat
 */
export const createWebSocketConnection = (onMessage, onError, onClose) => {
  const token = getToken();
  if (!token) {
    throw new Error('No authentication token found');
  }

  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsHost = process.env.REACT_APP_WS_URL || 'localhost:8000';
  const wsUrl = `${wsProtocol}//${wsHost}/api/ws?token=${token}`;

  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log('WebSocket connected');
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (onMessage) onMessage(data);
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
    if (onError) onError(error);
  };

  ws.onclose = () => {
    console.log('WebSocket disconnected');
    if (onClose) onClose();
  };

  return ws;
};

/**
 * Send message via WebSocket
 */
export const sendWebSocketMessage = (ws, message, conversationId = null) => {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(
      JSON.stringify({
        type: 'message',
        content: message,
        conversation_id: conversationId,
      })
    );
  } else {
    throw new Error('WebSocket is not connected');
  }
};

