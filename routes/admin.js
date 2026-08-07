const fs = require("fs");
const path = require("path");
const express = require("express");

const router = express.Router();

const siteSettings = require("../lib/site-settings");
const siteContent = require("../lib/site-content");
const db = require("../lib/db");

const DATA_FILE = path.join(__dirname, "..", "data", "enquiries.json");

// Production (Vercel) requires an explicit ADMIN_PASSWORD; the default
// fallback is only safe for local development and would be public on GitHub.
const PASSWORD = process.env.ADMIN_PASSWORD || (process.env.VERCEL ? null : "zensofto@admin");

const IMG_DIR = path.join(__dirname, "..", "public", "img");
const LOGO_EXTS = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

async function readEnquiries() {
  if (db.enabled()) {
    try {
      return await db.listEnquiries();
    } catch (err) {
      console.error("Failed to read enquiries from database:", err);
      return [];
    }
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (err) {
    return [];
  }
}

function writeEnquiries(list) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

function isAuthed(req) {
  const cookie = req.headers.cookie || "";
  return cookie.split(";").some(function (part) {
    const p = part.trim().split("=");
    return p[0] === "zadmin" && p[1] === "1";
  });
}

router.get("/admin", async (req, res) => {
  if (!isAuthed(req)) {
    return res.render("admin", { authed: false, error: null, enquiries: [], stats: null });
  }
  try {
    const enquiries = await readEnquiries();
    const today = new Date().toISOString().slice(0, 10);
    const stats = {
      total: enquiries.length,
      today: enquiries.filter((e) => String(e.createdAt || "").slice(0, 10) === today).length,
    };
    res.render("admin", { authed: true, error: null, enquiries, stats });
  } catch (err) {
    console.error(err);
    res.status(500).send("Could not load enquiries.");
  }
});

router.get("/admin/login", (req, res) => res.redirect("/admin"));

router.post("/admin/login", (req, res) => {
  if (!PASSWORD) {
    return res.render("admin", {
      authed: false,
      error: "Admin password is not configured. Set the ADMIN_PASSWORD environment variable.",
      enquiries: [],
      stats: null,
    });
  }
  const entered = (req.body.password || "").toString();
  if (entered === PASSWORD) {
    res.cookie("zadmin", "1", { httpOnly: true, sameSite: "lax" });
    return res.redirect("/admin");
  }
  res.render("admin", { authed: false, error: "Incorrect password. Try again.", enquiries: [], stats: null });
});

router.post("/admin/logout", (req, res) => {
  res.clearCookie("zadmin");
  res.redirect("/admin");
});

router.post("/admin/delete/:id", async (req, res) => {
  if (!isAuthed(req)) return res.redirect("/admin");
  const id = Number(req.params.id);
  try {
    if (db.enabled()) {
      await db.deleteEnquiry(id);
    } else {
      const list = (await readEnquiries()).filter((e) => e.id !== id);
      writeEnquiries(list);
    }
  } catch (err) {
    console.error("Failed to delete enquiry:", err);
  }
  res.redirect("/admin");
});

// ---------------- Content editor ----------------

router.get("/admin/content", (req, res) => {
  if (!isAuthed(req)) return res.redirect("/admin");
  res.render("admin-content", { content: siteContent.read() });
});

router.post("/admin/content", async (req, res) => {
  if (!isAuthed(req)) return res.redirect("/admin");
  try {
    await siteContent.save(sanitizeContent(req.body));
    res.json({ ok: true });
  } catch (err) {
    console.error("Failed to save content:", err);
    res.status(500).json({ ok: false, error: "Could not save content." });
  }
});

// ---------------- Settings editor ----------------

router.get("/admin/settings", (req, res) => {
  if (!isAuthed(req)) return res.redirect("/admin");
  res.render("admin-settings", { settings: siteSettings.read() });
});

router.post("/admin/settings", async (req, res) => {
  if (!isAuthed(req)) return res.redirect("/admin");
  try {
    const base = siteSettings.read();
    const next = Object.assign({}, base, sanitizeSettings(req.body));

    if (req.body.logo && req.body.logo.type && req.body.logo.data) {
      const mime = String(req.body.logo.type);
      const ext = LOGO_EXTS[mime];
      if (!ext) {
        return res.status(400).json({ ok: false, error: "Unsupported image type." });
      }
      const buf = Buffer.from(String(req.body.logo.data), "base64");
      if (!buf.length || buf.length > 3 * 1024 * 1024) {
        return res.status(400).json({ ok: false, error: "Logo file is empty or too large (max 3MB)." });
      }
      if (db.enabled()) {
        await db.saveAsset(db.LOGO_ASSET, mime, buf);
        next.logo = "/img/brand-logo";
      } else {
        fs.mkdirSync(IMG_DIR, { recursive: true });
        const target = path.join(IMG_DIR, "brand-logo" + ext);
        fs.writeFileSync(target, buf);
        Object.keys(LOGO_EXTS).forEach(function (k) {
          const other = path.join(IMG_DIR, "brand-logo" + LOGO_EXTS[k]);
          if (other !== target) fs.rmSync(other, { force: true });
        });
        next.logo = "/img/brand-logo" + ext;
      }
      next.logoVersion = Date.now();
    }

    await siteSettings.save(next);
    res.json({ ok: true, logoUrl: next.logo + "?v=" + next.logoVersion });
  } catch (err) {
    console.error("Failed to save settings:", err);
    res.status(500).json({ ok: false, error: "Could not save settings." });
  }
});

// ---------------- Sanitization helpers ----------------

function cleanStr(v, max) {
  const s =
    typeof v === "string"
      ? v.trim()
      : typeof v === "number" && isFinite(v)
        ? String(v)
        : "";
  return max ? s.slice(0, max) : s;
}

function cleanArr(v, maxItems, maxLen) {
  if (!Array.isArray(v)) return [];
  return v
    .filter(function (x) {
      return typeof x === "string" && x.trim();
    })
    .slice(0, maxItems)
    .map(function (x) {
      return x.trim().slice(0, maxLen);
    });
}

function cleanArrObj(v, maxItems) {
  if (!Array.isArray(v)) return [];
  return v
    .filter(function (x) {
      return x && typeof x === "object" && !Array.isArray(x);
    })
    .slice(0, maxItems);
}

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function sanitizeContent(body) {
  body = body || {};
  const current = siteContent.read();

  const services = cleanArrObj(body.services, 60).map(function (s) {
    return {
      icon: cleanStr(s.icon, 40),
      title: cleanStr(s.title, 120),
      tagline: cleanStr(s.tagline, 160),
      id: slugify(cleanStr(s.id) || cleanStr(s.title)),
      description: cleanStr(s.description, 600),
      features: cleanArr(s.features, 15, 120),
    };
  });

  const projects = cleanArrObj(body.projects, 60).map(function (p) {
    const prev = current.projects.find(function (x) {
      return x.id === cleanStr(p.id);
    });
    const color = typeof p.color === "string" && COLOR_RE.test(p.color) ? p.color : "#10b981";
    const out = {
      id: slugify(cleanStr(p.id) || cleanStr(p.title)),
      title: cleanStr(p.title, 120),
      category: cleanStr(p.category, 120),
      subtitle: cleanStr(p.subtitle, 160),
      color: color,
      url: cleanStr(p.url, 300),
      description: cleanStr(p.description, 800),
      stack: cleanArr(p.stack, 15, 80),
      highlights: cleanArr(p.highlights, 15, 200),
    };
    if (prev) {
      if (prev.image) out.image = prev.image;
      if (prev.demo) out.demo = prev.demo;
    }
    return out;
  });

  const testimonials = cleanArrObj(body.testimonials, 60).map(function (t) {
    return {
      projectId: slugify(cleanStr(t.projectId)),
      projectName: cleanStr(t.projectName, 120),
      name: cleanStr(t.name, 120),
      role: cleanStr(t.role, 120),
      quote: cleanStr(t.quote, 800),
    };
  });

  const techStack = cleanArrObj(body.techStack, 60).map(function (t) {
    return { name: cleanStr(t.name, 80), icon: cleanStr(t.icon, 40) };
  });

  const whyUs = cleanArrObj(body.whyUs, 60).map(function (w) {
    return {
      icon: cleanStr(w.icon, 40),
      title: cleanStr(w.title, 120),
      description: cleanStr(w.description, 400),
    };
  });

  const processSteps = cleanArrObj(body.processSteps, 60).map(function (s) {
    return {
      number: cleanStr(s.number, 10),
      title: cleanStr(s.title, 120),
      description: cleanStr(s.description, 400),
    };
  });

  const manifesto = {
    body: cleanStr(body.manifesto && body.manifesto.body, 1000),
    points: cleanArr(body.manifesto && body.manifesto.points, 15, 120),
  };

  return { services, projects, testimonials, techStack, whyUs, processSteps, manifesto };
}

function sanitizeSettings(body) {
  body = body || {};
  const b = body.brand || {};
  const hero = body.hero || {};
  const about = body.about || {};
  const contact = body.contact || {};

  return {
    brand: { first: cleanStr(b.first, 30), em: cleanStr(b.em, 30) },
    showWordmark: !!body.showWordmark,
    tagline: cleanStr(body.tagline, 120),
    hero: {
      badge: cleanStr(hero.badge, 120),
      titlePre: cleanStr(hero.titlePre, 200),
      titleHighlight: cleanStr(hero.titleHighlight, 200),
      titlePost: cleanStr(hero.titlePost, 200),
      sub: cleanStr(hero.sub, 600),
    },
    about: {
      eyebrow: cleanStr(about.eyebrow, 120),
      titlePre: cleanStr(about.titlePre, 200),
      titleHighlight: cleanStr(about.titleHighlight, 200),
      titlePost: cleanStr(about.titlePost, 200),
      sub: cleanStr(about.sub, 600),
    },
    contact: {
      email: cleanStr(contact.email, 120),
      phone: cleanStr(contact.phone, 60),
      phoneRaw: cleanStr(contact.phoneRaw, 30),
      address: cleanStr(contact.address, 200),
    },
    stats: cleanArrObj(body.stats, 6).map(function (s) {
      const n = parseInt(cleanStr(s.value), 10);
      return {
        value: isNaN(n) ? 0 : Math.max(0, n),
        suffix: cleanStr(s.suffix, 10),
        label: cleanStr(s.label, 60),
      };
    }),
    marqueeStrip1: cleanArr(body.marquee1, 12, 40),
    marqueeStrip2: cleanArr(body.marquee2, 12, 40),
  };
}

module.exports = router;
