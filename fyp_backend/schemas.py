"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# Message Schemas
class MessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=10000, description="Message content")
    conversation_id: Optional[int] = Field(None, description="Conversation ID (optional, creates new if not provided)")


class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


# Conversation Schemas
class ConversationCreate(BaseModel):
    title: Optional[str] = Field(None, max_length=255, description="Optional conversation title")


class ConversationResponse(BaseModel):
    id: int
    user_id: int
    title: Optional[str]
    created_at: datetime
    updated_at: datetime
    message_count: Optional[int] = 0

    model_config = {"from_attributes": True}


class ConversationWithMessages(ConversationResponse):
    messages: List[MessageResponse] = []


# Chat Request/Response
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=10000, description="User message")
    conversation_id: Optional[int] = Field(None, description="Conversation ID (optional)")


class ChatResponse(BaseModel):
    success: bool
    message: str
    data: dict


# WebSocket Message Schemas
class WebSocketMessage(BaseModel):
    type: str  # 'message', 'typing', 'error'
    conversation_id: Optional[int] = None
    content: Optional[str] = None
    message_id: Optional[int] = None

