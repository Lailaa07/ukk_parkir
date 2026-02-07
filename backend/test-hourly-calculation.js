/**
 * Test script untuk verifikasi perhitungan tarif per jam
 * Jalankan: node test-hourly-calculation.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function testHourlyCalculation() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'parkir_db',
  });

  try {
    console.log('🧪 TEST PERHITUNGAN TARIF PER JAM\n');
    console.log('=====================================\n');

    // Fetch tarif dari database
    const [tarifs] = await connection.execute('SELECT * FROM tb_tarif ORDER BY jenis_kendaraan');

    console.log('📋 TARIF HARIAN (dari database):\n');
    tarifs.forEach(tarif => {
      const tarifPerJam = (parseInt(tarif.tarif_per_hari) / 24).toFixed(0);
      console.log(`  ${tarif.jenis_kendaraan}:`);
      console.log(`    Per Hari  : Rp ${parseInt(tarif.tarif_per_hari).toLocaleString('id-ID')}`);
      console.log(`    Per Jam   : Rp ${tarifPerJam}`);
      console.log('');
    });

    console.log('📊 CONTOH PERHITUNGAN:\n');

    const examples = [
      { vehicle: 'MOBIL', hours: 1 },
      { vehicle: 'MOBIL', hours: 5 },
      { vehicle: 'MOBIL', hours: 24 },
      { vehicle: 'MOTOR', hours: 1 },
      { vehicle: 'MOTOR', hours: 5 },
      { vehicle: 'TRUCK', hours: 1 },
      { vehicle: 'TRUCK', hours: 5 },
    ];

    examples.forEach(example => {
      const tarif = tarifs.find(t => t.jenis_kendaraan === example.vehicle);
      if (tarif) {
        const tarifPerJam = parseInt(tarif.tarif_per_hari) / 24;
        const biaya = Math.ceil(example.hours * tarifPerJam);
        console.log(`  ${example.vehicle} parkir ${example.hours} jam`);
        console.log(`    = ${example.hours} jam × Rp ${tarifPerJam.toFixed(0)}/jam`);
        console.log(`    = Rp ${biaya.toLocaleString('id-ID')}`);
        console.log('');
      }
    });

    console.log('✅ TEST SELESAI!\n');
    console.log('💡 INFORMASI:');
    console.log('  - Tarif dihitung per jam: tarif_per_hari ÷ 24');
    console.log('  - Biaya = durasi_jam × tarif_per_jam (dibulatkan ke atas)');
    console.log('  - Contoh: MOBIL 20.000/hari = 833/jam, parkir 5 jam = 4.165\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

testHourlyCalculation();
