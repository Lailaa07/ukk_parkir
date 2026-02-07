// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

const { verifyToken } = require('../utils/jwt');

/**
 * Middleware untuk verify token
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'Token tidak ditemukan',
    });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid atau sudah expired',
    });
  }

  req.user = decoded;
  next();
};

/**
 * Middleware untuk check role
 */
const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Hanya ${allowedRoles.join(', ')} yang bisa akses`,
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize,
};
