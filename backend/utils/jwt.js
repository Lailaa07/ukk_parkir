// ==========================================
// JWT TOKEN UTILITIES
// ==========================================

const jwt = require('jsonwebtoken');

/**
 * Generate JWT token untuk user
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id_user: user.id_user,
      username: user.username,
      nama_lengkap: user.nama_lengkap,
      role: user.role,
    },
    process.env.JWT_SECRET || 'your_secret_key_here',
    { expiresIn: process.env.JWT_EXPIRE || '24h' }
  );
};

/**
 * Verify JWT token
 */
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your_secret_key_here'
    );
    return decoded;
  } catch (err) {
    return null;
  }
};

module.exports = {
  generateToken,
  verifyToken,
};
