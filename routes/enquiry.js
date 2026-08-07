const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const DATA_FILE = path.join(__dirname, "..", "data", "enquiries.json");
const autobot = require("../lib/autobot");
const siteContent = require("../lib/site-content");
const db = require("../lib/db");
const mailer = require("../lib/mailer");

function readEnquiries() {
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

router.post("/contact", async (req, res) => {
  const { name, email, phone, service, budget, message } = req.body;
  const data = siteContent.read();

  if (!name || !email || !message) {
    return res.render("contact", {
      services: data.services,
      message: null,
      error: "Please fill in your name, email and message.",
      form: req.body,
      autobotReply: null,
    });
  }

  const enquiry = {
    id: Date.now(),
    name: String(name).trim(),
    email: String(email).trim(),
    phone: phone ? String(phone).trim() : "",
    service: service || "General enquiry",
    budget: budget || "Not specified",
    message: String(message).trim(),
    createdAt: new Date().toISOString(),
  };

  enquiry.autobotReply = autobot.generateReply(enquiry);

  try {
    if (db.enabled()) {
      await db.insertEnquiry(enquiry);
    } else {
      const enquiries = readEnquiries();
      enquiries.push(enquiry);
      writeEnquiries(enquiries);
    }
  } catch (err) {
    console.error("Failed to save enquiry:", err);
    return res.render("contact", {
      services: data.services,
      message: null,
      error: "Something went wrong saving your enquiry. Please try again in a moment.",
      form: req.body,
      autobotReply: null,
    });
  }

  // Email the agency a notification. Failures are logged, never block the visitor.
  await mailer.sendEnquiryNotification(enquiry);

  res.render("contact", {
    services: data.services,
    message: "Thanks for reaching out! The autobot has replied below - our team will follow up within 24 hours.",
    error: null,
    form: req.body,
    autobotReply: enquiry.autobotReply,
  });
});

module.exports = router;
