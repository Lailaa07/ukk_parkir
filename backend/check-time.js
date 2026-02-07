const pool = require('./config/database');

(async () => {
  try {
    const connection = await pool.getConnection();
    
    // Check current server time in DB
    const [timeResults] = await connection.execute('SELECT NOW() as db_time');
    const [tzResults] = await connection.execute('SELECT @@global.time_zone as global_tz, @@session.time_zone as session_tz');
    
    console.log('=== DATABASE TIME INFO ===\n');
    console.log('DB NOW():', timeResults[0].db_time);
    console.log('Global TZ:', tzResults[0].global_tz);
    console.log('Session TZ:', tzResults[0].session_tz);
    
    console.log('\n=== CURRENT TRANSACTIONS ===\n');
    
    const [transactions] = await connection.execute(`
      SELECT 
        id_transaksi, 
        jenis_kendaraan, 
        waktu_masuk, 
        waktu_keluar, 
        biaya_parkir 
      FROM tb_transaksi 
      WHERE waktu_keluar IS NULL
      OR waktu_keluar IS NOT NULL
      ORDER BY waktu_masuk DESC 
      LIMIT 10
    `);
    
    transactions.forEach(trans => {
      const masuk = new Date(trans.waktu_masuk);
      const keluar = trans.waktu_keluar ? new Date(trans.waktu_keluar) : null;
      const durasi = keluar ? (keluar - masuk) / (1000 * 60 * 60) : 'PARKIR';
      
      console.log(`[${trans.id_transaksi}] ${trans.jenis_kendaraan}`);
      console.log(`  Masuk: ${trans.waktu_masuk}`);
      if (trans.waktu_keluar) {
        console.log(`  Keluar: ${trans.waktu_keluar}`);
        console.log(`  Durasi: ${durasi.toFixed(2)} jam`);
        console.log(`  Biaya: ${trans.biaya_parkir}`);
      } else {
        console.log(`  Durasi: Masih parkir`);
      }
      console.log('---');
    });
    
    connection.release();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
