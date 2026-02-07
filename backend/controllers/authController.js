// ==========================================
// AUTHENTICATION CONTROLLER
// ==========================================

const bcryptjs = require('bcryptjs');
const pool = require('../config/database');
const { generateToken } = require('../utils/jwt');

/**
 * Controller untuk login
 */
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validasi input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username dan password harus diisi',
      });
    }

    const connection = await pool.getConnection();
    
    try {
      // Cari user di database
      const [users] = await connection.execute(
        'SELECT * FROM tb_user WHERE username = ?',
        [username]
      );

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Username atau password salah',
        });
      }

      const user = users[0];

      // Verifikasi password
      const passwordMatch = await bcryptjs.compare(password, user.password);

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: 'Username atau password salah',
        });
      }

      // Cek status aktif
      if (!user.status_aktif) {
        return res.status(403).json({
          success: false,
          message: 'User tidak aktif',
        });
      }

      // Generate token
      const token = generateToken(user);

      // Log aktivitas
      await connection.execute(
        'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
        [user.id_user, 'Login']
      );

      return res.status(200).json({
        success: true,
        message: 'Login berhasil',
        token,
        user: {
          id_user: user.id_user,
          username: user.username,
          nama_lengkap: user.nama_lengkap,
          role: user.role,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
      error: error.message,
    });
  }
};

/**
 * Controller untuk logout
 */
const logout = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      // Log aktivitas
      await connection.execute(
        'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
        [req.user.id_user, 'Logout']
      );

      return res.status(200).json({
        success: true,
        message: 'Logout berhasil',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

module.exports = {
  login,
  logout,
};
