const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const paymentController = require('../controllers/paymentController');

router.post('/create-session', verifyToken, requireRole('employer', 'admin'), paymentController.createSession);

module.exports = router;
