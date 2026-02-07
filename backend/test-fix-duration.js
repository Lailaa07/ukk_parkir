const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testDuration() {
  try {
    console.log('=== TEST DURASI KENDARAAN MASUK ===\n');

    // 1. Login
    console.log('1. Login...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      username: 'petugas',
      password: 'password123'
    });
    const token = loginRes.data.token;
    console.log('✓ Login berhasil, token:', token.substring(0, 20) + '...\n');

    // 2. Buat transaksi (kendaraan masuk)
    console.log('2. Input kendaraan masuk...');
    const now = new Date().toISOString();
    console.log('   Waktu masuk (ISO):', now);
    
    const transRes = await axios.post(
      `${API_URL}/transaction`,
      {
        no_plat: `B${Math.floor(Math.random() * 9000) + 1000}XYZ`,
        jenis_kendaraan: 'MOTOR',
        area: 'A',
        waktu_masuk: now
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    const transaksi = transRes.data.data;
    console.log('✓ Kendaraan masuk berhasil');
    console.log('   ID Transaksi:', transaksi.id_transaksi);
    console.log('   No Plat:', transaksi.no_plat);
    console.log('   Waktu Masuk (di DB):', transaksi.waktu_masuk, '\n');

    // 3. Get transaksi detail
    console.log('3. Get detail transaksi...');
    const getRes = await axios.get(
      `${API_URL}/transaction/${transaksi.id_transaksi}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    const detail = getRes.data.data;
    console.log('✓ Transaksi detail:');
    console.log('   Waktu Masuk (DB):', detail.waktu_masuk);
    console.log('   Waktu Keluar (DB):', detail.waktu_keluar || '(Belum keluar)');
    console.log('   Status:', detail.status);
    console.log('   Biaya:', detail.biaya_parkir, '\n');

    // 4. Simulate kendaraan keluar 5 menit kemudian
    console.log('4. Simulasi kendaraan keluar 5 menit kemudian...');
    const exitTime = new Date(new Date(now).getTime() + 5 * 60000).toISOString();
    console.log('   Waktu keluar (ISO):', exitTime);

    const updateRes = await axios.put(
      `${API_URL}/transaction/${transaksi.id_transaksi}`,
      {
        waktu_keluar: exitTime,
        metode_pembayaran: 'CASH'
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log('✓ Kendaraan keluar berhasil');
    console.log('   Biaya yang dihitung:', updateRes.data.data.biaya_parkir);
    console.log('   No Referensi:', updateRes.data.data.no_referensi, '\n');

    // 5. Get transaksi detail lagi
    console.log('5. Get detail transaksi akhir...');
    const finalRes = await axios.get(
      `${API_URL}/transaction/${transaksi.id_transaksi}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    const finalDetail = finalRes.data.data;
    console.log('✓ Detail akhir:');
    console.log('   Waktu Masuk:', finalDetail.waktu_masuk);
    console.log('   Waktu Keluar:', finalDetail.waktu_keluar);
    console.log('   Biaya:', finalDetail.biaya_parkir);
    console.log('   Status:', finalDetail.status);

    // Hitung durasi manual
    const masukMs = new Date(now).getTime();
    const keluarMs = new Date(exitTime).getTime();
    const durasiMenit = (keluarMs - masukMs) / (1000 * 60);
    const durasiJam = durasiMenit / 60;
    
    console.log('\n=== VERIFIKASI ===');
    console.log('Durasi parkir:', durasiMenit, 'menit =', durasiJam.toFixed(2), 'jam');
    console.log('Biaya yang seharusnya: Rp ' + (1 * 2000), '(1 jam × Rp 2.000)');
    console.log('Biaya yang diterima: Rp', finalDetail.biaya_parkir);
    
    if (finalDetail.biaya_parkir === 2000 || finalDetail.biaya_parkir === 2001) {
      console.log('✓✓✓ BENAR! Durasi dihitung dengan tepat! ✓✓✓');
    } else {
      console.log('✗ SALAH! Biaya tidak sesuai dengan durasi');
    }

  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
  }
}

testDuration();
