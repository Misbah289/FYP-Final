import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaPaperPlane,
  FaRobot,
  FaUser,
  FaTrash,
  FaPlus,
  FaSpinner,
  FaExclamationCircle,
} from 'react-icons/fa';
import {
  sendMessage,
  getConversationHistory,
  getConversations,
  createConversation,
  deleteConversation,
  createWebSocketConnection,
  sendWebSocketMessage,
} from '../../services/chatService';

const ChatPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const [useWebSocket, setUseWebSocket] = useState(false);
  const [ws, setWs] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Check authentication
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    if (!userData || !userData.email || (!userData.token && !userData.accessToken)) {
      setError('Please login to use the chat assistant');
      return;
    }
    setUser(userData);
  }, [navigate]);

  // Load conversations on mount
  useEffect(() => {
    if (user) {
      loadConversations();
    }
  }, [user]);

  // Load messages when conversation changes
  useEffect(() => {
    if (currentConversation) {
      loadMessages(currentConversation.id);
    } else {
      setMessages([]);
    }
  }, [currentConversation]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // WebSocket connection
  useEffect(() => {
    if (useWebSocket && user && !ws) {
      try {
        const websocket = createWebSocketConnection(
          handleWebSocketMessage,
          handleWebSocketError,
          handleWebSocketClose
        );
        setWs(websocket);
      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        setUseWebSocket(false);
        setError('WebSocket connection failed. Using REST API instead.');
      }
    }

    return () => {
      if (ws) {
        ws.close();
        setWs(null);
      }
    };
  }, [useWebSocket, user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const data = await getConversations();
      setConversations(data);
    } catch (error) {
      setError('Failed to load conversations');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      setIsLoading(true);
      const data = await getConversationHistory(conversationId);
      setMessages(data.messages || []);
    } catch (error) {
      setError('Failed to load messages');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewConversation = async () => {
    try {
      const newConv = await createConversation();
      setConversations([newConv, ...conversations]);
      setCurrentConversation(newConv);
      setMessages([]);
    } catch (error) {
      setError('Failed to create conversation');
      console.error(error);
    }
  };

  const handleSelectConversation = (conversation) => {
    setCurrentConversation(conversation);
    setError(null);
  };

  const handleDeleteConversation = async (conversationId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this conversation?')) {
      return;
    }

    try {
      await deleteConversation(conversationId);
      setConversations(conversations.filter((c) => c.id !== conversationId));
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(null);
        setMessages([]);
      }
    } catch (error) {
      setError('Failed to delete conversation');
      console.error(error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isSending) return;

    const messageText = inputMessage.trim();
    setInputMessage('');
    setError(null);

    // Add user message to UI immediately
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: messageText,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsSending(true);

    try {
      if (useWebSocket && ws && ws.readyState === WebSocket.OPEN) {
        // Send via WebSocket
        sendWebSocketMessage(ws, messageText, currentConversation?.id);
        // WebSocket handler will add the AI response
      } else {
        // Send via REST API
        const response = await sendMessage(messageText, currentConversation?.id);
        
        if (response.data) {
          // Update conversation if it's new
          if (response.data.conversation_id && !currentConversation) {
            const conv = await getConversations(0, 1);
            if (conv.length > 0) {
              setCurrentConversation(conv[0]);
            }
          }

          // Add AI response
          if (response.data.ai_message) {
            setMessages((prev) => [...prev, response.data.ai_message]);
          }

          // Reload conversations to update timestamps
          loadConversations();
        }
      }
    } catch (error) {
      setError(error.message || 'Failed to send message');
      // Remove the user message on error
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const handleWebSocketMessage = (data) => {
    if (data.type === 'message') {
      // Add message to the list
      setMessages((prev) => {
        // Check if message already exists
        const exists = prev.some((m) => m.id === data.message_id);
        if (exists) return prev;
        return [...prev, data];
      });

      // Update conversation if it's new
      if (data.conversation_id && !currentConversation) {
        loadConversations().then(() => {
          const conv = conversations.find((c) => c.id === data.conversation_id);
          if (conv) setCurrentConversation(conv);
        });
      }
    } else if (data.type === 'error') {
      setError(data.message || 'An error occurred');
    } else if (data.type === 'connected') {
      console.log('WebSocket connected');
    }
  };

  const handleWebSocketError = (error) => {
    console.error('WebSocket error:', error);
    setError('WebSocket connection error. Switching to REST API.');
    setUseWebSocket(false);
  };

  const handleWebSocketClose = () => {
    console.log('WebSocket closed');
    setWs(null);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Render page even if not logged in to show helpful message

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              AI Chat Assistant
            </h1>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useWebSocket}
                  onChange={(e) => setUseWebSocket(e.target.checked)}
                  className="w-4 h-4 text-cyan-500 rounded focus:ring-cyan-500"
                />
                <span className="text-sm">Real-time (WebSocket)</span>
              </label>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 overflow-hidden flex flex-col"
          >
            <button
              onClick={handleNewConversation}
              className="w-full mb-4 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all flex items-center justify-center gap-2"
            >
              <FaPlus /> New Chat
            </button>

            <div className="flex-1 overflow-y-auto space-y-2">
              {isLoading && conversations.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <FaSpinner className="animate-spin mx-auto mb-2" />
                  Loading...
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  No conversations yet. Start a new chat!
                </div>
              ) : (
                conversations.map((conv) => (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => handleSelectConversation(conv)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      currentConversation?.id === conv.id
                        ? 'bg-cyan-500/20 border border-cyan-500/50'
                        : 'bg-gray-700/50 hover:bg-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {conv.title || 'New Conversation'}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {conv.message_count || 0} messages
                        </p>
                      </div>
                      <button
                        onClick={(e) => handleDeleteConversation(conv.id, e)}
                        className="ml-2 text-gray-400 hover:text-red-400 transition-colors"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>

          {/* Chat Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-3 bg-gray-800/50 backdrop-blur-sm rounded-lg flex flex-col overflow-hidden"
          >
            {error && (
              <div className="mx-4 mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2 text-red-300">
                <FaExclamationCircle />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {!currentConversation ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <FaRobot className="text-6xl text-cyan-500/50 mx-auto mb-4" />
                    <h2 className="text-2xl font-semibold mb-2">Start a Conversation</h2>
                    <p className="text-gray-400">
                      Select a conversation or create a new one to begin chatting
                    </p>
                  </div>
                </div>
              ) : messages.length === 0 && !isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <FaRobot className="text-6xl text-cyan-500/50 mx-auto mb-4" />
                    <h2 className="text-2xl font-semibold mb-2">No messages yet</h2>
                    <p className="text-gray-400">Send a message to start the conversation</p>
                  </div>
                </div>
              ) : (
                <AnimatePresence>
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-4 ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                            : 'bg-gray-700 text-gray-100'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {message.role === 'assistant' && (
                            <FaRobot className="text-cyan-400 mt-1 flex-shrink-0" />
                          )}
                          {message.role === 'user' && (
                            <FaUser className="text-white mt-1 flex-shrink-0" />
                          )}
                          <div className="flex-1">
                            <p className="whitespace-pre-wrap break-words">{message.content}</p>
                            <p className="text-xs opacity-70 mt-2">
                              {formatTime(message.created_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isSending && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start"
                    >
                      <div className="bg-gray-700 rounded-lg p-4">
                        <FaSpinner className="animate-spin text-cyan-400" />
                      </div>
                    </motion.div>
                  )}
                  <div ref={messagesEndRef} />
                </AnimatePresence>
              )}
            </div>

            {/* Input Area */}
            {currentConversation && (
              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700">
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    disabled={isSending}
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isSending}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isSending ? (
                      <FaSpinner className="animate-spin" />
                    ) : (
                      <FaPaperPlane />
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;

