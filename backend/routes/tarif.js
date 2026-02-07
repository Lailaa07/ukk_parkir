// ==========================================
// TARIF ROUTES
// ==========================================

const express = require('express');
const { 
  getAllTarif, 
  getTarifById, 
  createTarif, 
  updateTarif, 
  deleteTarif 
} = require('../controllers/tarifController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/tarif
 * Get semua tarif
 */
router.get('/', getAllTarif);

/**
 * GET /api/tarif/:id
 * Get tarif by ID
 */
router.get('/:id', getTarifById);

/**
 * POST /api/tarif
 * Create tarif baru (ADMIN only)
 */
router.post('/', authenticate, authorize(['ADMIN']), createTarif);

/**
 * PUT /api/tarif/:id
 * Update tarif (ADMIN only)
 */
router.put('/:id', authenticate, authorize(['ADMIN']), updateTarif);

/**
 * DELETE /api/tarif/:id
 * Delete tarif (ADMIN only)
 */
router.delete('/:id', authenticate, authorize(['ADMIN']), deleteTarif);

module.exports = router;
