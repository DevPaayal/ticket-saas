const Message = require('../models/Message');
const Ticket = require('../models/Ticket');

const getMessages = async (req, res) => {
  try {
    const { ticketId } = req.params;

    // RBAC Security Check
    if (req.user.role === 'customer') {
      const ticket = await Ticket.findById(ticketId);
      // If ticket doesn't exist, or doesn't belong to this customer, block access
      if (!ticket || ticket.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Access denied to this ticket' });
      }
    }
    
    const messages = await Message.find({ 
      ticketId, 
      organizationId: req.user.organizationId 
    }).populate('senderId', 'name').sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch messages' });
  }
};

const createMessage = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { message } = req.body;

    const newMessage = await Message.create({
      ticketId,
      message,
      senderId: req.user.id,
      organizationId: req.user.organizationId
    });

    // Populate sender name before sending to clients
    await newMessage.populate('senderId', 'name');

    // Emit the message in real-time ONLY to users in this specific ticket's room
    req.io.to(ticketId).emit('newMessage', newMessage);

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: 'Failed to send message' });
  }
};

module.exports = { getMessages, createMessage };