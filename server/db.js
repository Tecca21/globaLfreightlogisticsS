const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const {
  DB_PATH,
  DATA_DIR,
  ADMIN_BOOTSTRAP,
  DATABASE_URL,
  USE_POSTGRES,
  IS_VERCEL
} = require('./config');

let pgPool = null;
let sqliteDb = null;
let initPromise = null;

function convertPlaceholders(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

function normalizeParam(val) {
  if (val === undefined) return null;
  return val;
}

function persistSqlite() {
  if (!sqliteDb) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const data = sqliteDb.export();
  const buffer = Buffer.from(data);
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, buffer);
  fs.renameSync(tmpPath, DB_PATH);
}

async function queryAll(sql, params = []) {
  await initDatabase();
  const bound = params.map(normalizeParam);

  if (USE_POSTGRES) {
    const res = await pgPool.query(convertPlaceholders(sql), bound);
    return res.rows;
  }

  const stmt = sqliteDb.prepare(sql);
  try {
    stmt.bind(bound);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    return rows;
  } finally {
    stmt.free();
  }
}

async function queryOne(sql, params = []) {
  const rows = await queryAll(sql, params);
  return rows.length ? rows[0] : null;
}

async function execute(sql, params = [], autoPersist = true) {
  await initDatabase();
  const bound = params.map(normalizeParam);

  if (USE_POSTGRES) {
    let pgSql = convertPlaceholders(sql).trim();
    const isInsert = /^INSERT\s+/i.test(pgSql);
    if (isInsert && !/\bRETURNING\b/i.test(pgSql)) {
      pgSql = `${pgSql} RETURNING id`;
    }
    const res = await pgPool.query(pgSql, bound);
    return {
      lastInsertRowid: isInsert ? res.rows?.[0]?.id || 0 : 0,
      changes: res.rowCount || 0
    };
  }

  sqliteDb.run(sql, bound);
  const meta = sqliteDb.exec('SELECT last_insert_rowid() AS id, changes() AS changes');
  const lastInsertRowid = meta[0]?.values?.[0]?.[0] || 0;
  const changes = meta[0]?.values?.[0]?.[1] || 0;
  if (autoPersist) {
    persistSqlite();
  }
  return { lastInsertRowid, changes };
}

