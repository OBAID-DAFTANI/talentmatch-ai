const express = require('express');
const router = express.Router();
const { getConversation } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.get('/:otherUserId', protect, getConversation);

module.exports = router;
