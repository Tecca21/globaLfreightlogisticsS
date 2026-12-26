const crypto = require('crypto');
const { queryOne } = require('../db');

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomChars(length) {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

/**
 * Generates a unique, human-readable tracking number in format:
 * GFL-YYMMDD-XXXXXX (e.g., GFL-261219-A4K9R2)
 */
async function generateUniqueTrackingNumber() {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');

  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = `GFL-${yy}${mm}${dd}-${randomChars(6)}`;
    const existing = await queryOne('SELECT id FROM shipments WHERE tracking_number = ?', [candidate]);
    if (!existing) {
      return candidate;
    }
  }
  return `GFL-${Date.now().toString(36).toUpperCase()}-${randomChars(4)}`;
}

function normalizeTrackingNumber(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

module.exports = {
  generateUniqueTrackingNumber,
  normalizeTrackingNumber
};
