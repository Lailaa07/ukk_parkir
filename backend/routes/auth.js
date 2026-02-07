// ==========================================
// AUTH ROUTES
// ==========================================

const express = require('express');
const { login, logout } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/auth/login
 * Login user dengan username dan password
 */
router.post('/login', login);

/**
 * POST /api/auth/logout
 * Logout user
 */
router.post('/logout', authenticate, logout);

module.exports = router;
