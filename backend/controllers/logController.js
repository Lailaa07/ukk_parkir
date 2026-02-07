// ==========================================
// LOG CONTROLLER
// ==========================================

const pool = require('../config/database');

/**
 * Get semua logs
 */
const getAllLogs = async (req, res) => {
  try {
    const { userId } = req.query;
    
    let query = 'SELECT * FROM tb_log_aktivitas';
    const params = [];

    if (userId) {
      query += ' WHERE id_user = ?';
      params.push(userId);
    }

    query += ' ORDER BY waktu DESC LIMIT 100';

    const connection = await pool.getConnection();
    
    try {
      const [logs] = await connection.execute(query, params);

      return res.status(200).json({
        success: true,
        data: logs,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get logs error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
};

module.exports = {
  getAllLogs,
};
