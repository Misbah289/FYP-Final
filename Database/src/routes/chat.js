const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const chatController = require('../controllers/chatController');

router.get('/conversations', verifyToken, chatController.getConversations);
router.post('/conversations', verifyToken, chatController.createConversation);
router.delete('/conversations/:id', verifyToken, chatController.deleteConversation);
router.get('/history/:id', verifyToken, chatController.getHistory);
router.post('/send', verifyToken, chatController.send);

module.exports = router;
