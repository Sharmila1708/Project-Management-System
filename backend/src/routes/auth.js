const express = require('express');
const router = express.Router();
const { register, login, logout, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { registerValidators, loginValidators } = require('../validators/authValidators');
const { validate } = require('../middleware/validate');

// POST /api/auth/register
router.post('/register', authLimiter, registerValidators, validate, register);

// POST /api/auth/login
router.post('/login', authLimiter, loginValidators, validate, login);

// POST /api/auth/logout
router.post('/logout', authenticate, logout);

// GET /api/auth/me
router.get('/me', authenticate, getMe);

module.exports = router;
