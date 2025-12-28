"""
FastAPI Chatbot Backend Main Application
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from config import settings
from database import engine
from routers import chat, websocket

# Create database tables (if they don't exist)
# Note: This will only create tables that don't exist
# Existing tables (like users) will be left unchanged
# We exclude the users table since it already exists
def create_tables():
    """Create only new tables, skip existing ones"""
    from models import Conversation, Message
    # Only create conversations and messages tables
    Conversation.__table__.create(bind=engine, checkfirst=True)
    Message.__table__.create(bind=engine, checkfirst=True)

# Uncomment to auto-create tables on startup (or use migrations)
# create_tables()

# Initialize FastAPI app
app = FastAPI(
    title="Chatbot API",
    description="FastAPI chatbot backend with WebSocket support",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chat.router, prefix="/api")
app.include_router(websocket.router, prefix="/api")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Chatbot API is running",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Custom HTTP exception handler"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": exc.detail
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """General exception handler"""
    print(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "Internal server error"
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.ENVIRONMENT == "development"
    )

