const User = require('../models/User');

const getAgents = async (req, res) => {
  try {
    const agents = await User.find({
      organizationId: req.user.organizationId,
      role: { $in: ['admin', 'agent'] }
    }).select('-password'); 
    
    res.json(agents);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch agents' });
  }
};

module.exports = { getAgents };