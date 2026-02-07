// ==========================================
// BACKEND SERVER - Sistem Parkir
// ==========================================
// Express.js + MySQL dengan struktur modular (MVC)

const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import config, middleware, dan routes
const pool = require('./config/database');
const { authenticate, authorize } = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const tarifRoutes = require('./routes/tarif');
const areaRoutes = require('./routes/area');
const vehicleRoutes = require('./routes/vehicle');
const transactionRoutes = require('./routes/transaction');
const logRoutes = require('./routes/log');

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// HEALTH CHECK
// ==========================================
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server berjalan dengan baik',
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// API ROUTES
// ==========================================

// Auth routes (Public)
app.use('/api/auth', authRoutes);

// User routes (Protected - ADMIN only)
app.use('/api/users', userRoutes);

// Tarif routes (Public read, Protected write)
app.use('/api/tarif', tarifRoutes);

// Area routes (Public read, Protected write)
app.use('/api/area', areaRoutes);

// Vehicle routes (Public read, Protected write)
app.use('/api/vehicle', vehicleRoutes);

// Transaction routes (Protected)
app.use('/api/transaction', transactionRoutes);

// Log routes (Protected - ADMIN only)
app.use('/api/log', logRoutes);

// ==========================================
// ERROR HANDLING
// ==========================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan',
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan server',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Structure: Controllers, Routes, Middleware, Config`);
  console.log(`✅ Ready to receive requests from frontend`);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});
