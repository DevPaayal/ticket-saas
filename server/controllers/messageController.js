const Message = require('../models/Message');

const getMessages = async (req, res) => {
  try {
    const { ticketId } = req.params;
    
    // Multi-tenancy: Only fetch messages if they belong to the user's organization
    const messages = await Message.find({ 
      ticketId, 
      organizationId: req.user.organizationId 
    }).populate('senderId', 'name').sort({ createdAt: 1 }); // Oldest first (chat style)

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