"""
Resume Parser Service
FastAPI service for parsing resumes using SpaCy NLP
"""
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, List
import os
from datetime import datetime
from parser import ResumeParser
from config import settings

app = FastAPI(
    title="Resume Parser API",
    description="AI-powered resume parsing service using SpaCy NLP",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize parser
parser = ResumeParser()


class ParseResult(BaseModel):
    success: bool
    message: str
    data: Optional[dict] = None
    parse_id: Optional[int] = None


@app.get("/")
async def root():
    return {
        "message": "Resume Parser API is running",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "resume-parser"}


@app.post("/api/resume/parse", response_model=ParseResult)
async def parse_resume(
    file: UploadFile = File(...),
    candidateId: Optional[int] = None,
    applicationId: Optional[int] = None
):
    """
    Parse uploaded resume file
    Supports PDF and Word documents
    """
    try:
        # Validate file type
        if not file.filename:
            raise HTTPException(status_code=400, detail="No file provided")
        
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in ['.pdf', '.doc', '.docx', '.txt']:
            raise HTTPException(
                status_code=400,
                detail="Unsupported file type. Please upload PDF, Word document, or TXT"
            )

        # Read file content
        contents = await file.read()
        
        # Parse resume
        result = await parser.parse(contents, file_ext)
        
        # Save to database (if database connection available)
        # This would typically save to the resume_parses table
        
        return ParseResult(
            success=True,
            message="Resume parsed successfully",
            data=result,
            parse_id=None  # Would be set after saving to DB
        )
    
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"❌ Error parsing resume: {e}")
        print(f"❌ Error traceback:\n{error_trace}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to parse resume: {str(e)}"
        )


@app.get("/api/resume/parse/{parse_id}")
async def get_parse_result(parse_id: int):
    """
    Get parsed resume result by ID
    """
    # This would fetch from database
    # For now, return placeholder
    return {
        "success": True,
        "message": "Parse result retrieved",
        "data": {
            "parse_id": parse_id,
            "status": "completed"
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8001,  # Different port from chatbot backend
        reload=settings.ENVIRONMENT == "development"
    )

