const app = require("../server");
const db = require("../lib/db");
const siteSettings = require("../lib/site-settings");
const siteContent = require("../lib/site-content");

module.exports = async function (req, res) {
  try {
    await db.ensureReady();
    await siteSettings.loadFromDb();
    await siteContent.loadFromDb();
  } catch (err) {
    console.error("Vercel handler init error:", err);
  }
  return app(req, res);
};
