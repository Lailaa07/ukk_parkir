#!/usr/bin/env node

/**
 * TEST SCRIPT: Area Parkir & Transaction
 * File: backend/test-area-transaction.js
 * 
 * Untuk menjalankan:
 * node test-area-transaction.js
 * 
 * Note: Pastikan backend sedang berjalan dan database sudah tersetup
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000';
const TOKEN = 'your-jwt-token-here'; // Ganti dengan token yang valid

// ==========================================
// HELPER: Make HTTP Request
// ==========================================
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`,
      },
    };

    const req = http.request(url, options, (res) => {
      let responseData = '';
      res.on('data', chunk => responseData += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

// ==========================================
// TEST CASES
// ==========================================

async function runTests() {
  console.log('🧪 MEMULAI TEST AREA PARKIR & TRANSACTION\n');
  console.log('=====================================\n');

  try {
    // TEST 1: Get Semua Area
    console.log('TEST 1️⃣  : GET /api/area (Ambil semua area)');
    console.log('─'.repeat(50));
    const areasResponse = await makeRequest('GET', '/api/area');
    console.log('Status:', areasResponse.status);
    console.log('Response:', JSON.stringify(areasResponse.data, null, 2));
    console.log();

    if (!areasResponse.data.success || !areasResponse.data.data.length) {
      console.error('❌ ERROR: Tidak ada area di database');
      return;
    }

    const areas = areasResponse.data.data;
    const availableArea = areas.find(a => a.tersedia > 0);
    const fullArea = areas.find(a => a.tersedia === 0);

    if (!availableArea) {
      console.error('❌ ERROR: Tidak ada area yang tersedia (semua penuh)');
      return;
    }

    console.log(`✅ SUKSES: Ditemukan ${areas.length} area`);
    console.log(`   - Area tersedia: ${availableArea.nama_area} (${availableArea.tersedia} slot)`);
    if (fullArea) {
      console.log(`   - Area penuh: ${fullArea.nama_area} (0 slot)`);
    }
    console.log('\n');

    // TEST 2: Create Transaksi dengan Area Tersedia
    console.log('TEST 2️⃣  : POST /api/transaction (Kendaraan masuk - area tersedia)');
    console.log('─'.repeat(50));
    const transactionData = {
      no_plat: 'B 9999 TEST',
      jenis_kendaraan: 'MOBIL',
      area: availableArea.nama_area,
      waktu_masuk: new Date().toISOString(),
    };
    console.log('Request:', JSON.stringify(transactionData, null, 2));

    const createResponse = await makeRequest('POST', '/api/transaction', transactionData);
    console.log('Status:', createResponse.status);
    console.log('Response:', JSON.stringify(createResponse.data, null, 2));
    console.log();

    if (createResponse.status === 201 && createResponse.data.success) {
      console.log(`✅ SUKSES: Transaksi berhasil dibuat (ID: ${createResponse.data.data.id_transaksi})`);

      // TEST 3: Verifikasi Kapasitas Berkurang
      console.log('\nTEST 3️⃣  : Verifikasi kapasitas area berkurang');
      console.log('─'.repeat(50));
      const areasAfter = await makeRequest('GET', '/api/area');
      const areaAfter = areasAfter.data.data.find(a => a.id_area === availableArea.id_area);
      
      if (areaAfter.tersedia === availableArea.tersedia - 1) {
        console.log(`✅ SUKSES: Kapasitas berkurang dari ${availableArea.tersedia} menjadi ${areaAfter.tersedia}`);
      } else {
        console.log(`❌ ERROR: Kapasitas tidak berkurang (masih ${areaAfter.tersedia})`);
      }
      console.log();

    } else {
      console.error('❌ ERROR: Gagal membuat transaksi');
    }

    // TEST 4: Try Create Transaksi dengan Area Penuh
    if (fullArea) {
      console.log('TEST 4️⃣  : POST /api/transaction (Kendaraan masuk - area PENUH)');
      console.log('─'.repeat(50));
      const fullTransactionData = {
        no_plat: 'B 8888 FULL',
        jenis_kendaraan: 'MOBIL',
        area: fullArea.nama_area,
        waktu_masuk: new Date().toISOString(),
      };
      console.log('Request:', JSON.stringify(fullTransactionData, null, 2));

      const fullResponse = await makeRequest('POST', '/api/transaction', fullTransactionData);
      console.log('Status:', fullResponse.status);
      console.log('Response:', JSON.stringify(fullResponse.data, null, 2));
      console.log();

      if (fullResponse.status === 400 && fullResponse.data.statusCode === 'AREA_FULL') {
        console.log(`✅ SUKSES: Validasi area penuh berhasil (error tertangkap dengan baik)`);
      } else {
        console.log(`❌ ERROR: Validasi area penuh tidak berfungsi`);
      }
      console.log();
    }

    // TEST 5: Get Area Specific
    console.log('TEST 5️⃣  : GET /api/area/:id (Ambil area spesifik)');
    console.log('─'.repeat(50));
    const singleAreaResponse = await makeRequest('GET', `/api/area/${availableArea.id_area}`);
    console.log('Status:', singleAreaResponse.status);
    console.log('Response:', JSON.stringify(singleAreaResponse.data, null, 2));
    console.log();

    if (singleAreaResponse.status === 200 && singleAreaResponse.data.success) {
      console.log(`✅ SUKSES: Area detail berhasil diambil`);
    }
    console.log();

    console.log('=====================================');
    console.log('🎉 SEMUA TEST SELESAI\n');

  } catch (error) {
    console.error('❌ FATAL ERROR:', error.message);
  }
}

// ==========================================
// RUN TESTS
// ==========================================
runTests();


/**
 * EXPECTED OUTPUT:
 * 
 * TEST 1: GET /api/area
 * ✅ SUKSES: Ditemukan 4 area
 *    - Area tersedia: A1 (15 slot)
 *    - Area penuh: B1 (0 slot)
 * 
 * TEST 2: POST /api/transaction (area tersedia)
 * ✅ SUKSES: Transaksi berhasil dibuat (ID: 45)
 * 
 * TEST 3: Verifikasi kapasitas berkurang
 * ✅ SUKSES: Kapasitas berkurang dari 15 menjadi 14
 * 
 * TEST 4: POST /api/transaction (area penuh)
 * ✅ SUKSES: Validasi area penuh berhasil (error tertangkap)
 * 
 * TEST 5: GET /api/area/:id
 * ✅ SUKSES: Area detail berhasil diambil
 * 
 * 🎉 SEMUA TEST SELESAI
 */
