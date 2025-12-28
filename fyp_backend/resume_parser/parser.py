"""
Resume Parser
Extracts information from resumes using NLP
"""
from typing import Dict, List, Optional
import importlib
import pdfplumber
import docx
import io
import re


class ResumeParser:
    """
    Resume parser using SpaCy NLP
    """
    
    def __init__(self):
        try:
            spacy_module = importlib.import_module("spacy")
            self.nlp = spacy_module.load("en_core_web_sm")
        except Exception:
            print("Warning: SpaCy not available. Falling back to simple parsing.")
            self.nlp = None
    
    async def parse(self, file_content: bytes, file_ext: str) -> Dict:
        """
        Parse resume file and extract information
        
        Args:
            file_content: File content as bytes
            file_ext: File extension (.pdf, .doc, .docx)
        
        Returns:
            Dictionary with extracted information
        """
        # Extract text from file
        text = await self._extract_text(file_content, file_ext)
        
        if not text:
            raise ValueError("Could not extract text from file")
        
        # Parse with NLP
        result = {
            "raw_text": text,
            "extracted_name": self._extract_name(text),
            "extracted_email": self._extract_email(text),
            "extracted_phone": self._extract_phone(text),
            "extracted_skills": self._extract_skills(text),
            "extracted_education": self._extract_education(text),
            "extracted_experience": self._extract_experience(text),
            "extracted_certifications": self._extract_certifications(text),
            "confidence_score": 85.0  # Placeholder
        }
        
        return result
    
    async def _extract_text(self, content: bytes, file_ext: str) -> str:
        """Extract text from file based on type"""
        if file_ext == '.pdf':
            return self._extract_from_pdf(content)
        elif file_ext in ['.doc', '.docx']:
            return self._extract_from_docx(content)
        elif file_ext == '.txt':
            try:
                return content.decode('utf-8', errors='ignore')
            except Exception as e:
                raise ValueError(f"Error reading TXT text: {str(e)}")
        else:
            raise ValueError(f"Unsupported file type: {file_ext}")
    
    def _extract_from_pdf(self, content: bytes) -> str:
        """Extract text from PDF"""
        try:
            with pdfplumber.open(io.BytesIO(content)) as pdf:
                text = ""
                for page in pdf.pages:
                    text += page.extract_text() or ""
                return text
        except Exception as e:
            raise ValueError(f"Error extracting PDF text: {str(e)}")
    
    def _extract_from_docx(self, content: bytes) -> str:
        """Extract text from Word document"""
        try:
            doc = docx.Document(io.BytesIO(content))
            text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
            return text
        except Exception as e:
            raise ValueError(f"Error extracting DOCX text: {str(e)}")
    
    def _extract_skills(self, text: str) -> List[str]:
        """Extract skills from resume text"""
        if not self.nlp:
            return self._extract_skills_simple(text)
        
        # Common technical skills keywords
        skill_keywords = [
            'python', 'javascript', 'java', 'react', 'node', 'sql', 'mongodb',
            'postgresql', 'aws', 'docker', 'kubernetes', 'git', 'html', 'css',
            'typescript', 'angular', 'vue', 'django', 'flask', 'express',
            'machine learning', 'ai', 'data science', 'agile', 'scrum'
        ]
        
        doc = self.nlp(text.lower())
        found_skills = []
        
        for skill in skill_keywords:
            if skill in text.lower():
                found_skills.append(skill.title())
        
        # Extract noun phrases that might be skills
        for chunk in doc.noun_chunks:
            if len(chunk.text.split()) <= 3:
                if any(keyword in chunk.text.lower() for keyword in skill_keywords):
                    if chunk.text.title() not in found_skills:
                        found_skills.append(chunk.text.title())
        
        return list(set(found_skills))[:20]  # Limit to 20 skills
    
    def _extract_skills_simple(self, text: str) -> List[str]:
        """Simple skill extraction without NLP"""
        skill_keywords = [
            'python', 'javascript', 'java', 'react', 'node', 'sql', 'mongodb',
            'postgresql', 'aws', 'docker', 'kubernetes', 'git', 'html', 'css'
        ]
        found = []
        text_lower = text.lower()
        for skill in skill_keywords:
            if skill in text_lower:
                found.append(skill.title())
        return list(set(found))
    
    def _extract_education(self, text: str) -> List[Dict]:
        """Extract education information"""
        education = []
        
        # Look for degree patterns
        degree_patterns = [
            r'(Bachelor|B\.?S\.?|B\.?A\.?|B\.?E\.?|B\.?Tech)',
            r'(Master|M\.?S\.?|M\.?A\.?|M\.?E\.?|M\.?Tech|MBA)',
            r'(PhD|Ph\.?D\.?|Doctorate)',
            r'(Diploma|Certificate)'
        ]
        
        lines = text.split('\n')
        current_edu = {}
        
        for line in lines:
            for pattern in degree_patterns:
                if re.search(pattern, line, re.IGNORECASE):
                    # Extract degree
                    degree_match = re.search(pattern, line, re.IGNORECASE)
                    if degree_match:
                        current_edu['degree'] = degree_match.group(1)
                    
                    # Look for university/college name
                    uni_pattern = r'(University|College|Institute|School)'
                    if re.search(uni_pattern, line, re.IGNORECASE):
                        current_edu['institution'] = line.strip()
                    
                    if current_edu:
                        education.append(current_edu.copy())
                        current_edu = {}
                    break
        
        return education[:5]  # Limit to 5 entries
    
    def _extract_experience(self, text: str) -> List[Dict]:
        """Extract work experience"""
        experience = []
        
        # Look for job title patterns
        title_patterns = [
            r'(Developer|Engineer|Manager|Analyst|Designer|Consultant|Specialist)',
            r'(Senior|Junior|Lead|Principal|Associate)'
        ]
        
        lines = text.split('\n')
        current_exp = {}
        
        for i, line in enumerate(lines):
            # Look for dates (years)
            year_pattern = r'(19|20)\d{2}'
            if re.search(year_pattern, line):
                # Might be experience entry
                if 'experience' in line.lower() or any(p in line for p in title_patterns):
                    # Extract company and role
                    parts = line.split('-')
                    if len(parts) >= 2:
                        current_exp['title'] = parts[0].strip()
                        current_exp['company'] = parts[1].strip() if len(parts) > 1 else ""
                    
                    # Look for duration in next lines
                    if i + 1 < len(lines):
                        next_line = lines[i + 1]
                        year_match = re.search(year_pattern, next_line)
                        if year_match:
                            current_exp['duration'] = next_line.strip()
                    
                    if current_exp:
                        experience.append(current_exp.copy())
                        current_exp = {}
        
        return experience[:10]  # Limit to 10 entries
    
    def _extract_certifications(self, text: str) -> List[str]:
        """Extract certifications"""
        cert_keywords = [
            'certified', 'certification', 'certificate', 'AWS', 'Azure',
            'Google Cloud', 'Microsoft', 'Oracle', 'Cisco', 'PMP'
        ]
        
        certifications = []
        lines = text.split('\n')
        
        for line in lines:
            line_lower = line.lower()
            if any(keyword in line_lower for keyword in cert_keywords):
                # Clean up the line
                cert = line.strip()
                if len(cert) > 5 and len(cert) < 100:
                    certifications.append(cert)
        
        return list(set(certifications))[:10]  # Limit to 10
    
    def _extract_name(self, text: str) -> Optional[str]:
        """Extract name from resume (usually first line or before email)"""
        lines = text.split('\n')
        # Name is usually in the first few lines, before email/phone
        for i, line in enumerate(lines[:5]):  # Check first 5 lines
            line = line.strip()
            if not line:
                continue
            # Skip if it contains email or phone patterns
            if re.search(r'@|phone|email|linkedin', line, re.IGNORECASE):
                continue
            # Name usually has 2-4 words, starts with capital letter
            words = line.split()
            if 2 <= len(words) <= 4:
                # Check if all words start with capital (likely a name)
                if all(word and word[0].isupper() for word in words if word):
                    return line
        # Fallback: return first non-empty line if it looks like a name
        for line in lines[:3]:
            line = line.strip()
            if line and len(line.split()) <= 4:
                return line
        return None
    
    def _extract_email(self, text: str) -> Optional[str]:
        """Extract email address from resume"""
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        match = re.search(email_pattern, text)
        return match.group(0) if match else None
    
    def _extract_phone(self, text: str) -> Optional[str]:
        """Extract phone number from resume"""
        # Common phone patterns
        phone_patterns = [
            r'\+?\d{1,3}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}',  # International format
            r'\+92\s?\d{2,3}[-.\s]?\d{7}',  # Pakistan format
            r'\d{3}[-.\s]?\d{3}[-.\s]?\d{4}',  # US format
        ]
        
        for pattern in phone_patterns:
            match = re.search(pattern, text)
            if match:
                return match.group(0).strip()
        return None

