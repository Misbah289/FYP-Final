/**
 * Test Routes
 */
const express = require('express');
const router = express.Router();
const testController = require('../controllers/testController');
const testQuestionController = require('../controllers/testQuestionController');
const { verifyToken } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(verifyToken);

// Test routes
router.post('/', testController.createTest);
router.get('/job/:jobId', testController.getJobTests);
router.get('/:testId', testController.getTest);
router.put('/:testId', testController.updateTest);
router.delete('/:testId', testController.deleteTest);

// Question routes
router.post('/:testId/questions', testQuestionController.addQuestion);
router.get('/:testId/questions', testQuestionController.getTestQuestions);
router.put('/questions/:questionId', testQuestionController.updateQuestion);
router.delete('/questions/:questionId', testQuestionController.deleteQuestion);

module.exports = router;

