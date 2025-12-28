// src/controllers/candidateProfileController.js
const { CandidateProfile, ResumeParse } = require('../models');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

// Resume Parser Service URL from environment or default
const RESUME_PARSER_URL = process.env.RESUME_PARSER_URL || 'http://localhost:8001';

// Create or update candidate profile
exports.createOrUpdateCandidateProfile = async (req, res) => {
  try {
    const { phone, skills, experience, education } = req.body;
    const userId = req.user.userId;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID not found.' });
    }

    let profile = await CandidateProfile.findOne({ where: { userId } });

    const normalizedSkills = Array.isArray(skills)
      ? skills.join(', ')
      : (typeof skills === 'string' ? skills : '');

    const normalizedEducation = Array.isArray(education) || (education && typeof education === 'object')
      ? education
      : (typeof education === 'string' && education.trim()
        ? [{ text: education.trim() }]
        : []);

    const normalizedExperience = Array.isArray(experience) || (experience && typeof experience === 'object')
      ? experience
      : (typeof experience === 'string' && experience.trim()
        ? [{ text: experience.trim() }]
        : []);

    if (profile) {
      profile.phone = phone || profile.phone;
      profile.skills = normalizedSkills;
      profile.experience = normalizedExperience;
      profile.education = normalizedEducation;
      await profile.save();
    } else {
      profile = await CandidateProfile.create({
        userId,
        phone: phone || null,
        skills: normalizedSkills,
        experience: normalizedExperience,
        education: normalizedEducation,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Candidate profile saved successfully.',
      data: profile,
    });
  } catch (error) {
    console.error('Error saving candidate profile:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Get candidate profile for the logged‑in user
exports.getCandidateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    console.log('📋 Fetching profile for userId:', userId);

    // CRITICAL: Always filter by userId to prevent data leakage
    const profile = await CandidateProfile.findOne({
      where: { userId },
      // Explicitly select fields to avoid accidentally exposing sensitive data
      attributes: { exclude: [] } // Remove if you want to explicitly list fields
    });

    if (!profile) {
      console.warn('⚠️ Profile not found for userId:', userId);
      return res.status(404).json({ success: false, message: 'Candidate profile not found.' });
    }

    console.log('✅ Profile found for userId:', userId, 'candidateId:', profile.id);

    // Double-check ownership
    if (profile.userId !== userId) {
      console.error('🔴 SECURITY: Profile userId mismatch!', {
        requested: userId,
        actual: profile.userId
      });
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    // Add cache control headers to prevent stale data
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      'Pragma': 'no-cache',
      'Expires': '0'
    });

    res.status(200).json({
      success: true,
      message: 'Candidate profile retrieved successfully.',
      data: profile,
    });
  } catch (error) {
    console.error('Error fetching candidate profile:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Upload resume (PDF/DOC/DOCX) and store the path in the profile
exports.uploadResume = async (req, res) => {
  try {
    console.log('📤 [RESUME UPLOAD] Starting upload process...');
    console.log('👤 [RESUME UPLOAD] req.user:', req.user ? 'exists' : 'MISSING');
    console.log('📄 [RESUME UPLOAD] req.file:', req.file ? req.file.originalname : 'MISSING');
    
    // Check authentication
    if (!req.user || !req.user.userId) {
      console.error('❌ [RESUME UPLOAD] Authentication failed - req.user missing');
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required. Please login again.' 
      });
    }
    
    const userId = req.user.userId;
    console.log('✅ [RESUME UPLOAD] User ID:', userId);

    if (!req.file) {
      console.error('❌ [RESUME UPLOAD] No file in request');
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const resumeUrl = `/uploads/resumes/${req.file.filename}`;
    console.log('📁 [RESUME UPLOAD] Resume URL:', resumeUrl);

    // Find or create candidate profile
    let profile;
    try {
      profile = await CandidateProfile.findOne({ where: { userId } });
      console.log('👤 [RESUME UPLOAD] Profile found:', profile ? `ID: ${profile.id}` : 'Not found');

      if (profile) {
        profile.resumeUrl = resumeUrl;
        await profile.save();
        console.log('✅ [RESUME UPLOAD] Profile updated with resume URL');
      } else {
        profile = await CandidateProfile.create({
          userId,
          resumeUrl,
        });
        console.log('✅ [RESUME UPLOAD] New profile created with ID:', profile.id);
      }
    } catch (profileError) {
      console.error('❌ [RESUME UPLOAD] Error with candidate profile:', profileError);
      console.error('❌ [RESUME UPLOAD] Profile error name:', profileError.name);
      console.error('❌ [RESUME UPLOAD] Profile error message:', profileError.message);
      throw profileError; // Re-throw to be caught by outer catch
    }

    // Check if file exists
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }
    
    const filePath = path.join(__dirname, '../uploads/resumes', req.file.filename);
    console.log('📁 File saved at:', filePath);
    console.log('📄 File details:', {
      originalname: req.file.originalname,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size
    });
    
    // Initialize variables for parsing
    let parseRecord;
    let parsed = null; // Initialize parsed variable outside try block
    
    try {
      const parserEndpoint = `${RESUME_PARSER_URL}/api/resume/parse`;
      console.log('🔄 Calling resume parser service at:', parserEndpoint);
      console.log('📄 File path:', filePath);
      console.log('📄 File exists:', fs.existsSync(filePath));
      
      // Read file as buffer
      const fileBuffer = fs.readFileSync(filePath);
      console.log('📄 File buffer size:', fileBuffer.length, 'bytes');
      
      // Create FormData with proper file format
      const form = new FormData();
      // Append file buffer with proper options
      form.append('file', fileBuffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype || 'application/pdf',
        knownLength: fileBuffer.length
      });
      form.append('candidateId', String(profile.id));
      
      console.log('📤 Sending request to parser service...');
      console.log('📋 FormData headers:', form.getHeaders());
      console.log('🔗 Parser URL:', parserEndpoint);
      
      const response = await axios.post(parserEndpoint, form, {
        headers: {
          ...form.getHeaders()
        },
        timeout: 30000,
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      });
      
      // Assign to outer scope variable (not const declaration)
      parsed = response.data;
      console.log('✅ Parser response:', JSON.stringify(parsed, null, 2));
      
      // Check if parsing was successful
      if (parsed && parsed.success && parsed.data) {
        const data = parsed.data;
        console.log('📊 Parsed data keys:', Object.keys(data));
        
        // Normalize extractedSkills - keep as array for JSONB storage
        let skillsData = data.extracted_skills;
        if (typeof skillsData === 'string') {
          // If it's a comma-separated string, convert to array
          skillsData = skillsData.split(',').map(s => s.trim()).filter(s => s.length > 0);
        } else if (!Array.isArray(skillsData)) {
          skillsData = skillsData ? [String(skillsData)] : [];
        }
        
        // Normalize extractedEducation - keep as array for JSONB storage
        let educationData = data.extracted_education;
        if (typeof educationData === 'string') {
          try {
            educationData = JSON.parse(educationData);
          } catch (e) {
            educationData = [];
          }
        }
        if (!Array.isArray(educationData)) {
          educationData = educationData ? [educationData] : [];
        }
        
        // Normalize extractedExperience - keep as array for JSONB storage
        let experienceData = data.extracted_experience;
        if (typeof experienceData === 'string') {
          try {
            experienceData = JSON.parse(experienceData);
          } catch (e) {
            experienceData = [];
          }
        }
        if (!Array.isArray(experienceData)) {
          experienceData = experienceData ? [experienceData] : [];
        }
        
        // Normalize extractedCertifications - keep as array for JSONB storage
        let certificationsData = data.extracted_certifications;
        if (typeof certificationsData === 'string') {
          try {
            certificationsData = JSON.parse(certificationsData);
          } catch (e) {
            certificationsData = certificationsData.split(',').map(s => s.trim()).filter(s => s.length > 0);
          }
        }
        if (!Array.isArray(certificationsData)) {
          certificationsData = certificationsData ? [String(certificationsData)] : [];
        }
        
        console.log('💾 Saving parsed data:', {
          skillsCount: skillsData.length,
          educationCount: educationData.length,
          experienceCount: experienceData.length,
          certificationsCount: certificationsData.length
        });
        
        parseRecord = await ResumeParse.create({
          candidateId: profile.id,
          applicationId: null,
          resumeUrl: resumeUrl,
          extractedName: data.extracted_name || null,
          extractedEmail: data.extracted_email || null,
          extractedPhone: data.extracted_phone || null,
          extractedSkills: skillsData.length > 0 ? skillsData : null, // Store as array in JSONB
          extractedEducation: educationData.length > 0 ? educationData : null, // Store as array in JSONB
          extractedExperience: experienceData.length > 0 ? experienceData : null, // Store as array in JSONB
          extractedCertifications: certificationsData.length > 0 ? certificationsData : null, // Store as array in JSONB
          rawText: data.raw_text || null,
          confidenceScore: data.confidence_score || null,
          parseStatus: 'completed',
          parsedAt: new Date()
        });
        console.log('✅ Resume parsed successfully and saved to database');
      } else {
        // Safely check parsed variable
        const parsedValue = parsed || {};
        console.warn('⚠️ Parser returned unsuccessful response:', parsedValue);
        const errorMsg = parsedValue?.message || parsedValue?.detail || 'Parsing failed - invalid response';
        parseRecord = await ResumeParse.create({
          candidateId: profile.id,
          applicationId: null,
          resumeUrl: resumeUrl,
          parseStatus: 'failed',
          parseError: errorMsg,
          parsedAt: new Date()
        });
        console.log('❌ Parse failed, error:', errorMsg);
      }
    } catch (err) {
      console.error('❌ Resume parser service error:', err.message);
      console.error('❌ Error name:', err.name);
      console.error('❌ Error code:', err.code);
      console.error('❌ Full error:', err);
      
      if (err.response) {
        console.error('❌ Response status:', err.response.status);
        console.error('❌ Response data:', JSON.stringify(err.response.data, null, 2));
        console.error('❌ Response headers:', err.response.headers);
      }
      
      if (err.request) {
        console.error('❌ Request made but no response received');
        console.error('❌ Request URL:', err.config?.url);
      }
      
      const errorMessage = err.response?.data?.detail || err.response?.data?.message || err.message || 'Resume parser service unavailable';
      console.error('❌ Final error message to save:', errorMessage);
      
      parseRecord = await ResumeParse.create({
        candidateId: profile.id,
        applicationId: null,
        resumeUrl: resumeUrl,
        parseStatus: 'failed',
        parseError: errorMessage,
        parsedAt: new Date()
      });
    }

    // Add extracted name, email, phone to response if parsing was successful
    let parseResponse = parseRecord ? (parseRecord.toJSON ? parseRecord.toJSON() : parseRecord) : {};
    
    // Only access parsed if it exists and parsing was successful
    if (parseRecord && parseRecord.parseStatus === 'completed' && parsed !== null && parsed !== undefined && parsed.success && parsed.data) {
      const data = parsed.data;
      parseResponse.extractedName = data.extracted_name || null;
      parseResponse.extractedEmail = data.extracted_email || null;
      parseResponse.extractedPhone = data.extracted_phone || null;
    }

    console.log('✅ [RESUME UPLOAD] Upload completed successfully');
    console.log('📊 [RESUME UPLOAD] Parse status:', parseRecord ? parseRecord.parseStatus : 'N/A');

    res.status(200).json({
      success: true,
      message: parseRecord && parseRecord.parseStatus === 'completed' ? 'Resume uploaded and parsed successfully.' : 'Resume uploaded; parsing failed.',
      data: { resumeUrl, parse: parseResponse },
    });
  } catch (error) {
    console.error('❌ [RESUME UPLOAD] Error uploading resume:', error);
    console.error('❌ [RESUME UPLOAD] Error name:', error.name);
    console.error('❌ [RESUME UPLOAD] Error message:', error.message);
    console.error('❌ [RESUME UPLOAD] Error stack:', error.stack);
    
    // Check for specific error types
    if (error.name === 'SequelizeValidationError') {
      console.error('❌ [RESUME UPLOAD] Validation errors:', error.errors);
      return res.status(400).json({ 
        success: false, 
        message: 'Validation error: ' + error.errors.map(e => e.message).join(', '),
        errors: process.env.NODE_ENV === 'development' ? error.errors : undefined
      });
    }
    
    if (error.name === 'SequelizeDatabaseError') {
      console.error('❌ [RESUME UPLOAD] Database error:', error.message);
      return res.status(500).json({ 
        success: false, 
        message: 'Database error occurred. Please try again.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    
    if (error.code === 'ENOENT') {
      console.error('❌ [RESUME UPLOAD] File not found:', error.path);
      return res.status(500).json({ 
        success: false, 
        message: 'File not found after upload. Please try again.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
