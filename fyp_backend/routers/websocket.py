"""
WebSocket endpoint for real-time chat
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from sqlalchemy.orm import Session
from typing import Dict, Set
import json
from jose import jwt, JWTError
from config import settings
from database import get_db, SessionLocal
from models import User, Conversation, Message
from schemas import WebSocketMessage
from ai_service import ai_service
from datetime import datetime

router = APIRouter(tags=["websocket"])


class ConnectionManager:
    """Manages WebSocket connections"""
    def __init__(self):
        # Store active connections: {user_id: {websocket, conversation_id}}
        self.active_connections: Dict[int, Dict] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        """Accept a new WebSocket connection"""
        await websocket.accept()
        self.active_connections[user_id] = {
            "websocket": websocket,
            "conversation_id": None
        }

    def disconnect(self, user_id: int):
        """Remove a WebSocket connection"""
        if user_id in self.active_connections:
            del self.active_connections[user_id]

    async def send_personal_message(self, message: dict, user_id: int):
        """Send message to a specific user"""
        if user_id in self.active_connections:
            websocket = self.active_connections[user_id]["websocket"]
            try:
                await websocket.send_json(message)
            except Exception as e:
                print(f"Error sending message to user {user_id}: {e}")
                self.disconnect(user_id)

    async def broadcast(self, message: dict, exclude_user_id: int = None):
        """Broadcast message to all connected users (except excluded)"""
        for user_id, conn_data in self.active_connections.items():
            if exclude_user_id and user_id == exclude_user_id:
                continue
            await self.send_personal_message(message, user_id)


manager = ConnectionManager()


def verify_websocket_token(token: str) -> dict:
    """Verify JWT token for WebSocket connection"""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
        return payload
    except JWTError:
        raise ValueError("Invalid token")


@router.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    token: str = Query(...)
):
    """
    WebSocket endpoint for real-time chat
    Requires JWT token as query parameter: ws://host/ws?token=<jwt_token>
    """
    user = None
    user_id = None

    try:
        # Verify token
        payload = verify_websocket_token(token)
        user_id = payload.get("userId")
        
        if not user_id:
            await websocket.close(code=1008, reason="Invalid token payload")
            return

        # Get user from database
        db = SessionLocal()
        try:
            user = db.query(User).filter(User.id == user_id).first()
            if not user or user.status != "active":
                await websocket.close(code=1008, reason="User not found or inactive")
                return

            # Connect user
            await manager.connect(websocket, user_id)

            # Send welcome message
            await manager.send_personal_message({
                "type": "connected",
                "message": "Connected to chat",
                "user_id": user_id
            }, user_id)

            # Handle messages
            while True:
                data = await websocket.receive_text()
                message_data = json.loads(data)

                # Handle different message types
                if message_data.get("type") == "message":
                    await handle_chat_message(
                        message_data, user, user_id, db
                    )
                elif message_data.get("type") == "typing":
                    # Handle typing indicator (optional)
                    pass
                else:
                    await manager.send_personal_message({
                        "type": "error",
                        "message": "Unknown message type"
                    }, user_id)

        finally:
            db.close()

    except WebSocketDisconnect:
        if user_id:
            manager.disconnect(user_id)
    except ValueError as e:
        await websocket.close(code=1008, reason=str(e))
    except Exception as e:
        print(f"WebSocket error: {e}")
        if user_id:
            manager.disconnect(user_id)
        await websocket.close(code=1011, reason="Internal server error")


async def handle_chat_message(
    message_data: dict,
    user: User,
    user_id: int,
    db: Session
):
    """Handle incoming chat message via WebSocket"""
    try:
        content = message_data.get("content", "").strip()
        conversation_id = message_data.get("conversation_id")

        if not content:
            await manager.send_personal_message({
                "type": "error",
                "message": "Message content cannot be empty"
            }, user_id)
            return

        # Get or create conversation
        conversation = None
        if conversation_id:
            conversation = db.query(Conversation).filter(
                Conversation.id == conversation_id,
                Conversation.user_id == user_id
            ).first()

        if not conversation:
            conversation = Conversation(
                user_id=user_id,
                title=content[:50] if len(content) > 50 else content
            )
            db.add(conversation)
            db.flush()

        # Save user message
        user_message = Message(
            conversation_id=conversation.id,
            role="user",
            content=content
        )
        db.add(user_message)
        db.flush()

        # Send user message back to client
        await manager.send_personal_message({
            "type": "message",
            "role": "user",
            "content": content,
            "conversation_id": conversation.id,
            "message_id": user_message.id,
            "created_at": user_message.created_at.isoformat()
        }, user_id)

        # Get conversation history
        previous_messages = db.query(Message).filter(
            Message.conversation_id == conversation.id
        ).order_by(Message.created_at).all()

        conversation_history = [
            {"role": msg.role, "content": msg.content}
            for msg in previous_messages
        ]

        # Generate AI response
        user_context = {
            "name": user.name,
            "role": user.role
        }

        ai_response = await ai_service.generate_response(
            user_message=content,
            conversation_history=conversation_history,
            user_context=user_context
        )

        # Save AI response
        ai_message = Message(
            conversation_id=conversation.id,
            role="assistant",
            content=ai_response
        )
        db.add(ai_message)
        conversation.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(ai_message)

        # Send AI response to client
        await manager.send_personal_message({
            "type": "message",
            "role": "assistant",
            "content": ai_response,
            "conversation_id": conversation.id,
            "message_id": ai_message.id,
            "created_at": ai_message.created_at.isoformat()
        }, user_id)

    except Exception as e:
        db.rollback()
        print(f"Error handling chat message: {e}")
        await manager.send_personal_message({
            "type": "error",
            "message": "Failed to process message. Please try again."
        }, user_id)

