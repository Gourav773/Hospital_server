const express = require('express');
const router = express.Router();

const { chatWithAI, chatRateLimiter } = require('../controllers/chatController');

router.post('/', chatRateLimiter, chatWithAI);

module.exports = router;