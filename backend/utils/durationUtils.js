/**
 * DURATION UTILITIES - Hitung durasi parkir dengan benar
 * 
 * Gunakan untuk:
 * - Hitung durasi dalam jam & menit
 * - Hitung durasi dalam hari (untuk perhitungan tarif harian)
 * - Validasi waktu (waktu_keluar >= waktu_masuk)
 */

const moment = require('moment-timezone');

const TIMEZONE = 'Asia/Jakarta';

/**
 * Hitung durasi parkir dalam format { jam, menit, total_menit }
 * 
 * @param {Date|string} waktuMasuk - Waktu kendaraan masuk
 * @param {Date|string} waktuKeluar - Waktu kendaraan keluar
 * @returns {object} - { jam: number, menit: number, total_menit: number }
 * 
 * Contoh:
 * - Input: 2026-02-05 05:44, 2026-02-05 07:15
 * - Output: { jam: 1, menit: 31, total_menit: 91 }
 */
const hitungDurasi = (waktuMasuk, waktuKeluar) => {
  try {
    // Jika belum keluar, return 0
    if (!waktuKeluar) {
      return {
        jam: 0,
        menit: 0,
        total_menit: 0,
        status: 'MASUK'
      };
    }

    const masuk = moment(waktuMasuk).tz(TIMEZONE);
    const keluar = moment(waktuKeluar).tz(TIMEZONE);

    // Validasi
    if (!masuk.isValid() || !keluar.isValid()) {
      console.error('Invalid date:', { waktuMasuk, waktuKeluar });
      return { jam: 0, menit: 0, total_menit: 0, error: true };
    }

    if (keluar.isBefore(masuk)) {
      console.warn('Waktu keluar lebih awal dari masuk:', { waktuMasuk, waktuKeluar });
      return { jam: 0, menit: 0, total_menit: 0, error: true };
    }

    // Hitung durasi dalam menit
    const total_menit = keluar.diff(masuk, 'minutes');
    const jam = Math.floor(total_menit / 60);
    const menit = total_menit % 60;

    return {
      jam,
      menit,
      total_menit,
      status: 'KELUAR'
    };
  } catch (error) {
    console.error('Error calculating duration:', error);
    return { jam: 0, menit: 0, total_menit: 0, error: true };
  }
};

/**
 * Hitung durasi dalam jam (desimal) untuk perhitungan tarif
 * 
 * @param {Date|string} waktuMasuk - Waktu masuk
 * @param {Date|string} waktuKeluar - Waktu keluar
 * @returns {number} - Durasi dalam jam (desimal, contoh: 2.5 jam)
 * 
 * Contoh:
 * - Input: 2026-02-05 05:00, 2026-02-05 07:30
 * - Output: 2.5
 */
const hitungDurasiJam = (waktuMasuk, waktuKeluar) => {
  try {
    if (!waktuKeluar) return 0;

    const masuk = moment(waktuMasuk).tz(TIMEZONE);
    const keluar = moment(waktuKeluar).tz(TIMEZONE);

    if (!masuk.isValid() || !keluar.isValid()) return 0;
    if (keluar.isBefore(masuk)) return 0;

    // Hitung durasi dalam menit, lalu konversi ke jam
    const durasi_menit = keluar.diff(masuk, 'minutes');
    return durasi_menit / 60;
  } catch (error) {
    console.error('Error calculating duration in hours:', error);
    return 0;
  }
};

/**
 * Hitung durasi dalam hari (untuk perhitungan tarif harian)
 * PENTING: Durasi 24 jam dihitung sebagai 1 hari, bukan 2 hari
 * 
 * @param {Date|string} waktuMasuk - Waktu masuk
 * @param {Date|string} waktuKeluar - Waktu keluar
 * @returns {object} - { hari: number, jam_sisa: number, total_jam: number }
 * 
 * Contoh:
 * - Parkir 25 jam → { hari: 1, jam_sisa: 1, total_jam: 25 }
 * - Parkir 48 jam → { hari: 2, jam_sisa: 0, total_jam: 48 }
 * - Parkir 5 jam → { hari: 0, jam_sisa: 5, total_jam: 5 }
 */
const hitungDurasiHari = (waktuMasuk, waktuKeluar) => {
  try {
    if (!waktuKeluar) {
      return { hari: 0, jam_sisa: 0, total_jam: 0 };
    }

    const masuk = moment(waktuMasuk).tz(TIMEZONE);
    const keluar = moment(waktuKeluar).tz(TIMEZONE);

    if (!masuk.isValid() || !keluar.isValid()) {
      return { hari: 0, jam_sisa: 0, total_jam: 0, error: true };
    }

    if (keluar.isBefore(masuk)) {
      return { hari: 0, jam_sisa: 0, total_jam: 0, error: true };
    }

    // Hitung total jam sebagai desimal
    const total_jam = keluar.diff(masuk, 'hours', true); // desimal, misal 25.5

    // Hitung hari penuh
    let hari = Math.floor(total_jam / 24);

    // Jam sisa = sisa jam setelah hari penuh
    // Gunakan Math.floor untuk jam penuh, kemudian tambah 1 jam jika ada sisa pecahan
    let sisa = total_jam - hari * 24;
    let jam_sisa = Math.floor(sisa);

    // Jika ada sisa pecahan (0.5 jam, 0.1 jam, dll), hitung sebagai 1 jam tambahan
    if (sisa > jam_sisa) {
      jam_sisa += 1;
    }

    // Jika jam_sisa == 24 (edge case), naikkan hari dan set sisa 0
    if (jam_sisa === 24) {
      hari += 1;
      jam_sisa = 0;
    }

    return {
      hari,
      jam_sisa,
      total_jam: total_jam
    };
  } catch (error) {
    console.error('Error calculating duration in days:', error);
    return { hari: 0, jam_sisa: 0, total_jam: 0, error: true };
  }
};

/**
 * Format durasi untuk tampilan (contoh: "1j 31m" atau "2 hari 5 jam")
 * 
 * @param {number} jam - Jumlah jam
 * @param {number} menit - Jumlah menit
 * @returns {string} - Formatted string
 */
const formatDurasi = (jam, menit) => {
  if (jam === 0 && menit === 0) return '-';
  
  const parts = [];
  if (jam > 0) parts.push(`${jam}j`);
  if (menit > 0) parts.push(`${menit}m`);
  
  return parts.join(' ') || '-';
};

module.exports = {
  hitungDurasi,
  hitungDurasiJam,
  hitungDurasiHari,
  formatDurasi,
  TIMEZONE
};
