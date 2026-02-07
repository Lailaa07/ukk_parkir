/**
 * TARIF UTILITIES - Hitung harga parkir dengan benar
 * 
 * Gunakan untuk:
 * - Hitung tarif per jam
 * - Hitung tarif per hari
 * - Validasi jenis kendaraan
 */

const { hitungDurasiJam } = require('./durationUtils');

/**
 * TARIF PER JAM (untuk parkir < 24 jam)
 */
const TARIF_PER_JAM = {
  MOTOR: 2000,      // Rp 2.000/jam
  MOBIL: 5000,      // Rp 5.000/jam
  TRUCK: 10000      // Rp 10.000/jam
};

// TARIF PER HARI (optional stub) - jika tidak digunakan, kembalikan null
const TARIF_PER_HARI = {
  MOTOR: null,
  MOBIL: null,
  TRUCK: null,
};


/**
 * Dapatkan tarif per jam untuk jenis kendaraan
 * 
 * @param {string} jenisKendaraan - MOTOR|MOBIL|TRUCK
 * @returns {number|null} - Tarif per jam atau null jika tidak ditemukan
 */
const getTarifPerJam = (jenisKendaraan) => {
  const jenis = jenisKendaraan?.toUpperCase();
  return TARIF_PER_JAM[jenis] || null;
};

/**
 * Dapatkan tarif per hari untuk jenis kendaraan
 * 
 * @param {string} jenisKendaraan - MOTOR|MOBIL|TRUCK
 * @returns {number|null} - Tarif per hari atau null jika tidak ditemukan
 */
// NOTE: Tarif per-hari dihapus. Selalu gunakan tarif per-jam.

/**
 * Hitung biaya parkir berdasarkan durasi & jenis kendaraan
 * 
 * LOGIKA:
 * - Jika durasi < 24 jam → hitung per jam (dibulatkan ke atas dengan Math.ceil)
 * - Jika durasi >= 24 jam → hitung per hari + jam sisanya
 * 
 * CONTOH:
 * - MOTOR 5 jam × Rp 2.000 = Rp 10.000
 * - MOBIL 2 jam × Rp 5.000 = Rp 10.000
 * - MOBIL 1.5 jam = Math.ceil(1.5) × Rp 5.000 = 2 × 5.000 = Rp 10.000
 * - MOBIL 1 hari (24 jam) = Rp 20.000 (lebih murah dari 24 × 5.000 = 120.000)
 * - MOTOR 25 jam = 1 hari (Rp 15.000) + 1 jam (Rp 2.000) = Rp 17.000
 * 
 * @param {string} jenisKendaraan - MOTOR|MOBIL|TRUCK
 * @param {Date|string} waktuMasuk - Waktu masuk
 * @param {Date|string} waktuKeluar - Waktu keluar
 * @returns {object} - { biaya: number, durasi: object, tarif: object, breakdown: string }
 */
const hitungBiayaParkir = (jenisKendaraan, waktuMasuk, waktuKeluar) => {
  try {
    // Validasi input
    if (!jenisKendaraan || !waktuMasuk || !waktuKeluar) {
      return {
        biaya: 0,
        error: 'Data tidak lengkap',
        breakdown: 'Data tidak lengkap'
      };
    }

    const jenis = jenisKendaraan.toUpperCase();
    const tarifJam = getTarifPerJam(jenis);
    const tarifHari = null; // per-day tarif tidak digunakan di logika saat ini

    if (!tarifJam) {
      return {
        biaya: 0,
        error: `Jenis kendaraan tidak dikenal: ${jenisKendaraan}`,
        breakdown: `Jenis kendaraan tidak dikenal: ${jenisKendaraan}`
      };
    }

    // Hitung durasi (jam desimal)
    const durasiJam = hitungDurasiJam(waktuMasuk, waktuKeluar);

    if (!durasiJam || durasiJam <= 0) {
      return {
        biaya: 0,
        error: 'Gagal menghitung durasi',
        breakdown: 'Gagal menghitung durasi'
      };
    }

    // Selalu hitung berdasarkan tarif per-jam saja: pembulatan ke atas
    const jam_dibulatkan = Math.max(1, Math.ceil(durasiJam));
    const biaya = jam_dibulatkan * tarifJam;
    const breakdown = `${jam_dibulatkan} jam × Rp ${tarifJam.toLocaleString('id-ID')} = Rp ${biaya.toLocaleString('id-ID')}`;

    return {
      biaya,
      durasi: {
        jam: jam_dibulatkan,
        hari: 0,
        jam_sisa: jam_dibulatkan,
        total_jam: durasiJam
      },
      tarif: {
        per_jam: tarifJam,
        per_hari: null
      },
      breakdown,
      jenis_kendaraan: jenis
    };
  } catch (error) {
    console.error('Error calculating parking fee:', error);
    return {
      biaya: 0,
      error: error.message,
      breakdown: error.message
    };
  }
};

/**
 * Validasi jenis kendaraan
 * 
 * @param {string} jenisKendaraan - Jenis kendaraan untuk divalidasi
 * @returns {boolean} - True jika valid
 */
const isValidJenisKendaraan = (jenisKendaraan) => {
  const jenis = jenisKendaraan?.toUpperCase();
  return TARIF_PER_JAM.hasOwnProperty(jenis);
};

/**
 * Dapatkan list jenis kendaraan yang valid
 * 
 * @returns {array} - Array jenis kendaraan
 */
const getValidJenisKendaraan = () => {
  return Object.keys(TARIF_PER_JAM);
};

module.exports = {
  TARIF_PER_JAM,
  TARIF_PER_HARI,
  getTarifPerJam,
  getTarifPerHari: (jenis) => TARIF_PER_HARI[jenis] || null,
  hitungBiayaParkir,
  isValidJenisKendaraan,
  getValidJenisKendaraan
};
