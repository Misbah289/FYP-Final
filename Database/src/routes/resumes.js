/**
 * Resume Routes
 * Handles resume upload, parsing, and management
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const resumeController = require('../controllers/resumeController');
const { verifyToken } = require('../middleware/authMiddleware');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'resumes');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `resume-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

/**
 * @route   POST /api/resumes/upload
 * @desc    Upload and parse resume
 * @access  Private (Candidate only)
 * @note    Accepts both 'file' and 'resume' field names for compatibility
 */
router.post('/upload', verifyToken, (req, res, next) => {
  // Try to handle both 'file' and 'resume' field names
  const uploadMiddleware = upload.single('file');
  uploadMiddleware(req, res, (err) => {
    if (err) {
      // Log detailed error for debugging
      console.error('❌ Resume upload error:', {
        error: err.message,
        field: err.field,
        storageErrors: err.storageErrors
      });

      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds 5MB limit.'
        });
      }

      if (err.message.includes('Invalid file type')) {
        return res.status(400).json({
          success: false,
          message: 'Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || 'File upload failed.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
    next();
  });
}, resumeController.uploadResume);

/**
 * @route   GET /api/resumes/my-resumes
 * @desc    Get all resumes for current candidate
 * @access  Private (Candidate only)
 */
router.get('/my-resumes', verifyToken, resumeController.getMyResumes);

/**
 * @route   GET /api/resumes/:id
 * @desc    Get specific resume by ID
 * @access  Private
 */
router.get('/:id', verifyToken, resumeController.getResumeById);

/**
 * @route   DELETE /api/resumes/:id
 * @desc    Delete resume
 * @access  Private (Candidate only - own resumes)
 */
router.delete('/:id', verifyToken, resumeController.deleteResume);

module.exports = router;
