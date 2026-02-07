// ==========================================
// VEHICLE ROUTES
// ==========================================

const express = require('express');
const { 
  getAllVehicles, 
  getVehicleById, 
  createVehicle, 
  updateVehicle, 
  deleteVehicle 
} = require('../controllers/vehicleController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/vehicle
 * Get semua kendaraan
 */
router.get('/', getAllVehicles);

/**
 * GET /api/vehicle/:id
 * Get vehicle by ID
 */
router.get('/:id', getVehicleById);

/**
 * POST /api/vehicle
 * Create vehicle baru (OPERATOR only)
 */
router.post('/', authenticate, authorize(['PETUGAS', 'ADMIN']), createVehicle);

/**
 * PUT /api/vehicle/:id
 * Update vehicle (OPERATOR, ADMIN only)
 */
router.put('/:id', authenticate, authorize(['PETUGAS', 'ADMIN']), updateVehicle);

/**
 * DELETE /api/vehicle/:id
 * Delete vehicle (ADMIN only)
 */
router.delete('/:id', authenticate, authorize(['ADMIN']), deleteVehicle);

module.exports = router;
