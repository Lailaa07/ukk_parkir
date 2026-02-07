// ==========================================
// TRANSACTION CONTROLLER
// ==========================================

const pool = require('../config/database');
const moment = require('moment-timezone');

const TIMEZONE = 'Asia/Jakarta';

/**
 * Convert ISO datetime to Jakarta local datetime string (for database storage)
 * @param {string} isoDatetime - ISO format datetime (e.g., "2026-02-05T19:56:49.000Z")
 * @returns {string} - Jakarta datetime (e.g., "2026-02-05 19:56:49")
 */
const convertToJakartaDatetime = (isoDatetime) => {
  if (!isoDatetime) return null;
  try {
    const m = moment(isoDatetime).tz(TIMEZONE);
    if (!m.isValid()) return null;
    return m.format('YYYY-MM-DD HH:mm:ss');
  } catch (error) {
    console.error('Error converting datetime to Jakarta timezone:', error);
    return null;
  }
};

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
 * IMPROVEMENT: Validasi area tidak penuh sebelum insert
 * FIX: Konversi waktu_masuk dari ISO ke Jakarta timezone sebelum disimpan
 */
const createTransaction = async (req, res) => {
  try {
    const { no_plat, jenis_kendaraan, area, waktu_masuk } = req.body;

    // Validasi input
    if (!no_plat || !jenis_kendaraan || !area || !waktu_masuk) {
      return res.status(400).json({
        success: false,
        message: 'Data tidak lengkap (no_plat, jenis_kendaraan, area, waktu_masuk diperlukan)',
      });
    }

    // Convert waktu_masuk from ISO to Jakarta datetime format
    const waktu_masuk_jakarta = convertToJakartaDatetime(waktu_masuk);
    if (!waktu_masuk_jakarta) {
      return res.status(400).json({
        success: false,
        message: 'Format waktu_masuk tidak valid. Harus ISO format (e.g., 2026-02-05T19:56:49.000Z)',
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

      // === STEP 2: Insert transaksi dengan waktu Jakarta ===
      const [result] = await connection.execute(
        'INSERT INTO tb_transaksi (no_plat, jenis_kendaraan, area, waktu_masuk, status) VALUES (?, ?, ?, ?, ?)',
        [no_plat, jenis_kendaraan, area, waktu_masuk_jakarta, 'MASUK']
      );

      // === STEP 3: Update kapasitas area berkurang ===
      await connection.execute(
        'UPDATE tb_area_parkir SET tersedia = tersedia - 1 WHERE nama_area = ?',
        [area]
      );

      // === STEP 4: Log aktivitas ===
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
 * Update transaksi (kendaraan keluar) + Pembayaran
 * FIX: Konversi waktu_keluar dari ISO ke Jakarta timezone sebelum disimpan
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

      // If waktu_keluar provided (input keluar), perform full exit + payment flow
      // NOTE: Peraturan: waktu_keluar harus dihitung sebagai waktu sekarang (server Jakarta)
      if (waktu_keluar) {
        // Use server current time in Asia/Jakarta as waktu_keluar (ignore manual time input)
        const waktu_keluar_jakarta = moment().tz(TIMEZONE).format('YYYY-MM-DD HH:mm:ss');

        // Generate nomor referensi unik (REF-YYYYMMDD-NNNN)
        const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
        const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        const no_referensi = `REF-${dateStr}-${randomNum}`;

        // AUTO-CALCULATE TARIF berdasarkan durasi + jenis kendaraan
        let biayaTerhitung = biaya_parkir;
        if (!biaya_parkir) {
          // Gunakan util untuk menghitung durasi & tarif (timezone-safe)
          const { hitungBiayaParkir } = require('../utils/tarifUtils');

          // Ambil waktu_masuk langsung dari database (transaksi.waktu_masuk)
          const result = hitungBiayaParkir(transaksi.jenis_kendaraan, transaksi.waktu_masuk, waktu_keluar_jakarta);

          console.log('DEBUG Backend Calculation (util):', {
            jenis_kendaraan: transaksi.jenis_kendaraan,
            waktuMasuk: transaksi.waktu_masuk,
            waktuKeluar: waktu_keluar_jakarta,
            durasi: result.durasi,
            biaya: result.biaya,
            breakdown: result.breakdown
          });

          biayaTerhitung = result.biaya;
        }

        // Update transaksi dengan pembayaran dan mark as KELUAR
        const biayaForDb = (typeof biayaTerhitung === 'undefined') ? null : biayaTerhitung;
        const metodeForDb = (typeof metode_pembayaran === 'undefined') ? null : metode_pembayaran;
        const uangForDb = (typeof uang_diberikan === 'undefined') ? null : uang_diberikan;
        const kembalianForDb = (typeof kembalian === 'undefined') ? null : kembalian;

        await connection.execute(
          `UPDATE tb_transaksi 
           SET waktu_keluar = ?, biaya_parkir = ?, status = ?, 
               metode_pembayaran = ?, uang_diberikan = ?, kembalian = ?, no_referensi = ? 
           WHERE id_transaksi = ?`,
          [waktu_keluar_jakarta, biayaForDb, 'KELUAR', 
           metodeForDb, uangForDb, kembalianForDb, no_referensi, req.params.id]
        );

        // Update kapasitas area (only if previously MASUK)
        if (transaksi.status === 'MASUK') {
          await connection.execute(
            'UPDATE tb_area_parkir SET tersedia = tersedia + 1 WHERE nama_area = ?',
            [transaksi.area]
          );
        }

        // Log aktivitas (jika tersedia info user)
        if (req.user && req.user.id_user) {
          await connection.execute(
            'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
            [req.user.id_user, `Kendaraan ${transaksi.no_plat} keluar dari area ${transaksi.area}. Pembayaran: ${metode_pembayaran}`]
          );
        }

        return res.status(200).json({
          success: true,
          message: 'Kendaraan berhasil keluar',
          data: {
            no_referensi,
            metode_pembayaran,
            biaya_parkir: biayaTerhitung,
            kembalian
          }
        });
      }

      // If only payment data provided (no waktu_keluar), update payment fields only
      if (metode_pembayaran) {
        const uangForDb = (typeof uang_diberikan === 'undefined') ? null : uang_diberikan;
        const kembalianForDb = (typeof kembalian === 'undefined') ? null : kembalian;

        await connection.execute(
          `UPDATE tb_transaksi SET metode_pembayaran = ?, uang_diberikan = ?, kembalian = ? WHERE id_transaksi = ?`,
          [metode_pembayaran, uangForDb, kembalianForDb, req.params.id]
        );

        // Log aktivitas for payment (jika tersedia info user)
        if (req.user && req.user.id_user) {
          await connection.execute(
            'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
            [req.user.id_user, `Pembayaran diterima untuk ${transaksi.no_plat}: ${metode_pembayaran}`]
          );
        }

        return res.status(200).json({
          success: true,
          message: 'Pembayaran berhasil disimpan',
          data: {
            metode_pembayaran,
            uang_diberikan,
            kembalian,
          }
        });
      }

      // If nothing to update
      return res.status(400).json({
        success: false,
        message: 'Tidak ada data untuk diperbarui',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update transaction error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
      error: error.message,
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

      // Jika status masih MASUK, kembalikan kapasitas area
      if (transaksi.status === 'MASUK') {
        await connection.execute(
          'UPDATE tb_area_parkir SET tersedia = tersedia + 1 WHERE nama_area = ?',
          [transaksi.area]
        );
      }

      // Hapus transaksi
      await connection.execute(
        'DELETE FROM tb_transaksi WHERE id_transaksi = ?',
        [req.params.id]
      );

      // Log aktivitas (jika tersedia info user)
      if (req.user && req.user.id_user) {
        await connection.execute(
          'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
          [req.user.id_user, `Hapus transaksi ${transaksi.no_plat} (id:${req.params.id})`]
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
