require("dotenv").config();

const path = require("path");
const fs = require("fs");
const express = require("express");

const enquiryRoutes = require("./routes/enquiry");
const adminRoutes = require("./routes/admin");
const siteSettings = require("./lib/site-settings");
const siteContent = require("./lib/site-content");
const db = require("./lib/db");

if (process.env.VERCEL && !db.enabled()) {
  console.error(
    "WARNING: DATABASE_URL is not set. On Vercel the contact form and admin saves will NOT persist. " +
    "Add a Postgres connection string (Neon/Supabase/Vercel Postgres) to your environment variables."
  );
}

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(express.json({ limit: "6mb" }));

// Serves the uploaded logo from the database (used in DB mode).
app.get("/img/brand-logo", async (req, res, next) => {
  if (!db.enabled()) return next();
  try {
    const asset = await db.getAsset(db.LOGO_ASSET);
    if (!asset) return next();
    res.set("Content-Type", asset.mime);
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    res.send(asset.data);
  } catch (err) {
    next(err);
  }
});

app.use(express.static(path.join(__dirname, "public")));

// Make site info available in every template
app.use((req, res, next) => {
  const settings = siteSettings.read();
  req.settings = settings;
  res.locals.siteName = "Zensofto";
  res.locals.siteTagline = settings.tagline;
  res.locals.settings = settings;
  res.locals.year = new Date().getFullYear();
  next();
});

// Pages
app.get("/", (req, res) => {
  const data = siteContent.read();
  res.render("index", {
    services: data.services,
    projects: data.projects,
    testimonials: data.testimonials,
    stats: req.settings.stats,
    techStack: data.techStack,
    processSteps: data.processSteps,
    whyUs: data.whyUs,
    manifesto: data.manifesto,
    marqueeStrip1: req.settings.marqueeStrip1,
    marqueeStrip2: req.settings.marqueeStrip2,
  });
});

app.get("/services", (req, res) => {
  const data = siteContent.read();
  res.render("services", { services: data.services });
});

app.get("/projects", (req, res) => {
  const data = siteContent.read();
  res.render("projects", { projects: data.projects });
});

app.get("/project/:id", (req, res, next) => {
  const data = siteContent.read();
  const project = data.projects.find((p) => p.id === req.params.id);
  if (!project) return next();
  const testimonial = data.testimonials.find((t) => t.projectId === project.id) || null;
  res.render("project", { project, testimonial });
});

app.get("/demos/:id", (req, res, next) => {
  const data = siteContent.read();
  const project = data.projects.find((p) => p.id === req.params.id);
  if (!project) return next();
  const view = path.join(__dirname, "views", "demos", project.id + ".ejs");
  if (!fs.existsSync(view)) return next();
  res.render("demos/" + project.id, { project });
});

app.get("/about", (req, res) => {
  const data = siteContent.read();
  res.render("about", {
    stats: req.settings.stats,
    processSteps: data.processSteps,
    techStack: data.techStack,
  });
});

app.get("/contact", (req, res) => {
  const data = siteContent.read();
  res.render("contact", {
    services: data.services,
    message: null,
    error: null,
    form: null,
    autobotReply: null,
  });
});

app.use(enquiryRoutes);
app.use(adminRoutes);

// 404
app.use((req, res) => {
  res.status(404).render("404", {});
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Something went wrong on our side. Please try again.");
});

async function bootstrap() {
  try {
    await db.ensureReady();
    await siteSettings.loadFromDb();
    await siteContent.loadFromDb();
  } catch (err) {
    console.error("Database init failed:", err);
    if (err && err.code) console.error("DB error code:", err.code);
  }
  if (require.main === module) {
    app.listen(PORT, () => {
      console.log("--------------------------------------------------");
      console.log("  Zensofto portfolio is running!");
      console.log(`  Open:  http://localhost:${PORT}`);
      if (db.enabled()) console.log("  Storage: Postgres");
      else console.log("  Storage: JSON files (local)");
      console.log("--------------------------------------------------");
    });
  }
}

bootstrap();

module.exports = app;
