const moment = require('moment-timezone');
const TIMEZONE = 'Asia/Jakarta';

// Test konversi ISO ke Jakarta
const convertToJakartaDatetime = (isoDatetime) => {
  if (!isoDatetime) return null;
  try {
    const m = moment(isoDatetime).tz(TIMEZONE);
    if (!m.isValid()) return null;
    return m.format('YYYY-MM-DD HH:mm:ss');
  } catch (error) {
    console.error('Error converting datetime to Jakarta timezone:', error);
    return null;
  }
};

// Test 1: Konversi ISO ke Jakarta
console.log('=== Test 1: Konversi ISO ke Jakarta ===');
const isoNow = new Date().toISOString();
console.log('ISO Now:', isoNow);
console.log('Jakarta Now:', convertToJakartaDatetime(isoNow));

// Test 2: Konversi waktu tertentu
console.log('\n=== Test 2: Konversi waktu tertentu ===');
const iso1 = '2026-02-05T12:00:00.000Z'; // 12:00 UTC = 19:00 Jakarta
const iso2 = '2026-02-05T19:00:00.000Z'; // 19:00 UTC = 02:00+1 Jakarta
const iso3 = '2026-02-05T00:00:00.000Z'; // 00:00 UTC = 07:00 Jakarta
console.log('ISO 1:', iso1, '-> Jakarta:', convertToJakartaDatetime(iso1));
console.log('ISO 2:', iso2, '-> Jakarta:', convertToJakartaDatetime(iso2));
console.log('ISO 3:', iso3, '-> Jakarta:', convertToJakartaDatetime(iso3));

// Test 3: Durasi dengan data Jakarta
console.log('\n=== Test 3: Durasi dengan data Jakarta ===');
const masuk_jakarta = convertToJakartaDatetime('2026-02-05T08:00:00.000Z'); // 15:00 Jakarta
const keluar_jakarta = convertToJakartaDatetime('2026-02-05T09:00:00.000Z'); // 16:00 Jakarta
console.log('Masuk Jakarta:', masuk_jakarta);
console.log('Keluar Jakarta:', keluar_jakarta);

// Parse kembali Jakarta time sebagai UTC absolute
const masuk_abs = moment(masuk_jakarta, 'YYYY-MM-DD HH:mm:ss').tz(TIMEZONE);
const keluar_abs = moment(keluar_jakarta, 'YYYY-MM-DD HH:mm:ss').tz(TIMEZONE);
const durasi_jam = keluar_abs.diff(masuk_abs, 'hours', true);
console.log('Durasi (jam):', durasi_jam);
console.log('Durasi (jam dibulatkan):', Math.floor(durasi_jam) || 1);
console.log('Biaya (Rp 2000/jam):', (Math.floor(durasi_jam) || 1) * 2000);

