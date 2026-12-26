const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL ? path.join('/tmp', 'gfl-data') : path.join(ROOT_DIR, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'gfl.sqlite');
const SECRET_FILE = path.join(DATA_DIR, '.jwt_secret');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

// An sslmode in the URL overrides the `ssl` option passed to pg in db.js, which makes
// Supabase connections fail with "self-signed certificate". SSL is configured in db.js only.
function stripSslMode(url) {
  const [base, query] = url.split('?');
  if (!query) return url;
  const kept = query.split('&').filter((p) => p && !/^(sslmode|uselibpqcompat)=/i.test(p));
  return kept.length ? `${base}?${kept.join('&')}` : base;
}

const DATABASE_URL = stripSslMode(
  (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  ).trim()
);

const USE_POSTGRES = Boolean(DATABASE_URL);
let cachedJwtSecret = null;

function ensureDirectories() {
  if (USE_POSTGRES) return;
  try {
    [DATA_DIR, UPLOAD_DIR].forEach((dir) => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  } catch (err) {
    console.warn('[GFL] Could not create local data directory:', err.message);
  }
}

function isJwtConfigured() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 32) {
    return true;
  }
  return !IS_VERCEL;
}

function getJwtSecret() {
  if (cachedJwtSecret) return cachedJwtSecret;

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 32) {
    cachedJwtSecret = process.env.JWT_SECRET.trim();
    return cachedJwtSecret;
  }

  if (IS_VERCEL) {
    throw new Error(
      '[GFL] Missing JWT_SECRET environment variable on Vercel. Add a random 32+ character JWT_SECRET in Project Settings → Environment Variables.'
    );
  }

  ensureDirectories();
  if (fs.existsSync(SECRET_FILE)) {
    const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
    if (existing.length >= 32) {
      cachedJwtSecret = existing;
      return cachedJwtSecret;
    }
  }
  cachedJwtSecret = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, cachedJwtSecret, { mode: 0o600 });
  return cachedJwtSecret;
}

ensureDirectories();

module.exports = {
  ROOT_DIR,
  DATA_DIR,
  UPLOAD_DIR,
  DB_PATH,
  PUBLIC_DIR,
  IS_VERCEL,
  DATABASE_URL,
  USE_POSTGRES,
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || (IS_VERCEL ? 'production' : 'development'),
  IS_PROD: IS_VERCEL || process.env.NODE_ENV === 'production',
  getJwtSecret,
  isJwtConfigured,
  JWT_EXPIRES_IN: '12h',
  COOKIE_NAME: 'gfl_session',
  MAX_UPLOAD_BYTES: (Number(process.env.MAX_UPLOAD_MB) || (IS_VERCEL ? 4 : 10)) * 1024 * 1024,
  ADMIN_BOOTSTRAP: {
    name: (process.env.ADMIN_NAME || '').trim(),
    email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || ''
  }
};
