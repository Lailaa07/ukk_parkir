// ==========================================
// TRANSACTION CONTROLLER - IMPROVED VERSION
// ==========================================
// File: backend/controllers/transactionController.js
// 
// PENAMBAHAN:
// 1. Validasi area tidak penuh sebelum insert
// 2. Error handling yang lebih baik
// 3. Response yang lebih informatif

const pool = require('../config/database');

/**
 * Get semua transaksi
 */
const getAllTransactions = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = 'SELECT * FROM tb_transaksi WHERE 1=1';
    const params = [];

    if (startDate && endDate) {
      query += ' AND DATE(waktu_masuk) BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    query += ' ORDER BY waktu_masuk DESC';

    const connection = await pool.getConnection();
    
    try {
      const [transactions] = await connection.execute(query, params);

      return res.status(200).json({
        success: true,
        data: transactions,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get transactions error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Get transaction by ID
 */
const getTransactionById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      const [transactions] = await connection.execute(
        'SELECT * FROM tb_transaksi WHERE id_transaksi = ?',
        [req.params.id]
      );

      if (transactions.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Transaksi tidak ditemukan',
        });
      }

      return res.status(200).json({
        success: true,
        data: transactions[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get transaction error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Create transaksi (kendaraan masuk)
 * WITH VALIDASI: Area tidak penuh
 */
const createTransaction = async (req, res) => {
  try {
    const { no_plat, jenis_kendaraan, area, waktu_masuk } = req.body;

    // Validasi input
    if (!no_plat || !jenis_kendaraan || !area || !waktu_masuk) {
      return res.status(400).json({
        success: false,
        message: 'Data tidak lengkap',
      });
    }

    const connection = await pool.getConnection();
    
    try {
      // === STEP 1: Cek area ada dan kapasitas tersedia ===
      const [areaData] = await connection.execute(
        'SELECT id_area, nama_area, kapasitas, tersedia FROM tb_area_parkir WHERE nama_area = ?',
        [area]
      );

      if (areaData.length === 0) {
        return res.status(400).json({
          success: false,
          message: `Area ${area} tidak ditemukan`,
        });
      }

      const areaInfo = areaData[0];

      // Validasi area tidak penuh
      if (areaInfo.tersedia <= 0) {
        return res.status(400).json({
          success: false,
          message: `Area ${area} sudah PENUH (Kapasitas: ${areaInfo.kapasitas})`,
          statusCode: 'AREA_FULL',
        });
      }

      // === STEP 2: Insert transaksi ===
      const [result] = await connection.execute(
        'INSERT INTO tb_transaksi (no_plat, jenis_kendaraan, area, waktu_masuk, status) VALUES (?, ?, ?, ?, ?)',
        [no_plat, jenis_kendaraan, area, waktu_masuk, 'MASUK']
      );

      // === STEP 3: Update kapasitas area berkurang ===
      const [updateResult] = await connection.execute(
        'UPDATE tb_area_parkir SET tersedia = tersedia - 1 WHERE nama_area = ?',
        [area]
      );

      if (updateResult.affectedRows === 0) {
        return res.status(500).json({
          success: false,
          message: 'Gagal update kapasitas area',
        });
      }

      // === STEP 4: Log aktivitas (jika user authenticated) ===
      if (req.user && req.user.id_user) {
        await connection.execute(
          'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
          [req.user.id_user, `Kendaraan ${no_plat} masuk ke area ${area}`]
        );
      }

      // === STEP 5: Return response ===
      return res.status(201).json({
        success: true,
        message: 'Kendaraan berhasil masuk',
        data: {
          id_transaksi: result.insertId,
          no_plat,
          jenis_kendaraan,
          area,
          waktu_masuk,
          status: 'MASUK',
          area_info: {
            nama_area: areaInfo.nama_area,
            kapasitas: areaInfo.kapasitas,
            tersedia_sebelum: areaInfo.tersedia,
            tersedia_setelah: areaInfo.tersedia - 1,
          }
        },
      });

    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create transaction error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
      error: error.message,
    });
  }
};

/**
 * Update transaksi (kendaraan keluar)
 */
const updateTransaction = async (req, res) => {
  try {
    const { waktu_keluar, biaya_parkir, metode_pembayaran, uang_diberikan, kembalian } = req.body;

    const connection = await pool.getConnection();
    
    try {
      // Get transaksi
      const [transactions] = await connection.execute(
        'SELECT * FROM tb_transaksi WHERE id_transaksi = ?',
        [req.params.id]
      );

      if (transactions.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Transaksi tidak ditemukan',
        });
      }

      const transaksi = transactions[0];

      // Update transaksi
      await connection.execute(
        'UPDATE tb_transaksi SET waktu_keluar = ?, biaya_parkir = ?, metode_pembayaran = ?, uang_diberikan = ?, kembalian = ?, status = ? WHERE id_transaksi = ?',
        [waktu_keluar, biaya_parkir, metode_pembayaran, uang_diberikan, kembalian, 'KELUAR', req.params.id]
      );

      // Update kapasitas area bertambah
      await connection.execute(
        'UPDATE tb_area_parkir SET tersedia = tersedia + 1 WHERE nama_area = ?',
        [transaksi.area]
      );

      return res.status(200).json({
        success: true,
        message: 'Transaksi berhasil diupdate',
        data: {
          id_transaksi: req.params.id,
          status: 'KELUAR',
          biaya_parkir,
          kembalian,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update transaction error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

/**
 * Delete transaksi
 */
const deleteTransaction = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    try {
      // Get transaksi dulu
      const [transactions] = await connection.execute(
        'SELECT * FROM tb_transaksi WHERE id_transaksi = ?',
        [req.params.id]
      );

      if (transactions.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Transaksi tidak ditemukan',
        });
      }

      const transaksi = transactions[0];

      // Delete transaksi
      const [result] = await connection.execute(
        'DELETE FROM tb_transaksi WHERE id_transaksi = ?',
        [req.params.id]
      );

      // Jika status MASUK (belum keluar), return kapasitas
      if (transaksi.status === 'MASUK') {
        await connection.execute(
          'UPDATE tb_area_parkir SET tersedia = tersedia + 1 WHERE nama_area = ?',
          [transaksi.area]
        );
      }

      return res.status(200).json({
        success: true,
        message: 'Transaksi berhasil dihapus',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete transaction error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

module.exports = {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
