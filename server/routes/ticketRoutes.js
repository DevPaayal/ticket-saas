const express = require('express');
const router = express.Router();
const { createTicket, getTickets, getTicketById, updateTicket } = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(protect, getTickets)
  .post(protect, createTicket);

router.route('/:id')
  .get(protect, getTicketById)
  .patch(protect, updateTicket);

module.exports = router;