// ==========================================
// USER CONTROLLER
// ==========================================

const bcryptjs = require('bcryptjs');
const pool = require('../config/database');

/**
 * Get semua users
 */
const getAllUsers = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [users] = await connection.execute(
        'SELECT id_user, username, nama_lengkap, role, status_aktif, created_at FROM tb_user ORDER BY created_at DESC'
      );

      return res.status(200).json({
        success: true,
        data: users,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Get user by ID
 */
const getUserById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [users] = await connection.execute(
        'SELECT id_user, username, nama_lengkap, role, status_aktif FROM tb_user WHERE id_user = ?',
        [req.params.id]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User tidak ditemukan',
        });
      }

      return res.status(200).json({
        success: true,
        data: users[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Create user baru
 */
const createUser = async (req, res) => {
  try {
    const { username, password, nama_lengkap, role } = req.body;

    // Validasi
    if (!username || !password || !nama_lengkap || !role) {
      return res.status(400).json({
        success: false,
        message: 'Semua field harus diisi',
      });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'INSERT INTO tb_user (username, password, nama_lengkap, role) VALUES (?, ?, ?, ?)',
        [username, hashedPassword, nama_lengkap, role]
      );

      // Log aktivitas
      await connection.execute(
        'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
        [req.user.id_user, `Tambah user ${username}`]
      );

      return res.status(201).json({
        success: true,
        message: 'User berhasil ditambahkan',
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({
          success: false,
          message: 'Username sudah terdaftar',
        });
      }
      throw err;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Update user
 */
const updateUser = async (req, res) => {
  try {
    const { nama_lengkap, role, status_aktif } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'UPDATE tb_user SET nama_lengkap = ?, role = ?, status_aktif = ? WHERE id_user = ?',
        [nama_lengkap, role, status_aktif, req.params.id]
      );

      await connection.execute(
        'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
        [req.user.id_user, `Update user ID ${req.params.id}`]
      );

      return res.status(200).json({
        success: true,
        message: 'User berhasil diupdate',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Delete user
 */
const deleteUser = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      await connection.execute('DELETE FROM tb_user WHERE id_user = ?', [req.params.id]);

      await connection.execute(
        'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
        [req.user.id_user, `Hapus user ID ${req.params.id}`]
      );

      return res.status(200).json({
        success: true,
        message: 'User berhasil dihapus',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
