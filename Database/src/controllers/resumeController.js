/**
 * Resume Controller
 * Handles resume upload, parsing, and auto-filling candidate profile
 */

const { ResumeParse, CandidateProfile, User } = require('../models');
const axios = require('axios');
const FormData = require('form-data');
const path = require('path');
const fs = require('fs');
const fsPromises = require('fs').promises;

// Python Resume Parser Service URL
const RESUME_PARSER_URL = process.env.RESUME_PARSER_URL || 'http://localhost:8001';

/**
 * Upload and parse resume, then auto-fill candidate profile
 * POST /api/resumes/upload
 */
const uploadResume = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { applicationId } = req.body;

    console.log('🔐 User ID:', userId);
    console.log('📤 Request body:', req.body);
    console.log('📎 Request file:', req.file ? req.file.originalname : 'No file');

    // Get or create candidate profile
    let candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      // Create candidate profile if it doesn't exist
      candidate = await CandidateProfile.create({
        userId,
        skills: '',
        education: [],
        experience: [],
        totalExperience: 0
      });
      console.log('✅ Created new candidate profile:', candidate.id);
    }

    console.log('👤 Candidate ID:', candidate.id);

    // Check if file was uploaded
    if (!req.file) {
      console.error('❌ No file in request');
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please upload a PDF, DOC, or DOCX file.',
        debug: process.env.NODE_ENV === 'development' ? {
          body: req.body,
          contentType: req.headers['content-type']
        } : undefined
      });
    }

    console.log('📄 Resume uploaded:', req.file.originalname);
    console.log('📁 File saved at:', req.file.path);

    // Try to call Python Resume Parser Service
    let parseResult = null;
    let parseStatus = 'pending';
    let errorMessage = null;
    let parsedData = null;

    try {
      console.log('🔄 Calling resume parser service at:', RESUME_PARSER_URL);

      // Create form data for Python service
      const formData = new FormData();
      formData.append('file', fs.createReadStream(req.file.path), {
        filename: req.file.originalname,
        contentType: req.file.mimetype
      });

      // Call Python service
      const response = await axios.post(
        `${RESUME_PARSER_URL}/api/resume/parse`,
        formData,
        {
          headers: {
            ...formData.getHeaders()
          },
          timeout: 30000, // 30 second timeout
          maxContentLength: Infinity,
          maxBodyLength: Infinity
        }
      );

      parseResult = response.data;
      parseStatus = 'completed';
      parsedData = parseResult.data || {};
      console.log('✅ Resume parsed successfully');

    } catch (parseError) {
      console.error('❌ Resume parser service error:', parseError.message);
      parseStatus = 'failed';
      errorMessage = `Resume parser service unavailable: ${parseError.message}`;
    }

    // Save parse result to database (whether parsing succeeded or not)
    const resumeData = {
      candidateId: candidate.id,
      applicationId: applicationId || null,
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      parseStatus: parseStatus,
      errorMessage: errorMessage
    };

    // If parsing succeeded, extract and save parsed data
    if (parseStatus === 'completed' && parsedData) {
      resumeData.parsedData = parsedData;
      resumeData.contactEmail = parsedData.contact?.email || parsedData.email || null;
      resumeData.contactPhone = parsedData.contact?.phone || parsedData.phone || null;
      resumeData.totalExperience = parsedData.experience?.total_years || parsedData.total_experience || 0;
      resumeData.education = parsedData.education || [];
      resumeData.skills = parsedData.skills || [];
      resumeData.certifications = parsedData.certifications || [];
    }

    const resumeParse = await ResumeParse.create(resumeData);
    console.log('✅ Resume saved to database with ID:', resumeParse.id);

    // AUTO-FILL CANDIDATE PROFILE with parsed data
    if (parseStatus === 'completed' && parsedData) {
      const profileUpdateData = {};

      // Extract and format data for profile
      if (parsedData.contact?.phone || parsedData.phone) {
        profileUpdateData.phone = parsedData.contact?.phone || parsedData.phone;
      }

      if (parsedData.contact?.address || parsedData.address) {
        profileUpdateData.address = parsedData.contact?.address || parsedData.address;
      }

      if (parsedData.currentPosition || parsedData.current_position) {
        profileUpdateData.currentPosition = parsedData.currentPosition || parsedData.current_position;
      }

      if (parsedData.experience?.total_years || parsedData.total_experience) {
        profileUpdateData.totalExperience = parsedData.experience?.total_years || parsedData.total_experience;
      }

      if (parsedData.summary || parsedData.bio) {
        profileUpdateData.bio = parsedData.summary || parsedData.bio;
      }

      if (parsedData.skills && parsedData.skills.length > 0) {
        // Store skills as comma-separated string or JSON
        profileUpdateData.skills = Array.isArray(parsedData.skills)
          ? parsedData.skills.join(', ')
          : parsedData.skills;
      }

      if (parsedData.education && parsedData.education.length > 0) {
        profileUpdateData.education = parsedData.education;
      }

      if (parsedData.experience && parsedData.experience.entries) {
        profileUpdateData.experience = parsedData.experience.entries;
      } else if (parsedData.work_experience) {
        profileUpdateData.experience = parsedData.work_experience;
      }

      // Update resume URL
      profileUpdateData.resumeUrl = req.file.path;

      // Update candidate profile
      await candidate.update(profileUpdateData);
      console.log('✅ Candidate profile auto-filled with parsed data');
    }

    // Prepare structured response with parsed profile data
    const structuredData = {};

    if (parseStatus === 'completed' && parsedData) {
      structuredData.name = parsedData.name || parsedData.contact?.name || null;
      structuredData.email = parsedData.contact?.email || parsedData.email || null;
      structuredData.phone = parsedData.contact?.phone || parsedData.phone || null;
      structuredData.address = parsedData.contact?.address || parsedData.address || null;
      structuredData.currentPosition = parsedData.currentPosition || parsedData.current_position || null;
      structuredData.totalExperience = parsedData.experience?.total_years || parsedData.total_experience || 0;
      structuredData.bio = parsedData.summary || parsedData.bio || null;
      structuredData.skills = parsedData.skills || [];
      structuredData.education = parsedData.education || [];
      structuredData.experience = parsedData.experience?.entries || parsedData.work_experience || [];
      structuredData.certifications = parsedData.certifications || [];
    }

    res.status(200).json({
      success: true,
      message: parseStatus === 'completed'
        ? 'Resume uploaded and parsed successfully. Your profile has been auto-filled!'
        : 'Resume uploaded but parsing failed. You can manually fill your profile.',
      data: {
        parseId: resumeParse.id,
        fileName: req.file.originalname,
        parseStatus: parseStatus,
        parsedData: structuredData,
        profileAutoFilled: parseStatus === 'completed'
      }
    });

  } catch (error) {
    console.error('❌ Resume upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload resume: ' + error.message
    });
  }
};

