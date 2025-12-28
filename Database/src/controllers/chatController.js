const { ChatConversation, ChatMessage } = require('../models');
const { Op } = require('sequelize');

exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const skip = Number(req.query.skip || 0);
    const limit = Number(req.query.limit || 20);
    const conversations = await ChatConversation.findAll({
      where: { userId },
      order: [['updated_at', 'DESC']],
      limit,
      offset: skip
    });
    res.json(conversations);
  } catch (e) {
    res.status(500).json({ message: 'Failed to fetch conversations' });
  }
};

exports.createConversation = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const title = req.body.title || null;
    const conv = await ChatConversation.create({ userId, title });
    res.status(201).json(conv);
  } catch (e) {
    res.status(500).json({ message: 'Failed to create conversation' });
  }
};

exports.deleteConversation = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const id = req.params.id;
    const conv = await ChatConversation.findOne({ where: { id, userId } });
    if (!conv) return res.status(404).json({ message: 'Conversation not found' });
    await ChatMessage.destroy({ where: { conversationId: id } });
    await conv.destroy();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ message: 'Failed to delete conversation' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const id = req.params.id;
    const conv = await ChatConversation.findOne({ where: { id, userId } });
    if (!conv) return res.status(404).json({ message: 'Conversation not found' });
    const messages = await ChatMessage.findAll({ where: { conversationId: id }, order: [['created_at', 'ASC']] });
    res.json({ conversation: conv, messages });
  } catch (e) {
    res.status(500).json({ message: 'Failed to fetch conversation history' });
  }
};

exports.send = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { message, conversation_id } = req.body;
    let convId = conversation_id;
    let conv;
    if (!convId) {
      conv = await ChatConversation.create({ userId, title: null });
      convId = conv.id;
    } else {
      conv = await ChatConversation.findOne({ where: { id: convId, userId } });
      if (!conv) return res.status(404).json({ message: 'Conversation not found' });
    }
    const userMsg = await ChatMessage.create({ conversationId: convId, role: 'user', content: message });
    await conv.update({ messageCount: conv.messageCount + 1 });
    const replyText = 'Thanks for your message. This is a placeholder response.';
    const aiMsg = await ChatMessage.create({ conversationId: convId, role: 'assistant', content: replyText });
    await conv.update({ messageCount: conv.messageCount + 1 });
    res.status(200).json({ data: { conversation_id: convId, ai_message: aiMsg } });
  } catch (e) {
    res.status(500).json({ message: 'Failed to send message' });
  }
};

