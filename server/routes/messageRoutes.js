const express = require('express');
const router = express.Router();
const { getMessages, createMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

// Routes will look like: /api/messages/:ticketId
router.route('/:ticketId')
  .get(protect, getMessages)
  .post(protect, createMessage);

module.exports = router;