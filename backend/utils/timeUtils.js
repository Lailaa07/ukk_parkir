/**
 * TIME UTILITIES - Format waktu dengan timezone Asia/Jakarta
 * Mengatasi offset timezone 7 jam
 * 
 * Gunakan untuk:
 * - Format waktu masuk/keluar (tanpa detik)
 * - Parsing timestamp dengan timezone yang benar
 */

const moment = require('moment-timezone');

const TIMEZONE = 'Asia/Jakarta';

/**
 * Format tanggal ke string "DD MMM YYYY HH:mm" (tanpa detik)
 * Contoh: "05 Feb 2026 05:44"
 * 
 * @param {Date|string} date - Tanggal untuk diformat
 * @returns {string} - Format "05 Feb 2026 05:44"
 */
const formatTimeWithoutSeconds = (date) => {
  if (!date) return '-';
  
  try {
    const m = moment(date).tz(TIMEZONE);
    if (!m.isValid()) return '-';
    return m.format('DD MMM YYYY HH:mm');
  } catch (error) {
    console.error('Error formatting time:', error);
    return '-';
  }
};

/**
 * Format jam & menit saja
 * Contoh: "05:44"
 * 
 * @param {Date|string} date - Tanggal untuk diformat
 * @returns {string} - Format "HH:mm"
 */
const formatTimeOnly = (date) => {
  if (!date) return '-';
  
  try {
    const m = moment(date).tz(TIMEZONE);
    if (!m.isValid()) return '-';
    return m.format('HH:mm');
  } catch (error) {
    console.error('Error formatting time only:', error);
    return '-';
  }
};

/**
 * Konversi Date ke ISO string dengan timezone Jakarta
 * Gunakan saat menyimpan ke database
 * 
 * @param {Date} date - Tanggal untuk dikonversi
 * @returns {string} - ISO string
 */
const toISOString = (date) => {
  if (!date) return null;
  
  try {
    const m = moment(date).tz(TIMEZONE);
    if (!m.isValid()) return null;
    return m.toISOString();
  } catch (error) {
    console.error('Error converting to ISO string:', error);
    return null;
  }
};

/**
 * Parse string datetime ke Date object dengan timezone Jakarta
 * 
 * @param {string} dateString - String datetime
 * @returns {Date|null} - Date object atau null jika invalid
 */
const parseDateTime = (dateString) => {
  if (!dateString) return null;
  
  try {
    const m = moment(dateString).tz(TIMEZONE);
    if (!m.isValid()) return null;
    return m.toDate();
  } catch (error) {
    console.error('Error parsing datetime:', error);
    return null;
  }
};

/**
 * Validasi timezone tidak ada offset
 * (Helper untuk debugging)
 * 
 * @param {Date|string} date - Tanggal untuk dicheck
 * @returns {object} - Info timezone
 */
const validateTimezone = (date) => {
  const m = moment(date).tz(TIMEZONE);
  return {
    time: m.format('YYYY-MM-DD HH:mm:ss'),
    timezone: m.tz(),
    offset: m.format('Z'), // Contoh: +0700
    isValid: m.isValid()
  };
};

module.exports = {
  formatTimeWithoutSeconds,
  formatTimeOnly,
  toISOString,
  parseDateTime,
  validateTimezone,
  TIMEZONE
};
