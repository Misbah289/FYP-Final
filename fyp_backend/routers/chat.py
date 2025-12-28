"""
Chat API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import User, Conversation, Message
from schemas import (
    ChatRequest, ChatResponse, MessageResponse, 
    ConversationResponse, ConversationWithMessages, ConversationCreate
)
from auth import get_current_user
from ai_service import ai_service
from rate_limiter import check_rate_limit
from datetime import datetime

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/send", response_model=ChatResponse)
async def send_message(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Send a message and get AI response
    Creates a new conversation if conversation_id is not provided
    """
    # Check rate limit
    check_rate_limit(current_user.id)

    try:
        # Get or create conversation
        conversation = None
        if request.conversation_id:
            conversation = db.query(Conversation).filter(
                Conversation.id == request.conversation_id,
                Conversation.user_id == current_user.id  # Ensure user owns the conversation
            ).first()
            
            if not conversation:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Conversation not found or access denied"
                )
        else:
            # Create new conversation
            conversation = Conversation(
                user_id=current_user.id,
                title=request.message[:50] if len(request.message) > 50 else request.message
            )
            db.add(conversation)
            db.flush()  # Get conversation ID

        # Save user message
        user_message = Message(
            conversation_id=conversation.id,
            role="user",
            content=request.message
        )
        db.add(user_message)
        db.flush()

        # Get conversation history for context
        previous_messages = db.query(Message).filter(
            Message.conversation_id == conversation.id
        ).order_by(Message.created_at).all()

        # Prepare conversation history for AI
        conversation_history = [
            {"role": msg.role, "content": msg.content}
            for msg in previous_messages
        ]

        # Generate AI response
        user_context = {
            "name": current_user.name,
            "role": current_user.role
        }
        
        ai_response_content = await ai_service.generate_response(
            user_message=request.message,
            conversation_history=conversation_history,
            user_context=user_context
        )

        # Save AI response
        ai_message = Message(
            conversation_id=conversation.id,
            role="assistant",
            content=ai_response_content
        )
        db.add(ai_message)
        
        # Update conversation timestamp
        conversation.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(ai_message)

        return ChatResponse(
            success=True,
            message="Message sent successfully",
            data={
                "conversation_id": conversation.id,
                "user_message": MessageResponse.model_validate(user_message).model_dump(),
                "ai_message": MessageResponse.model_validate(ai_message).model_dump()
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        print(f"Error sending message: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to send message. Please try again."
        )


@router.get("/history/{conversation_id}", response_model=ConversationWithMessages)
async def get_conversation_history(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get conversation history with all messages
    Users can only access their own conversations
    """
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found or access denied"
        )

    # Get all messages
    messages = db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(Message.created_at).all()

    conversation_dict = ConversationResponse.model_validate(conversation).model_dump()
    conversation_dict["messages"] = [MessageResponse.model_validate(msg).model_dump() for msg in messages]
    conversation_dict["message_count"] = len(messages)

    return ConversationWithMessages(**conversation_dict)


@router.get("/conversations", response_model=List[ConversationResponse])
async def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 20
):
    """
    Get all conversations for the current user
    """
    conversations = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).order_by(Conversation.updated_at.desc()).offset(skip).limit(limit).all()

    # Add message count to each conversation
    result = []
    for conv in conversations:
        conv_dict = ConversationResponse.model_validate(conv).model_dump()
        message_count = db.query(Message).filter(Message.conversation_id == conv.id).count()
        conv_dict["message_count"] = message_count
        result.append(ConversationResponse(**conv_dict))

    return result


@router.post("/conversations", response_model=ConversationResponse)
async def create_conversation(
    conversation_data: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new conversation
    """
    conversation = Conversation(
        user_id=current_user.id,
        title=conversation_data.title
    )
    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    conv_dict = ConversationResponse.model_validate(conversation).model_dump()
    conv_dict["message_count"] = 0
    return ConversationResponse(**conv_dict)


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a conversation (and all its messages)
    Users can only delete their own conversations
    """
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found or access denied"
        )

    db.delete(conversation)
    db.commit()

    return {"success": True, "message": "Conversation deleted successfully"}

