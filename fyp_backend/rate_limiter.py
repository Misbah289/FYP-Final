"""
Rate limiting for API endpoints
"""
from collections import defaultdict
from datetime import datetime, timedelta
from fastapi import HTTPException, status
from config import settings


class RateLimiter:
    """
    Simple in-memory rate limiter
    For production, consider using Redis-based rate limiting
    """
    def __init__(self, max_requests: int = None, window_seconds: int = 60):
        self.max_requests = max_requests or settings.RATE_LIMIT_PER_MINUTE
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    def is_allowed(self, identifier: str) -> bool:
        """
        Check if request is allowed based on rate limit
        
        Args:
            identifier: Unique identifier (e.g., user_id or IP address)
        
        Returns:
            True if request is allowed, False otherwise
        """
        now = datetime.now()
        window_start = now - timedelta(seconds=self.window_seconds)

        # Clean old requests outside the window
        self.requests[identifier] = [
            req_time for req_time in self.requests[identifier]
            if req_time > window_start
        ]

        # Check if limit exceeded
        if len(self.requests[identifier]) >= self.max_requests:
            return False

        # Record this request
        self.requests[identifier].append(now)
        return True

    def get_remaining(self, identifier: str) -> int:
        """Get remaining requests in current window"""
        now = datetime.now()
        window_start = now - timedelta(seconds=self.window_seconds)

        self.requests[identifier] = [
            req_time for req_time in self.requests[identifier]
            if req_time > window_start
        ]

        return max(0, self.max_requests - len(self.requests[identifier]))


# Global rate limiter instance
rate_limiter = RateLimiter()


def check_rate_limit(user_id: int):
    """
    Check rate limit for a user and raise exception if exceeded
    """
    if not rate_limiter.is_allowed(str(user_id)):
        remaining = rate_limiter.get_remaining(str(user_id))
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Rate limit exceeded. Please try again later. Remaining: {remaining}",
            headers={"X-RateLimit-Remaining": str(remaining)}
        )

