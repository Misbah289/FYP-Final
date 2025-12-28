const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const testStartController = require('../controllers/testStartController');
const testFlowController = require('../controllers/testFlowController');

router.post('/start', verifyToken, requireRole('candidate'), testStartController.start);
router.post('/submit', verifyToken, requireRole('candidate'), testFlowController.submit);
router.get('/results/:session_id', verifyToken, requireRole('candidate'), testFlowController.results);
router.post('/retry/:candidate_id', verifyToken, requireRole('candidate'), testFlowController.retry);

module.exports = router;
