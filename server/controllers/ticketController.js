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
    let query = { organizationId: req.user.organizationId };

    if (req.user.role === 'customer') {
      query.createdBy = req.user.id;
    }

    const tickets = await Ticket.find(query)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch tickets' });
  }
};

const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ 
      _id: req.params.id, 
      organizationId: req.user.organizationId 
    })
    .populate('createdBy', 'name email')
    .populate('assignedTo', 'name email');
    
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch ticket' });
  }
};

const updateTicket = async (req, res) => {
  try {
    const { status, assignedTo } = req.body;
    const ticket = await Ticket.findOne({ 
      _id: req.params.id, 
      organizationId: req.user.organizationId 
    });

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    if (req.user.role === 'customer' && assignedTo) {
      return res.status(403).json({ message: 'Customers cannot assign tickets' });
    }

    if (status) ticket.status = status;
    if (assignedTo) ticket.assignedTo = assignedTo;

    await ticket.save();

    const updatedTicket = await Ticket.findById(ticket._id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    req.io.to(req.user.organizationId).emit('ticketUpdated', updatedTicket);

    res.json(updatedTicket);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update ticket' });
  }
};

module.exports = { createTicket, getTickets, getTicketById, updateTicket };
