const pool = require('./config/database');

(async () => {
  try {
    const connection = await pool.getConnection();
    
    // Get recent transactions
    const [rows] = await connection.execute(`
      SELECT 
        id_transaksi, 
        jenis_kendaraan, 
        waktu_masuk, 
        waktu_keluar, 
        biaya_parkir 
      FROM tb_transaksi 
      WHERE waktu_keluar IS NOT NULL
      ORDER BY waktu_keluar DESC 
      LIMIT 10
    `);
    
    connection.release();
    
    console.log('=== RECENT TRANSACTIONS DEBUG ===\n');
    
    rows.forEach(row => {
      const masuk = new Date(row.waktu_masuk);
      const keluar = new Date(row.waktu_keluar);
      const durasiMs = keluar - masuk;
      const durasiJam = durasiMs / (1000 * 60 * 60);
      
      console.log(`ID: ${row.id_transaksi}, Tipe: ${row.jenis_kendaraan}`);
      console.log(`  Masuk  : ${row.waktu_masuk} (${masuk.getTime()})`);
      console.log(`  Keluar : ${row.waktu_keluar} (${keluar.getTime()})`);
      console.log(`  Durasi : ${durasiJam.toFixed(2)} jam (${durasiMs}ms)`);
      console.log(`  Biaya  : ${row.biaya_parkir}`);
      console.log('---');
    });
    
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
