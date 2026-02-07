/**
 * Script untuk update tarif per hari
 * Jalankan: node update-tariff-daily.js
 * 
 * Tarif baru:
 * - MOBIL: 20.000/hari
 * - MOTOR: 10.000/hari  
 * - TRUCK: 30.000/hari
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateTariffDaily() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'parkir_db',
  });

  try {
    console.log('🔄 Mengupdate tarif per hari...\n');

    // Update tarif untuk setiap jenis kendaraan
    const updates = [
      { jenis: 'MOBIL', tarif: 20000 },
      { jenis: 'MOTOR', tarif: 10000 },
      { jenis: 'TRUCK', tarif: 30000 }
    ];

    for (const update of updates) {
      await connection.execute(
        'UPDATE tb_tarif SET tarif_per_hari = ? WHERE jenis_kendaraan = ?',
        [update.tarif, update.jenis]
      );
      console.log(`✅ ${update.jenis}: Rp ${update.tarif.toLocaleString('id-ID')}/hari`);
    }

    // Tampilkan hasil update
    console.log('\n📋 Tarif yang sudah diupdate:\n');
    const [tarifs] = await connection.execute('SELECT * FROM tb_tarif ORDER BY jenis_kendaraan');
    
    tarifs.forEach(tarif => {
      console.log(`
  Jenis Kendaraan : ${tarif.jenis_kendaraan}
  Tarif/Jam       : Rp ${parseInt(tarif.tarif_per_jam).toLocaleString('id-ID')}
  Tarif/Hari      : Rp ${parseInt(tarif.tarif_per_hari).toLocaleString('id-ID')}
  Keterangan      : ${tarif.keterangan}
  `);
    });

    console.log('\n✅ Tarif berhasil diupdate!');
    console.log('\n💡 Catatan:');
    console.log('   - Tarif per hari akan otomatis terdeteksi saat kendaraan keluar');
    console.log('   - Sistem menghitung durasi parkir & mengalikan dengan tarif per hari');
    console.log('   - Durasi minimum 1 hari (dibulatkan ke atas)');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\nGunakan file SQL jika ada masalah:');
    console.error('📄 update-tariff-daily.sql');
  } finally {
    await connection.end();
  }
}

updateTariffDaily();
