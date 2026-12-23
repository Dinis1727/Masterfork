const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { createRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();
const MINUTE = 60_000;

router.post('/register', createRateLimiter({ windowMs: 60 * MINUTE, max: 10 }), authController.register);
router.post('/login', createRateLimiter({ windowMs: 15 * MINUTE, max: 10 }), authController.login);
router.put('/profile', createRateLimiter({ windowMs: 15 * MINUTE, max: 20 }), authenticate, authController.profile);
router.get('/me', authenticate, authController.me);

module.exports = router;
