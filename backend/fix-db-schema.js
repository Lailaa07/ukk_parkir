/**
 * Script untuk memperbaiki struktur database
 * Jalankan: node fix-db-schema.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixDatabaseSchema() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'parkir_db',
  });

  try {
    console.log('🔧 Memperbaiki struktur database...\n');

    // 1. Cek kolom yang ada di tb_transaksi
    const [columns] = await connection.execute(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'tb_transaksi' AND TABLE_SCHEMA = ?"
      , [process.env.DB_NAME || 'parkir_db']
    );

    const columnNames = columns.map(c => c.COLUMN_NAME);
    console.log('📋 Kolom yang ada di tb_transaksi:', columnNames);

    // 2. Tambahkan kolom yang hilang
    const missingColumns = [];
    
    if (!columnNames.includes('metode_pembayaran')) {
      missingColumns.push('metode_pembayaran');
      console.log('❌ Kolom metode_pembayaran TIDAK ADA');
    } else {
      console.log('✅ Kolom metode_pembayaran ada');
    }

    if (!columnNames.includes('uang_diberikan')) {
      missingColumns.push('uang_diberikan');
      console.log('❌ Kolom uang_diberikan TIDAK ADA');
    } else {
      console.log('✅ Kolom uang_diberikan ada');
    }

    if (!columnNames.includes('kembalian')) {
      missingColumns.push('kembalian');
      console.log('❌ Kolom kembalian TIDAK ADA');
    } else {
      console.log('✅ Kolom kembalian ada');
    }

    if (!columnNames.includes('no_referensi')) {
      missingColumns.push('no_referensi');
      console.log('❌ Kolom no_referensi TIDAK ADA');
    } else {
      console.log('✅ Kolom no_referensi ada');
    }

    if (missingColumns.length > 0) {
      console.log(`\n🔨 Menambahkan ${missingColumns.length} kolom yang hilang...\n`);

      // Tambahkan kolom secara satu per satu
      for (const col of missingColumns) {
        try {
          if (col === 'metode_pembayaran') {
            await connection.execute(
              `ALTER TABLE tb_transaksi ADD COLUMN metode_pembayaran VARCHAR(50) AFTER biaya_parkir`
            );
            console.log('✅ Kolom metode_pembayaran ditambahkan');
          } else if (col === 'uang_diberikan') {
            await connection.execute(
              `ALTER TABLE tb_transaksi ADD COLUMN uang_diberikan DECIMAL(10, 2) AFTER metode_pembayaran`
            );
            console.log('✅ Kolom uang_diberikan ditambahkan');
          } else if (col === 'kembalian') {
            await connection.execute(
              `ALTER TABLE tb_transaksi ADD COLUMN kembalian DECIMAL(10, 2) AFTER uang_diberikan`
            );
            console.log('✅ Kolom kembalian ditambahkan');
          } else if (col === 'no_referensi') {
            await connection.execute(
              `ALTER TABLE tb_transaksi ADD COLUMN no_referensi VARCHAR(20) AFTER kembalian`
            );
            console.log('✅ Kolom no_referensi ditambahkan');
          }
        } catch (err) {
          console.error(`❌ Error menambahkan kolom ${col}:`, err.message);
        }
      }
    } else {
      console.log('\n✅ Semua kolom sudah ada! Struktur database OK.\n');
    }

    // 3. Verifikasi struktur akhir
    const [finalColumns] = await connection.execute(
      "DESCRIBE tb_transaksi"
    );
    console.log('\n📋 Struktur akhir tb_transaksi:');
    console.table(finalColumns);

    console.log('\n✅ Database sudah diperbaiki! Silahkan restart backend dan ulangi pembayaran.\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\n💡 Solusi alternatif:');
    console.error('1. Buka phpMyAdmin');
    console.error('2. Pilih database parkir_db');
    console.error('3. Jalankan query dari file: fix-database-schema.sql');
  } finally {
    await connection.end();
  }
}

fixDatabaseSchema();
