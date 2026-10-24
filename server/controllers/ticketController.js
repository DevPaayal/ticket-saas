const Ticket = require('../models/Ticket');

const createTicket = async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    const ticket = await Ticket.create({
      title,
      description,
      priority: priority || 'low',
      createdBy: req.user.id,
      organizationId: req.user.organizationId
    });

    req.io.to(req.user.organizationId).emit('newTicket', ticket);

    res.status(201).json(ticket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to create ticket' });
  }
};

const getTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ organizationId: req.user.organizationId })
      .populate('createdBy', 'name email') 
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 }); 

    res.json(tickets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch tickets' });
  }
};

module.exports = { createTicket, getTickets };