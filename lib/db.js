const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

// Prefer an explicit DATABASE_URL, otherwise auto-detect the connection
// string that the Vercel Postgres integration creates (these are prefixed
// with the project name, e.g. zensofto_POSTGRES_URL).
const DATABASE_URL = (function () {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const suffixes = ["POSTGRES_URL", "DATABASE_URL", "PRISMA_DATABASE_URL"];
  for (const suffix of suffixes) {
    for (const key of Object.keys(process.env)) {
      if (key.endsWith(suffix) && process.env[key]) return process.env[key];
    }
  }
  return "";
})();
const ENABLED = !!DATABASE_URL;

const KEY_SETTINGS = "site_settings";
const KEY_CONTENT = "site_content";
const LOGO_ASSET = "brand-logo";

const SETTINGS_FILE = path.join(__dirname, "..", "data", "site-settings.json");
const CONTENT_FILE = path.join(__dirname, "..", "data", "site-content.json");

let pool = null;
let readyPromise = null;

function enabled() {
  return ENABLED;
}

function getPool() {
  if (pool) return pool;
  let host = "?";
  try { host = new URL(DATABASE_URL).hostname; } catch (e) { /* ignore */ }
  console.error("[db] connecting to host:", host);
  const isLocal = /localhost|127\.0\.0\.1/.test(DATABASE_URL);
  const config = {
    connectionString: DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 20000,
    idleTimeoutMillis: 15000,
    family: 4,
  };
  if (!isLocal) config.ssl = { rejectUnauthorized: false };
  pool = new Pool(config);
  pool.on("error", function () { /* keep the process alive on idle client errors */ });
  return pool;
}

function query(text, params) {
  return getPool().query(text, params);
}

function readFileJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    return null;
  }
}

// ---------------- KV (settings / content) ----------------

function getKey(key) {
  return query("SELECT value FROM app_kv WHERE key = $1", [key]).then(function (r) {
    return r.rows.length ? r.rows[0].value : null;
  });
}

function setKey(key, obj) {
  return query(
    "INSERT INTO app_kv (key, value, updated_at) VALUES ($1, $2, now()) " +
      "ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()",
    [key, JSON.stringify(obj)]
  );
}

// ---------------- Enquiries ----------------

function listEnquiries() {
  return query("SELECT data FROM enquiries ORDER BY id DESC").then(function (r) {
    return r.rows.map(function (row) { return row.data; });
  });
}

function insertEnquiry(enquiry) {
  return query(
    "INSERT INTO enquiries (id, data, created_at) VALUES ($1, $2, now())",
    [enquiry.id, JSON.stringify(enquiry)]
  );
}

function deleteEnquiry(id) {
  return query("DELETE FROM enquiries WHERE id = $1", [id]);
}

// ---------------- Assets (logo) ----------------

function getAsset(key) {
  return query("SELECT mime, data FROM app_assets WHERE key = $1", [key]).then(function (r) {
    if (!r.rows.length) return null;
    return { mime: r.rows[0].mime, data: r.rows[0].data };
  });
}

function saveAsset(key, mime, buffer) {
  return query(
    "INSERT INTO app_assets (key, mime, data, updated_at) VALUES ($1, $2, $3, now()) " +
      "ON CONFLICT (key) DO UPDATE SET mime = EXCLUDED.mime, data = EXCLUDED.data, updated_at = now()",
    [key, mime, buffer]
  );
}

// ---------------- Init / seed ----------------

function ensureReady() {
  if (!ENABLED) return Promise.resolve();
  if (!readyPromise) readyPromise = init().catch(function (err) {
    readyPromise = null;
    throw err;
  });
  return readyPromise;
}

async function init() {
  await query(
    "CREATE TABLE IF NOT EXISTS app_kv (" +
      "key text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())"
  );
  await query(
    "CREATE TABLE IF NOT EXISTS enquiries (" +
      "id bigint PRIMARY KEY, data jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now())"
  );
  await query(
    "CREATE TABLE IF NOT EXISTS app_assets (" +
      "key text PRIMARY KEY, mime text NOT NULL, data bytea NOT NULL, " +
      "updated_at timestamptz NOT NULL DEFAULT now())"
  );
  await seed();
}

async function seed() {
  const settings = await getKey(KEY_SETTINGS);
  if (!settings) {
    await setKey(KEY_SETTINGS, readFileJson(SETTINGS_FILE) || {});
  }
  const content = await getKey(KEY_CONTENT);
  if (!content) {
    await setKey(KEY_CONTENT, readFileJson(CONTENT_FILE) || {});
  }
}

module.exports = {
  enabled,
  ensureReady,
  getKey,
  setKey,
  listEnquiries,
  insertEnquiry,
  deleteEnquiry,
  getAsset,
  saveAsset,
  KEY_SETTINGS,
  KEY_CONTENT,
  LOGO_ASSET,
};
