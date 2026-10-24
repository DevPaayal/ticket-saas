const jwt = require('jsonwebtoken');

const protect = async (req, res, next) => {
  try {
    let token;
    
    // Check if the token is passed in the headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]; // Remove "Bearer " prefix
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the decoded payload to req.user.
    // When we generate this token upon login, we will include the organizationId.
    // This ensures req.user.organizationId is available for EVERY authenticated route.
    req.user = decoded;

    next(); // Move on to the actual route handler
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };