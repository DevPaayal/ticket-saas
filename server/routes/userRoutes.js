const express = require('express');
const router = express.Router();
const { getAgents } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/agents', protect, getAgents);

module.exports = router;