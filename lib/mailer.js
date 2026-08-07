const nodemailer = require("nodemailer");

const HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const PORT = Number(process.env.SMTP_PORT || 465);
const SECURE = process.env.SMTP_SECURE !== "false";
const USER = process.env.SMTP_USER || "";
const PASS = process.env.SMTP_PASS || "";
const TO = process.env.MAIL_TO || USER;
const FROM = process.env.MAIL_FROM || USER;

const ENABLED = !!(USER && PASS && TO);

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: HOST,
      port: PORT,
      secure: SECURE,
      auth: { user: USER, pass: PASS },
    });
  }
  return transporter;
}

function enabled() {
  return ENABLED;
}

// Sends the agency a notification email for a new enquiry.
// Never throws - failures are logged so the contact form keeps working.
function sendEnquiryNotification(enquiry) {
  if (!ENABLED) {
    console.log("Mailer disabled - set SMTP_USER/SMTP_PASS/MAIL_TO to enable email notifications.");
    return Promise.resolve(false);
  }

  const subject = "New enquiry from " + (enquiry.name || "a visitor") + " - " + (enquiry.service || "General enquiry");
  const text = [
    "New enquiry from the contact form:",
    "",
    "Name: " + (enquiry.name || "-"),
    "Email: " + (enquiry.email || "-"),
    "Phone: " + (enquiry.phone || "-"),
    "Service: " + (enquiry.service || "General enquiry"),
    "Budget: " + (enquiry.budget || "Not specified"),
    "",
    "Message:",
    enquiry.message || "-",
    "",
    "---",
    "Autobot reply sent on the site:",
    enquiry.autobotReply || "-",
    "",
    "You can manage this enquiry in the admin panel at /admin.",
  ].join("\n");

  return getTransporter()
    .sendMail({ from: FROM, to: TO, subject: subject, text: text })
    .then(function () {
      return true;
    })
    .catch(function (err) {
      console.error("Failed to send enquiry email:", err.message);
      return false;
    });
}

module.exports = { enabled: enabled, sendEnquiryNotification: sendEnquiryNotification };
