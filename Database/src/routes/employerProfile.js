// src/routes/employerProfile.js
const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const employerController = require('../controllers/employerProfileController');
const jobController = require('../controllers/jobController');

// POST /api/employer/profile – create or update employer profile
router.post('/profile', verifyToken, requireRole('employer'), employerController.createOrUpdateEmployerProfile);

// GET /api/employer/profile – get the logged‑in employer’s profile
router.get('/profile', verifyToken, requireRole('employer'), employerController.getEmployerProfile);

// POST /api/employer/job – create a new job posting
router.post('/job', verifyToken, requireRole('employer'), jobController.createJob);

// GET /api/employer/jobs – list all jobs posted by the logged‑in employer
router.get('/jobs', verifyToken, requireRole('employer'), jobController.getEmployerJobs);

// GET /api/employer/jobs/:jobId/applications – get all applications for a specific job
router.get('/jobs/:jobId/applications', verifyToken, requireRole('employer'), jobController.getJobApplications);

// PUT /api/employer/applications/:applicationId/status – update application status
router.put('/applications/:applicationId/status', verifyToken, requireRole('employer'), jobController.updateApplicationStatus);

module.exports = router;
