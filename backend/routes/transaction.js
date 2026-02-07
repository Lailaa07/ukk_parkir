// ==========================================
// TRANSACTION ROUTES
// ==========================================

const express = require('express');
const { 
  getAllTransactions, 
  getTransactionById, 
  createTransaction, 
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/transaction
 * Get semua transaksi (dengan optional filter date)
 */
router.get('/', authenticate, getAllTransactions);

/**
 * GET /api/transaction/:id
 * Get transaction by ID
 */
router.get('/:id', authenticate, getTransactionById);

/**
 * POST /api/transaction
 * Create transaction (kendaraan masuk)
 */
router.post('/', authenticate, authorize(['PETUGAS', 'OPERATOR', 'ADMIN']), createTransaction);

/**
 * PUT /api/transaction/:id
 * Update transaction (kendaraan keluar)
 */
router.put('/:id', authenticate, authorize(['PETUGAS', 'OPERATOR', 'ADMIN']), updateTransaction);

/**
 * DELETE /api/transaction/:id
 * Hapus transaksi
 */
router.delete('/:id', authenticate, authorize(['PETUGAS', 'OPERATOR', 'ADMIN']), deleteTransaction);

module.exports = router;
