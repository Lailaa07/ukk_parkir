const pool = require('./config/database');

(async () => {
  try {
    const connection = await pool.getConnection();
    
    console.log('🔧 Updating old transactions with correct formula...\n');
    
    // Ambil semua transaksi yang sudah keluar tapi mungkin dihitung dengan formula salah
    const [transactions] = await connection.execute(`
      SELECT 
        id_transaksi, 
        jenis_kendaraan, 
        waktu_masuk, 
        waktu_keluar
      FROM tb_transaksi 
      WHERE waktu_keluar IS NOT NULL
    `);
    
    const tarifPerJam = {
      MOBIL: 5000,
      MOTOR: 2000,
      TRUCK: 10000
    };
    
    let updated = 0;
    
    for (const trans of transactions) {
      const masuk = new Date(trans.waktu_masuk);
      const keluar = new Date(trans.waktu_keluar);
      const durasiJam = (keluar - masuk) / (1000 * 60 * 60);
      const tarif = tarifPerJam[trans.jenis_kendaraan] || 0;
      const newBiaya = Math.ceil(durasiJam * tarif);
      
      // Update dengan biaya baru
      await connection.execute(
        'UPDATE tb_transaksi SET biaya_parkir = ? WHERE id_transaksi = ?',
        [newBiaya, trans.id_transaksi]
      );
      
      console.log(`✓ ID ${trans.id_transaksi}: ${trans.jenis_kendaraan} - ${durasiJam.toFixed(2)}jam × ${tarif} = ${newBiaya}`);
      updated++;
    }
    
    connection.release();
    
    console.log(`\n✅ Updated ${updated} transactions`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
})();
