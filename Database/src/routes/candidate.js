/**
 * Candidate Routes
 * Routes for candidate dashboard, applications, tests, and recommendations
 */

const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  getCandidateApplications,
  getCandidateTests,
  getCandidateStats,
  getJobRecommendations
} = require('../controllers/candidateController');
const {
  getCandidateProfile,
  updateCandidateProfile
} = require('../controllers/profileController');

// All routes require authentication and candidate role
router.use(verifyToken);
router.use(requireRole('candidate'));

/**
 * @route   GET /api/candidate/applications
 * @desc    Get all applications for logged-in candidate
 * @access  Private (Candidate only)
 */
router.get('/applications', getCandidateApplications);

/**
 * @route   GET /api/candidate/tests
 * @desc    Get all test attempts for logged-in candidate
 * @access  Private (Candidate only)
 */
router.get('/tests', getCandidateTests);

/**
 * @route   GET /api/candidate/stats
 * @desc    Get dashboard statistics for logged-in candidate
 * @access  Private (Candidate only)
 */
router.get('/stats', getCandidateStats);

/**
 * @route   GET /api/candidate/recommendations
 * @desc    Get job recommendations for logged-in candidate
 * @access  Private (Candidate only)
 */
router.get('/recommendations', getJobRecommendations);

/**
 * @route   GET /api/candidate/profile
 * @desc    Get candidate profile
 * @access  Private (Candidate only)
 */
router.get('/profile', getCandidateProfile);

/**
 * @route   POST /api/candidate/profile
 * @desc    Update candidate profile
 * @access  Private (Candidate only)
 */
router.post('/profile', updateCandidateProfile);

module.exports = router;