async function initPostgresSchema() {
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('super_admin', 'operations', 'support')) DEFAULT 'operations',
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS customers (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      company TEXT DEFAULT '',
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      address TEXT DEFAULT '',
      city TEXT DEFAULT '',
      country TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS shipments (
      id SERIAL PRIMARY KEY,
      tracking_number TEXT NOT NULL UNIQUE,
      sender_customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
      recipient_customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
      sender_name TEXT NOT NULL,
      sender_company TEXT DEFAULT '',
      sender_email TEXT DEFAULT '',
      sender_phone TEXT DEFAULT '',
      sender_address TEXT DEFAULT '',
      recipient_name TEXT NOT NULL,
      recipient_company TEXT DEFAULT '',
      recipient_email TEXT DEFAULT '',
      recipient_phone TEXT DEFAULT '',
      recipient_address TEXT DEFAULT '',
      origin_country TEXT NOT NULL,
      origin_city TEXT NOT NULL,
      origin_facility TEXT DEFAULT '',
      origin_lat DOUBLE PRECISION,
      origin_lng DOUBLE PRECISION,
      destination_country TEXT NOT NULL,
      destination_city TEXT NOT NULL,
      destination_facility TEXT DEFAULT '',
      destination_lat DOUBLE PRECISION,
      destination_lng DOUBLE PRECISION,
      shipping_method TEXT NOT NULL,
      package_description TEXT NOT NULL,
      package_count INTEGER NOT NULL DEFAULT 1,
      weight_kg DOUBLE PRECISION NOT NULL DEFAULT 0,
      dimensions TEXT DEFAULT '',
      declared_value TEXT DEFAULT '',
      booking_date TEXT NOT NULL,
      estimated_delivery_date TEXT NOT NULL,
      current_stage_code TEXT NOT NULL,
      current_status TEXT NOT NULL,
      current_location TEXT NOT NULL,
      latest_update_note TEXT DEFAULT '',
      service_level TEXT DEFAULT 'Standard International',
      customs_status TEXT DEFAULT 'Pending',
      is_archived INTEGER NOT NULL DEFAULT 0,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT
    )`,
    `CREATE INDEX IF NOT EXISTS idx_shipments_tracking ON shipments(tracking_number)`,
    `CREATE INDEX IF NOT EXISTS idx_shipments_archived ON shipments(is_archived)`,
    `CREATE INDEX IF NOT EXISTS idx_shipments_stage ON shipments(current_stage_code)`,
    `CREATE TABLE IF NOT EXISTS tracking_events (
      id SERIAL PRIMARY KEY,
      shipment_id INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
      stage_code TEXT NOT NULL,
      stage_label TEXT NOT NULL,
      stage_step INTEGER NOT NULL,
      facility TEXT NOT NULL,
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      lat DOUBLE PRECISION,
      lng DOUBLE PRECISION,
      description TEXT NOT NULL,
      event_timestamp TEXT NOT NULL,
      is_verified_milestone INTEGER NOT NULL DEFAULT 1,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT
    )`,
    `CREATE INDEX IF NOT EXISTS idx_events_shipment ON tracking_events(shipment_id)`,
    `CREATE TABLE IF NOT EXISTS shipment_documents (
      id SERIAL PRIMARY KEY,
      shipment_id INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
      original_name TEXT NOT NULL,
      stored_name TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      doc_category TEXT DEFAULT 'Shipping Document',
      file_data BYTEA,
      uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      type TEXT NOT NULL CHECK(type IN ('contact', 'support', 'shipment_enquiry', 'quote')) DEFAULT 'contact',
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      company TEXT DEFAULT '',
      tracking_number TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('new', 'in_progress', 'resolved')) DEFAULT 'new',
      assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      user_email TEXT DEFAULT '',
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT DEFAULT '',
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::TEXT
    )`
  ];

  for (const stmt of statements) {
    await pgPool.query(stmt);
  }
  await enableRowLevelSecurity();
}

// Supabase can expose tables in the public schema through its own REST API. RLS with no
// policies blocks that access; this server connects as the table owner, so it is unaffected.
async function enableRowLevelSecurity() {
  const { rows } = await pgPool.query(
    `SELECT relname FROM pg_class
     WHERE relnamespace = current_schema()::regnamespace
       AND relkind = 'r'
       AND NOT relrowsecurity
       AND relname IN ('users', 'customers', 'shipments', 'tracking_events', 'shipment_documents', 'inquiries', 'audit_logs')`
  );
  for (const { relname } of rows) {
    await pgPool.query(`ALTER TABLE ${relname} ENABLE ROW LEVEL SECURITY`);
  }
}

function initSqliteSchema() {
  sqliteDb.run(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('super_admin', 'operations', 'support')) DEFAULT 'operations',
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      company TEXT DEFAULT '',
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      address TEXT DEFAULT '',
      city TEXT DEFAULT '',
      country TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS shipments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_number TEXT NOT NULL UNIQUE,
      sender_customer_id INTEGER,
      recipient_customer_id INTEGER,
      sender_name TEXT NOT NULL,
      sender_company TEXT DEFAULT '',
      sender_email TEXT DEFAULT '',
      sender_phone TEXT DEFAULT '',
      sender_address TEXT DEFAULT '',
      recipient_name TEXT NOT NULL,
      recipient_company TEXT DEFAULT '',
      recipient_email TEXT DEFAULT '',
      recipient_phone TEXT DEFAULT '',
      recipient_address TEXT DEFAULT '',
      origin_country TEXT NOT NULL,
      origin_city TEXT NOT NULL,
      origin_facility TEXT DEFAULT '',
      origin_lat REAL,
      origin_lng REAL,
      destination_country TEXT NOT NULL,
      destination_city TEXT NOT NULL,
      destination_facility TEXT DEFAULT '',
      destination_lat REAL,
      destination_lng REAL,
      shipping_method TEXT NOT NULL,
      package_description TEXT NOT NULL,
      package_count INTEGER NOT NULL DEFAULT 1,
      weight_kg REAL NOT NULL DEFAULT 0,
      dimensions TEXT DEFAULT '',
      declared_value TEXT DEFAULT '',
      booking_date TEXT NOT NULL,
      estimated_delivery_date TEXT NOT NULL,
      current_stage_code TEXT NOT NULL,
      current_status TEXT NOT NULL,
      current_location TEXT NOT NULL,
      latest_update_note TEXT DEFAULT '',
      service_level TEXT DEFAULT 'Standard International',
      customs_status TEXT DEFAULT 'Pending',
      is_archived INTEGER NOT NULL DEFAULT 0,
      created_by INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_customer_id) REFERENCES customers(id) ON DELETE SET NULL,
      FOREIGN KEY (recipient_customer_id) REFERENCES customers(id) ON DELETE SET NULL,
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_shipments_tracking ON shipments(tracking_number);
    CREATE INDEX IF NOT EXISTS idx_shipments_archived ON shipments(is_archived);
    CREATE INDEX IF NOT EXISTS idx_shipments_stage ON shipments(current_stage_code);

    CREATE TABLE IF NOT EXISTS tracking_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shipment_id INTEGER NOT NULL,
      stage_code TEXT NOT NULL,
      stage_label TEXT NOT NULL,
      stage_step INTEGER NOT NULL,
      facility TEXT NOT NULL,
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      lat REAL,
      lng REAL,
      description TEXT NOT NULL,
      event_timestamp TEXT NOT NULL,
      is_verified_milestone INTEGER NOT NULL DEFAULT 1,
      created_by INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE,
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_events_shipment ON tracking_events(shipment_id);

    CREATE TABLE IF NOT EXISTS shipment_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shipment_id INTEGER NOT NULL,
      original_name TEXT NOT NULL,
      stored_name TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      doc_category TEXT DEFAULT 'Shipping Document',
      file_data BLOB,
      uploaded_by INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE,
      FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('contact', 'support', 'shipment_enquiry', 'quote')) DEFAULT 'contact',
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      company TEXT DEFAULT '',
      tracking_number TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('new', 'in_progress', 'resolved')) DEFAULT 'new',
      assigned_to INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_email TEXT DEFAULT '',
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT DEFAULT '',
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);
  persistSqlite();
}

async function bootstrapAdminIfConfigured() {
  const row = await queryOneInternal('SELECT COUNT(*) AS count FROM users');
  if (row && Number(row.count) > 0) return;

  if (ADMIN_BOOTSTRAP.email && ADMIN_BOOTSTRAP.password && ADMIN_BOOTSTRAP.password.length >= 10) {
    const hash = await bcrypt.hash(ADMIN_BOOTSTRAP.password, 12);
    const nowIso = new Date().toISOString();
    await executeInternal(
      `INSERT INTO users (name, email, password_hash, role, is_active, created_at, updated_at) VALUES (?, ?, ?, 'super_admin', 1, ?, ?)`,
      [ADMIN_BOOTSTRAP.name || 'System Administrator', ADMIN_BOOTSTRAP.email, hash, nowIso, nowIso]
    );
    console.log(`[GFL] Initial super_admin bootstrapped from environment for ${ADMIN_BOOTSTRAP.email}`);
  } else {
    console.log('[GFL] No administrator account exists yet. Visit /admin to complete Initial Administrator Setup.');
  }
}

async function queryOneInternal(sql, params = []) {
  const bound = params.map(normalizeParam);
  if (USE_POSTGRES) {
    const res = await pgPool.query(convertPlaceholders(sql), bound);
    return res.rows[0] || null;
  }
  const stmt = sqliteDb.prepare(sql);
  try {
    stmt.bind(bound);
    return stmt.step() ? stmt.getAsObject() : null;
  } finally {
    stmt.free();
  }
}

async function executeInternal(sql, params = []) {
  const bound = params.map(normalizeParam);
  if (USE_POSTGRES) {
    await pgPool.query(convertPlaceholders(sql), bound);
    return;
  }
  sqliteDb.run(sql, bound);
  persistSqlite();
}

async function initDatabase() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (IS_VERCEL && !USE_POSTGRES) {
      throw new Error(
        '[GFL] DATABASE_URL is required on Vercel. Add your Supabase Transaction pooler connection string in Project Settings → Environment Variables so shipments, admin accounts, and documents persist permanently.'
      );
    }

    if (USE_POSTGRES) {
      const { Pool } = require('pg');
      const needsSsl = !/localhost|127\.0\.0\.1/i.test(DATABASE_URL);
      pgPool = new Pool({
        connectionString: DATABASE_URL,
        ssl: needsSsl ? { rejectUnauthorized: false } : false,
        max: IS_VERCEL ? 4 : 10,
        idleTimeoutMillis: 30000
      });
      await initPostgresSchema();
      console.log('[GFL] Connected to PostgreSQL database.');
    } else {
      const initSqlJs = require('sql.js');
      const SQL = await initSqlJs({
        locateFile: (file) => path.join(path.dirname(require.resolve('sql.js')), file)
      });
      if (fs.existsSync(DB_PATH)) {
        const fileBuffer = fs.readFileSync(DB_PATH);
        sqliteDb = new SQL.Database(fileBuffer);
      } else {
        sqliteDb = new SQL.Database();
      }
      initSqliteSchema();
      console.log('[GFL] Connected to local SQLite database (sql.js).');
    }

    // IMPORTANT: No invented/fake shipments are ever seeded into the database.
    await bootstrapAdminIfConfigured();
  })();

  try {
    await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
  return initPromise;
}

async function logAudit({ user, action, entityType, entityId = '', summary }) {
  try {
    await execute(
      `INSERT INTO audit_logs (user_id, user_email, action, entity_type, entity_id, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user?.id || null,
        user?.email || 'system',
        action,
        entityType,
        String(entityId || ''),
        summary,
        new Date().toISOString()
      ]
    );
  } catch (err) {
    console.error('[GFL] Audit log error:', err.message);
  }
}

module.exports = {
  initDatabase,
  queryAll,
  queryOne,
  execute,
  logAudit,
  USE_POSTGRES
};
