/**
 * Test Attempt Routes
 */
const express = require('express');
const router = express.Router();
const testAttemptController = require('../controllers/testAttemptController');
const { verifyToken } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(verifyToken);

router.post('/start', testAttemptController.startAttempt);
router.post('/answer', testAttemptController.submitAnswer);
router.post('/violation', testAttemptController.trackViolation);
router.post('/submit/:attemptId', testAttemptController.submitAttempt);
router.get('/:attemptId', testAttemptController.getAttempt);

module.exports = router;

