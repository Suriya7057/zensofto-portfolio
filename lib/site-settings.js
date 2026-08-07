const fs = require("fs");
const path = require("path");
const db = require("./db");

const FILE = path.join(__dirname, "..", "data", "site-settings.json");

const DEFAULTS = {
  logo: "/img/zensofto-logo.svg",
  logoVersion: 0,
  showWordmark: true,
  brand: { first: "zen", em: "softo" },
  tagline: "Software Development Agency",
  hero: {
    badge: "Software Development Agency",
    titlePre: "We build software that ",
    titleHighlight: "moves your business",
    titlePost: " forward",
    sub: "Zensofto designs and engineers web apps, mobile products, SaaS platforms and AI-powered solutions for startups and enterprises — delivered on time, done right.",
  },
  about: {
    eyebrow: "About us",
    titlePre: "We're ",
    titleHighlight: "Zensofto",
    titlePost: "",
    sub: "A software development agency that helps businesses turn ideas into reliable, scalable products.",
  },
  contact: {
    email: "zensoftotheni@gmail.com",
    phone: "+91 82201 51045",
    phoneRaw: "+918220151045",
    address: "Theni, Tamilnadu — working worldwide",
  },
  stats: [
    { value: 50, suffix: "+", label: "Projects delivered" },
    { value: 3, suffix: "+", label: "Years of experience" },
    { value: 50, suffix: "+", label: "Happy clients" },
    { value: 100, suffix: "%", label: "Client satisfaction" },
  ],
  marqueeStrip1: ["Ship Faster", "Design First", "Code Clean", "Scale Simply", "Automate Everything", "Launch On Time"],
  marqueeStrip2: ["Web Apps", "Mobile", "AI & ML", "SaaS", "Cloud & DevOps", "UI/UX"],
};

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
  const s = deepMerge(DEFAULTS, stored());
  s.logoUrl = s.logo + (s.logoVersion ? "?v=" + s.logoVersion : "");
  return s;
}

// DB mode: load the stored settings once and keep them in cache (async).
// Re-queries if it failed before, so a cold start with a flaky connection recovers.
function loadFromDb() {
  if (!db.enabled()) return Promise.resolve();
  if (cache) return Promise.resolve();
  return db.getKey(db.KEY_SETTINGS).then(function (value) {
    if (value && typeof value === "object") cache = value;
  }).catch(function (err) {
    console.error("Failed to load settings from database:", err);
  });
}

function save(data) {
  if (db.enabled()) {
    return db.setKey(db.KEY_SETTINGS, data).then(function () {
      cache = data;
    }).catch(function (err) {
      console.error("Failed to save settings to database:", err);
      throw err;
    });
  }
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), "utf8");
  return Promise.resolve();
}

module.exports = { read, save, loadFromDb, DEFAULTS };
