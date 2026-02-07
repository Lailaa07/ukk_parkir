// ==========================================
// VEHICLE CONTROLLER
// ==========================================

const pool = require('../config/database');

/**
 * Get semua kendaraan
 */
const getAllVehicles = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [vehicles] = await connection.execute(
        'SELECT * FROM tb_kendaraan ORDER BY created_at DESC'
      );

      return res.status(200).json({
        success: true,
        data: vehicles,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get vehicles error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Get vehicle by ID
 */
const getVehicleById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [vehicles] = await connection.execute(
        'SELECT * FROM tb_kendaraan WHERE id_kendaraan = ?',
        [req.params.id]
      );

      if (vehicles.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Kendaraan tidak ditemukan',
        });
      }

      return res.status(200).json({
        success: true,
        data: vehicles[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get vehicle error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Create kendaraan baru
 */
const createVehicle = async (req, res) => {
  try {
    const { no_plat, jenis_kendaraan, warna, pemilik } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'INSERT INTO tb_kendaraan (no_plat, jenis_kendaraan, warna, pemilik) VALUES (?, ?, ?, ?)',
        [no_plat, jenis_kendaraan, warna, pemilik]
      );

      return res.status(201).json({
        success: true,
        message: 'Kendaraan berhasil ditambahkan',
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({
          success: false,
          message: 'Nomor plat sudah terdaftar',
        });
      }
      throw err;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create vehicle error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Update kendaraan
 */
const updateVehicle = async (req, res) => {
  try {
    const { no_plat, jenis_kendaraan, warna, pemilik } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'UPDATE tb_kendaraan SET no_plat = ?, jenis_kendaraan = ?, warna = ?, pemilik = ? WHERE id_kendaraan = ?',
        [no_plat, jenis_kendaraan, warna, pemilik, req.params.id]
      );

      return res.status(200).json({
        success: true,
        message: 'Kendaraan berhasil diupdate',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update vehicle error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Delete kendaraan
 */
const deleteVehicle = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      await connection.execute('DELETE FROM tb_kendaraan WHERE id_kendaraan = ?', [req.params.id]);

      return res.status(200).json({
        success: true,
        message: 'Kendaraan berhasil dihapus',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete vehicle error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

module.exports = {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
