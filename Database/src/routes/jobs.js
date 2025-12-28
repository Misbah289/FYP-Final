const express = require('express');
const router = express.Router();
const { optionalAuth, verifyToken, requireRole } = require('../middleware/authMiddleware');
const jobSearchController = require('../controllers/jobSearchController');
const jobController = require('../controllers/jobController');

router.get('/', optionalAuth, jobSearchController.getJobs);
router.get('/:id', optionalAuth, jobSearchController.getJobById);
router.post('/:jobId/apply', verifyToken, requireRole('candidate'), jobController.applyToJob);
router.post('/', verifyToken, requireRole('employer'), jobController.createJob);

module.exports = router;