/**
 * Get parsed resume by ID
 * GET /api/resumes/:id
 */
const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const resume = await ResumeParse.findOne({
      where: { id },
      include: [
        {
          model: CandidateProfile,
          as: 'candidate',
          include: [{ model: User, as: 'user' }]
        }
      ]
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check ownership (candidate, employer, or admin can view)
    const candidate = await CandidateProfile.findOne({ where: { userId } });
    const isOwner = candidate && resume.candidateId === candidate.id;
    const isEmployerOrAdmin = ['employer', 'admin'].includes(req.user.role);

    if (!isOwner && !isEmployerOrAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: resume
    });

  } catch (error) {
    console.error('❌ Get resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resume: ' + error.message
    });
  }
};

/**
 * Get all resumes for current candidate
 * GET /api/resumes/my-resumes
 */
const getMyResumes = async (req, res) => {
  try {
    const userId = req.user.userId;

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate profile not found'
      });
    }

    const resumes = await ResumeParse.findAll({
      where: { candidateId: candidate.id },
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: resumes
    });

  } catch (error) {
    console.error('❌ Get my resumes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resumes: ' + error.message
    });
  }
};

/**
 * Delete resume
 * DELETE /api/resumes/:id
 */
const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate profile not found'
      });
    }

    const resume = await ResumeParse.findOne({
      where: {
        id,
        candidateId: candidate.id
      }
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found or access denied'
      });
    }

    // Delete file from disk
    try {
      if (resume.filePath && fs.existsSync(resume.filePath)) {
        await fsPromises.unlink(resume.filePath);
        console.log('✅ File deleted:', resume.filePath);
      }
    } catch (err) {
      console.warn('⚠️  Could not delete file:', err.message);
    }

    await resume.destroy();

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully'
    });

  } catch (error) {
    console.error('❌ Delete resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete resume: ' + error.message
    });
  }
};

// Export all functions
module.exports = {
  uploadResume,
  getResumeById,
  getMyResumes,
  deleteResume
};
