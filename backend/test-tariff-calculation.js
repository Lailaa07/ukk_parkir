#!/usr/bin/env node

/**
 * Test Tariff Calculation System
 * ==============================
 * Testing: Auto-calculate tarif saat keluar berdasarkan durasi + jenis_kendaraan
 * Tarif: MOBIL 20.000/hari, MOTOR 10.000/hari, TRUCK 30.000/hari
 */

const http = require('http');
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZF91c2VyIjoyLCJ1c2VybmFtZSI6InBldHVnYXMiLCJyb2xlIjoiUEVUVUdBUyIsImlhdCI6MTczNDc2MjE0OCwiZXhwIjoxNzM0ODQ4NTQ4fQ.x5XxR-FIzJPH-EhYhTnAx6TvLHqYQgaDKGvJqwqp8Xk'; // Replace with real token

const BASE_URL = 'http://localhost:5000';
let testResults = [];

// Helper: Make HTTP request
function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port || 5000,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...headers,
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            body: JSON.parse(data),
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            body: data,
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// Test function
async function runTests() {
  console.log('\n============================================');
  console.log('   TARIFF CALCULATION TEST SUITE');
  console.log('============================================\n');

  // Test 1: Create vehicle masuk
  console.log('TEST 1: Kendaraan Masuk (MOBIL) ...');
  const vehicleIn1 = await makeRequest('POST', '/api/transaksi', {
    no_plat: 'B 1234 TEST',
    jenis_kendaraan: 'MOBIL',
    area: 'Area A',
  });
  const transId1 = vehicleIn1.body.data?.id_transaksi;
  console.log(`✓ Status: ${vehicleIn1.status}, ID: ${transId1}`);
  if (vehicleIn1.status !== 201) {
    console.log('  ERROR:', vehicleIn1.body.message);
  }
  testResults.push({
    name: 'Kendaraan Masuk (MOBIL)',
    status: vehicleIn1.status === 201 ? 'PASS' : 'FAIL',
  });

  // Test 2: Keluar setelah 12 jam (MOBIL: harus 1 hari = 20.000)
  console.log('\nTEST 2: Keluar setelah 12 jam (MOBIL) ...');
  const masuk = new Date();
  const keluar12h = new Date(masuk.getTime() + 12 * 60 * 60 * 1000);
  const exit1 = await makeRequest('PUT', `/api/transaksi/${transId1}`, {
    waktu_keluar: keluar12h.toISOString(),
  });
  console.log(`✓ Status: ${exit1.status}`);
  console.log(`  Response:`, exit1.body.data);
  if (exit1.body.data?.biaya_parkir === 20000) {
    console.log('✓ PASS: Biaya = 20.000 (1 hari)');
    testResults.push({
      name: 'MOBIL 12 jam = 1 hari (20.000)',
      status: 'PASS',
    });
  } else {
    console.log(`✗ FAIL: Expected 20.000, got ${exit1.body.data?.biaya_parkir}`);
    testResults.push({
      name: 'MOBIL 12 jam = 1 hari (20.000)',
      status: 'FAIL',
      expected: 20000,
      actual: exit1.body.data?.biaya_parkir,
    });
  }

  // Test 3: Create vehicle masuk MOTOR
  console.log('\nTEST 3: Kendaraan Masuk (MOTOR) ...');
  const vehicleIn2 = await makeRequest('POST', '/api/transaksi', {
    no_plat: 'B 5678 TEST',
    jenis_kendaraan: 'MOTOR',
    area: 'Area A',
  });
  const transId2 = vehicleIn2.body.data?.id_transaksi;
  console.log(`✓ Status: ${vehicleIn2.status}, ID: ${transId2}`);
  testResults.push({
    name: 'Kendaraan Masuk (MOTOR)',
    status: vehicleIn2.status === 201 ? 'PASS' : 'FAIL',
  });

  // Test 4: Keluar setelah 6 jam (MOTOR: harus 1 hari = 10.000)
  console.log('\nTEST 4: Keluar setelah 6 jam (MOTOR) ...');
  const masuk2 = new Date();
  const keluar6h = new Date(masuk2.getTime() + 6 * 60 * 60 * 1000);
  const exit2 = await makeRequest('PUT', `/api/transaksi/${transId2}`, {
    waktu_keluar: keluar6h.toISOString(),
  });
  console.log(`✓ Status: ${exit2.status}`);
  console.log(`  Response:`, exit2.body.data);
  if (exit2.body.data?.biaya_parkir === 10000) {
    console.log('✓ PASS: Biaya = 10.000 (1 hari)');
    testResults.push({
      name: 'MOTOR 6 jam = 1 hari (10.000)',
      status: 'PASS',
    });
  } else {
    console.log(`✗ FAIL: Expected 10.000, got ${exit2.body.data?.biaya_parkir}`);
    testResults.push({
      name: 'MOTOR 6 jam = 1 hari (10.000)',
      status: 'FAIL',
      expected: 10000,
      actual: exit2.body.data?.biaya_parkir,
    });
  }

  // Test 5: Create vehicle masuk TRUCK
  console.log('\nTEST 5: Kendaraan Masuk (TRUCK) ...');
  const vehicleIn3 = await makeRequest('POST', '/api/transaksi', {
    no_plat: 'B 9012 TEST',
    jenis_kendaraan: 'TRUCK',
    area: 'Area B',
  });
  const transId3 = vehicleIn3.body.data?.id_transaksi;
  console.log(`✓ Status: ${vehicleIn3.status}, ID: ${transId3}`);
  testResults.push({
    name: 'Kendaraan Masuk (TRUCK)',
    status: vehicleIn3.status === 201 ? 'PASS' : 'FAIL',
  });

  // Test 6: Keluar setelah 30 jam (TRUCK: harus 2 hari = 60.000)
  console.log('\nTEST 6: Keluar setelah 30 jam (TRUCK) ...');
  const masuk3 = new Date();
  const keluar30h = new Date(masuk3.getTime() + 30 * 60 * 60 * 1000);
  const exit3 = await makeRequest('PUT', `/api/transaksi/${transId3}`, {
    waktu_keluar: keluar30h.toISOString(),
  });
  console.log(`✓ Status: ${exit3.status}`);
  console.log(`  Response:`, exit3.body.data);
  if (exit3.body.data?.biaya_parkir === 60000) {
    console.log('✓ PASS: Biaya = 60.000 (2 hari)');
    testResults.push({
      name: 'TRUCK 30 jam = 2 hari (60.000)',
      status: 'PASS',
    });
  } else {
    console.log(`✗ FAIL: Expected 60.000, got ${exit3.body.data?.biaya_parkir}`);
    testResults.push({
      name: 'TRUCK 30 jam = 2 hari (60.000)',
      status: 'FAIL',
      expected: 60000,
      actual: exit3.body.data?.biaya_parkir,
    });
  }

  // Test 7: Keluar setelah 48 jam (MOBIL: harus 2 hari = 40.000)
  console.log('\nTEST 7: Keluar setelah 48 jam (MOBIL) ...');
  const vehicleIn4 = await makeRequest('POST', '/api/transaksi', {
    no_plat: 'B 3456 TEST',
    jenis_kendaraan: 'MOBIL',
    area: 'Area C',
  });
  const transId4 = vehicleIn4.body.data?.id_transaksi;
  const masuk4 = new Date();
  const keluar48h = new Date(masuk4.getTime() + 48 * 60 * 60 * 1000);
  const exit4 = await makeRequest('PUT', `/api/transaksi/${transId4}`, {
    waktu_keluar: keluar48h.toISOString(),
  });
  console.log(`✓ Status: ${exit4.status}`);
  console.log(`  Response:`, exit4.body.data);
  if (exit4.body.data?.biaya_parkir === 40000) {
    console.log('✓ PASS: Biaya = 40.000 (2 hari)');
    testResults.push({
      name: 'MOBIL 48 jam = 2 hari (40.000)',
      status: 'PASS',
    });
  } else {
    console.log(`✗ FAIL: Expected 40.000, got ${exit4.body.data?.biaya_parkir}`);
    testResults.push({
      name: 'MOBIL 48 jam = 2 hari (40.000)',
      status: 'FAIL',
      expected: 40000,
      actual: exit4.body.data?.biaya_parkir,
    });
  }

  // Summary
  console.log('\n============================================');
  console.log('   TEST SUMMARY');
  console.log('============================================\n');
  const passed = testResults.filter((r) => r.status === 'PASS').length;
  const total = testResults.length;
  console.table(testResults);
  console.log(`\nTotal: ${passed}/${total} tests PASSED\n`);

  if (passed === total) {
    console.log('✓ ALL TESTS PASSED!\n');
    process.exit(0);
  } else {
    console.log('✗ SOME TESTS FAILED\n');
    process.exit(1);
  }
}

runTests().catch(console.error);
