// src/routes/candidateProfile.js
const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const candidateProfileController = require('../controllers/candidateProfileController');
const candidateController = require('../controllers/candidateController');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create upload middleware
const uploadDir = path.join(__dirname, '../uploads/resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    // req.user will be set by verifyToken middleware
    cb(null, `resume-${req.user?.userId || 'unknown'}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.pdf', '.doc', '.docx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// Profile routes
// POST /api/candidate/profile – create or update candidate profile
router.post('/profile', verifyToken, requireRole('candidate'), candidateProfileController.createOrUpdateCandidateProfile);
router.put('/profile', verifyToken, requireRole('candidate'), candidateProfileController.createOrUpdateCandidateProfile);

// GET /api/candidate/profile – get the logged‑in candidate's profile
router.get('/profile', verifyToken, requireRole('candidate'), candidateProfileController.getCandidateProfile);

// POST /api/candidate/upload – upload resume (PDF/DOC/DOCX ≤ 5 MB)
// Accept 'file' field name (matches frontend)
router.post('/upload', verifyToken, requireRole('candidate'), upload.single('file'), candidateProfileController.uploadResume);

// Dashboard data routes
// GET /api/candidate/applications – get all applications for logged-in candidate
router.get('/applications', verifyToken, requireRole('candidate'), candidateController.getCandidateApplications);

// GET /api/candidate/tests – get all test attempts for logged-in candidate
router.get('/tests', verifyToken, requireRole('candidate'), candidateController.getCandidateTests);

// GET /api/candidate/stats – get dashboard statistics
router.get('/stats', verifyToken, requireRole('candidate'), candidateController.getCandidateStats);

// GET /api/candidate/recommendations – get job recommendations
router.get('/recommendations', verifyToken, requireRole('candidate'), candidateController.getJobRecommendations);

module.exports = router;
