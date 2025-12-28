"""
Test script to verify setup is correct
Run this after setup to check if everything is working
"""
import sys

def test_imports():
    """Test if all required modules can be imported"""
    print("Testing imports...")
    errors = []
    
    try:
        import fastapi
        print("✅ FastAPI imported successfully")
    except ImportError as e:
        errors.append(f"❌ FastAPI: {e}")
    
    try:
        import uvicorn
        print("✅ Uvicorn imported successfully")
    except ImportError as e:
        errors.append(f"❌ Uvicorn: {e}")
    
    try:
        import sqlalchemy
        print("✅ SQLAlchemy imported successfully")
    except ImportError as e:
        errors.append(f"❌ SQLAlchemy: {e}")
    
    try:
        import psycopg2
        print("✅ psycopg2 imported successfully")
    except ImportError as e:
        errors.append(f"❌ psycopg2: {e}")
    
    try:
        import alembic
        print("✅ Alembic imported successfully")
    except ImportError as e:
        errors.append(f"❌ Alembic: {e}")
    
    try:
        from jose import jwt
        print("✅ python-jose imported successfully")
    except ImportError as e:
        errors.append(f"❌ python-jose: {e}")
    
    try:
        import pydantic
        print("✅ Pydantic imported successfully")
    except ImportError as e:
        errors.append(f"❌ Pydantic: {e}")
    
    try:
        from pydantic_settings import BaseSettings
        print("✅ pydantic-settings imported successfully")
    except ImportError as e:
        errors.append(f"❌ pydantic-settings: {e}")
    
    try:
        import websockets
        print("✅ websockets imported successfully")
    except ImportError as e:
        errors.append(f"❌ websockets: {e}")
    
    return errors

def test_project_imports():
    """Test if project modules can be imported"""
    print("\nTesting project imports...")
    errors = []
    
    try:
        from config import settings
        print("✅ config imported successfully")
    except ImportError as e:
        errors.append(f"❌ config: {e}")
    
    try:
        from database import engine, get_db
        print("✅ database imported successfully")
    except ImportError as e:
        errors.append(f"❌ database: {e}")
    
    try:
        from models import User, Conversation, Message
        print("✅ models imported successfully")
    except ImportError as e:
        errors.append(f"❌ models: {e}")
    
    try:
        from auth import get_current_user
        print("✅ auth imported successfully")
    except ImportError as e:
        errors.append(f"❌ auth: {e}")
    
    try:
        from routers import chat, websocket
        print("✅ routers imported successfully")
    except ImportError as e:
        errors.append(f"❌ routers: {e}")
    
    return errors

def test_database_connection():
    """Test database connection"""
    print("\nTesting database connection...")
    try:
        from database import engine
        with engine.connect() as conn:
            print("✅ Database connection successful")
            return []
    except Exception as e:
        return [f"❌ Database connection failed: {e}"]

def main():
    print("=" * 50)
    print("FastAPI Chatbot Backend - Setup Test")
    print("=" * 50)
    print(f"Python version: {sys.version}")
    print(f"Python path: {sys.executable}")
    print("=" * 50)
    
    all_errors = []
    
    # Test imports
    all_errors.extend(test_imports())
    
    # Test project imports
    all_errors.extend(test_project_imports())
    
    # Test database
    all_errors.extend(test_database_connection())
    
    # Summary
    print("\n" + "=" * 50)
    if all_errors:
        print("❌ Setup has issues:")
        for error in all_errors:
            print(f"  {error}")
        print("\nPlease fix the errors above and try again.")
        return 1
    else:
        print("✅ All tests passed! Setup is correct.")
        print("\nYou can now run the server with: python main.py")
        return 0

if __name__ == "__main__":
    sys.exit(main())

