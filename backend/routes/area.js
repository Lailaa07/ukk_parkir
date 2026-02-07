// ==========================================
// AREA ROUTES
// ==========================================

const express = require('express');
const { 
  getAllArea, 
  getAreaById, 
  createArea, 
  updateArea, 
  deleteArea 
} = require('../controllers/areaController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/area
 * Get semua area
 */
router.get('/', getAllArea);

/**
 * GET /api/area/:id
 * Get area by ID
 */
router.get('/:id', getAreaById);

/**
 * POST /api/area
 * Create area baru (ADMIN only)
 */
router.post('/', authenticate, authorize(['ADMIN']), createArea);

/**
 * PUT /api/area/:id
 * Update area (ADMIN only)
 */
router.put('/:id', authenticate, authorize(['ADMIN']), updateArea);

/**
 * DELETE /api/area/:id
 * Delete area (ADMIN only)
 */
router.delete('/:id', authenticate, authorize(['ADMIN']), deleteArea);

module.exports = router;
