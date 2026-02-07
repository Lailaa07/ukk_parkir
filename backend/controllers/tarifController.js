// ==========================================
// TARIF CONTROLLER
// ==========================================

const pool = require('../config/database');

/**
 * Get semua tarif
 */
const getAllTarif = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [tarifs] = await connection.execute(
        'SELECT * FROM tb_tarif ORDER BY jenis_kendaraan'
      );

      return res.status(200).json({
        success: true,
        data: tarifs,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get tarifs error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Get tarif by ID
 */
const getTarifById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [tarifs] = await connection.execute(
        'SELECT * FROM tb_tarif WHERE id_tarif = ?',
        [req.params.id]
      );

      if (tarifs.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Tarif tidak ditemukan',
        });
      }

      return res.status(200).json({
        success: true,
        data: tarifs[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get tarif error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Create tarif baru
 */
const createTarif = async (req, res) => {
  try {
    const { jenis_kendaraan, tarif_per_jam, tarif_per_hari, keterangan } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'INSERT INTO tb_tarif (jenis_kendaraan, tarif_per_jam, tarif_per_hari, keterangan) VALUES (?, ?, ?, ?)',
        [jenis_kendaraan, tarif_per_jam, tarif_per_hari, keterangan]
      );

      return res.status(201).json({
        success: true,
        message: 'Tarif berhasil ditambahkan',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create tarif error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Update tarif
 */
const updateTarif = async (req, res) => {
  try {
    const { jenis_kendaraan, tarif_per_jam, tarif_per_hari, keterangan } = req.body;

    const connection = await pool.getConnection();
    
    try {
      await connection.execute(
        'UPDATE tb_tarif SET jenis_kendaraan = ?, tarif_per_jam = ?, tarif_per_hari = ?, keterangan = ? WHERE id_tarif = ?',
        [jenis_kendaraan, tarif_per_jam, tarif_per_hari, keterangan, req.params.id]
      );

      return res.status(200).json({
        success: true,
        message: 'Tarif berhasil diupdate',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update tarif error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Delete tarif
 */
const deleteTarif = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      await connection.execute('DELETE FROM tb_tarif WHERE id_tarif = ?', [req.params.id]);

      return res.status(200).json({
        success: true,
        message: 'Tarif berhasil dihapus',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete tarif error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

module.exports = {
  getAllTarif,
  getTarifById,
  createTarif,
  updateTarif,
  deleteTarif,
};
