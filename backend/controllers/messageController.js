const Message = require('../models/Message');

// @route GET /api/messages/:otherUserId  (chat history between logged-in user and another user)
const getConversation = async (req, res) => {
  try {
    const conversationId = [req.user._id.toString(), req.params.otherUserId].sort().join('_');
    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    return res.status(200).json(messages);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch conversation', error: error.message });
  }
};

module.exports = { getConversation };
