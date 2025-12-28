"""
AI Service Integration for chatbot responses
Supports OpenAI and can be extended for other LLM providers
"""
import os
from typing import Optional
from openai import OpenAI, APIError
from config import settings
import httpx


class AIService:
    """
    AI service for generating chatbot responses
    """
    def __init__(self):
        self.client = None
        if settings.OPENAI_API_KEY:
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY)

    async def generate_response(
        self,
        user_message: str,
        conversation_history: list,
        user_context: Optional[dict] = None
    ) -> str:
        """
        Generate AI response based on user message and conversation history
        
        Args:
            user_message: Current user message
            conversation_history: List of previous messages in format [{"role": "user/assistant", "content": "..."}]
            user_context: Optional user context (name, role, etc.)
        
        Returns:
            AI-generated response string
        """
        # If OpenAI is not configured, return a default response
        if not self.client:
            return self._get_default_response(user_message)

        try:
            # Build system message with context
            system_message = self._build_system_message(user_context)

            # Prepare messages for OpenAI
            messages = [{"role": "system", "content": system_message}]
            
            # Add conversation history
            for msg in conversation_history[-10:]:  # Last 10 messages for context
                messages.append({
                    "role": msg["role"],
                    "content": msg["content"]
                })
            
            # Add current user message
            messages.append({"role": "user", "content": user_message})

            # Call OpenAI API
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=messages,
                temperature=0.7,
                max_tokens=500
            )

            return response.choices[0].message.content.strip()

        except APIError as e:
            # Handle API errors gracefully
            print(f"OpenAI API Error: {e}")
            return self._get_error_response()
        except Exception as e:
            # Handle other errors
            print(f"AI Service Error: {e}")
            return self._get_error_response()

    def _build_system_message(self, user_context: Optional[dict] = None) -> str:
        """Build system message with user context"""
        base_message = """You are a helpful AI assistant for an IT job platform. 
        You help users with job searching, career advice, and platform-related questions.
        Be friendly, professional, and concise in your responses."""
        
        if user_context:
            if user_context.get("name"):
                base_message += f"\n\nThe user's name is {user_context['name']}."
            if user_context.get("role"):
                role = user_context["role"]
                if role == "candidate":
                    base_message += "\n\nThe user is a job seeker looking for opportunities."
                elif role == "employer":
                    base_message += "\n\nThe user is an employer posting jobs and hiring."
        
        return base_message

    def _get_default_response(self, user_message: str) -> str:
        """Default response when AI service is not configured"""
        return """Thank you for your message! I'm currently being set up. 
        Please configure your OpenAI API key in the environment variables to enable AI responses.
        For now, I can help you with basic questions about the platform."""

    def _get_error_response(self) -> str:
        """Error response when AI service fails"""
        return "I apologize, but I'm experiencing technical difficulties right now. Please try again in a moment."


# Global AI service instance
ai_service = AIService()

