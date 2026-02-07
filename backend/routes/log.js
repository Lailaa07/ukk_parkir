// ==========================================
// LOG ROUTES
// ==========================================

const express = require('express');
const { getAllLogs } = require('../controllers/logController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/log
 * Get semua logs (ADMIN only, dengan optional filter userId)
 */
router.get('/', authenticate, authorize(['ADMIN']), getAllLogs);

module.exports = router;
