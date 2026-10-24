const express = require('express');
const router = express.Router();
const { createTicket, getTickets } = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

// Apply 'protect' to both GET and POST requests on the root '/' route
router.route('/')
  .get(protect, getTickets)
  .post(protect, createTicket);

module.exports = router;