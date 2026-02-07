// ==========================================
// USER ROUTES
// ==========================================

const express = require('express');
const { 
  getAllUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  deleteUser 
} = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/users
 * Get semua user (ADMIN only)
 */
router.get('/', authenticate, authorize(['ADMIN']), getAllUsers);

/**
 * GET /api/users/:id
 * Get user by ID (ADMIN only)
 */
router.get('/:id', authenticate, authorize(['ADMIN']), getUserById);

/**
 * POST /api/users
 * Create user baru (ADMIN only)
 */
router.post('/', authenticate, authorize(['ADMIN']), createUser);

/**
 * PUT /api/users/:id
 * Update user (ADMIN only)
 */
router.put('/:id', authenticate, authorize(['ADMIN']), updateUser);

/**
 * DELETE /api/users/:id
 * Delete user (ADMIN only)
 */
router.delete('/:id', authenticate, authorize(['ADMIN']), deleteUser);

module.exports = router;
