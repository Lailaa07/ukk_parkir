// ==========================================
// AREA CONTROLLER
// ==========================================

const pool = require('../config/database');

/**
 * Get semua area
 */
const getAllArea = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [areas] = await connection.execute(
        'SELECT * FROM tb_area_parkir ORDER BY nama_area'
      );

      return res.status(200).json({
        success: true,
        data: areas,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get areas error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Get area by ID
 */
const getAreaById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [areas] = await connection.execute(
        'SELECT * FROM tb_area_parkir WHERE id_area = ?',
        [req.params.id]
      );

      if (areas.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Area tidak ditemukan',
        });
      }

      return res.status(200).json({
        success: true,
        data: areas[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get area error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Create area baru
 */
const createArea = async (req, res) => {
  try {
    const { nama_area, kapasitas } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'INSERT INTO tb_area_parkir (nama_area, kapasitas, tersedia) VALUES (?, ?, ?)',
        [nama_area, kapasitas, kapasitas]
      );

      return res.status(201).json({
        success: true,
        message: 'Area berhasil ditambahkan',
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({
          success: false,
          message: 'Nama area sudah ada',
        });
      }
      throw err;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create area error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Update area
 */
const updateArea = async (req, res) => {
  try {
    const { nama_area, kapasitas, tersedia } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'UPDATE tb_area_parkir SET nama_area = ?, kapasitas = ?, tersedia = ? WHERE id_area = ?',
        [nama_area, kapasitas, tersedia, req.params.id]
      );

      return res.status(200).json({
        success: true,
        message: 'Area berhasil diupdate',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update area error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Delete area
 */
const deleteArea = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      await connection.execute('DELETE FROM tb_area_parkir WHERE id_area = ?', [req.params.id]);

      return res.status(200).json({
        success: true,
        message: 'Area berhasil dihapus',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete area error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

module.exports = {
  getAllArea,
  getAreaById,
  createArea,
  updateArea,
  deleteArea,
};
