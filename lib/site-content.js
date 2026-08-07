const fs = require("fs");
const path = require("path");
const db = require("./db");
const defaults = require("./site-data");

const FILE = path.join(__dirname, "..", "data", "site-content.json");

let cache = null;

function isObj(v) {
  return v && typeof v === "object" && !Array.isArray(v);
}

function deepMerge(base, extra) {
  const out = Array.isArray(base) ? base.slice() : isObj(base) ? Object.assign({}, base) : base;
  if (!isObj(extra)) return out;
  Object.keys(extra).forEach(function (k) {
    if (extra[k] === undefined) return;
    if (isObj(extra[k]) && isObj(out[k])) out[k] = deepMerge(out[k], extra[k]);
    else out[k] = extra[k];
  });
  return out;
}

function stored() {
  if (cache) return cache;
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch (err) {
    return {};
  }
}

function read() {
  return deepMerge(defaults, stored());
}

// DB mode: load the stored content once and keep it in cache (async).
// Re-queries if it failed before, so a cold start with a flaky connection recovers.
function loadFromDb() {
  if (!db.enabled()) return Promise.resolve();
  if (cache) return Promise.resolve();
  return db.getKey(db.KEY_CONTENT).then(function (value) {
    if (value && typeof value === "object") cache = value;
  }).catch(function (err) {
    console.error("Failed to load content from database:", err);
  });
}

function save(data) {
  if (db.enabled()) {
    return db.setKey(db.KEY_CONTENT, data).then(function () {
      cache = data;
    }).catch(function (err) {
      console.error("Failed to save content to database:", err);
      throw err;
    });
  }
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), "utf8");
  return Promise.resolve();
}

module.exports = { read, save, loadFromDb, DEFAULTS: defaults };
