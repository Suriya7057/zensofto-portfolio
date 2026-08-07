// Zensofto autobot — lightweight intent-based reply engine (no external AI).
// Scans the enquiry message for intent keywords and composes a contextual reply.

var INTENT_LINES = {
  pricing:
    "On pricing: we share clear, itemized quotes with no hidden costs once we understand the full scope.",
  timeline:
    "On timeline: most projects ship in 2-6 weeks for an MVP, with weekly demos so you're never in the dark.",
  mobile:
    "We've shipped iOS and Android apps end-to-end (Flutter & React Native), including app-store deployment.",
  web: "We build fast, scalable web apps - marketing sites, storefronts, dashboards and portals that perform and convert.",
  design:
    "Our designers start with wireframes and prototypes, so the experience feels right before a single line of code.",
  ai: "AI is right in our wheelhouse - chatbots, LLM integrations and automation workflows are a big part of what we ship.",
  saas:
    "We take products from MVP to full multi-tenant SaaS - billing, analytics and continuous delivery included.",
  cloud:
    "We handle cloud and DevOps too - AWS/Azure/GCP, Docker & Kubernetes, CI/CD pipelines and 24/7 monitoring.",
};

var INTENT_WORDS = {
  pricing: ["price", "cost", "budget", "how much", "quote", "rate", "charge", "fee", "money", "estimate"],
  timeline: ["timeline", "how long", "deadline", "weeks", "months", "launch", "when", "quick", "urgent", "fast", "duration", "delivery", "schedule"],
  mobile: ["mobile", "android", "ios", "flutter", "react native", "app store", "smartphone", "phone app"],
  web: ["website", "web", "landing", "frontend", "ecommerce", "e-commerce", "shop", "portal", "dashboard", "storefront", "seo"],
  design: ["design", "ui", "ux", "brand", "logo", "prototype", "wireframe", "interface", "visual"],
  ai: ["ai", "chatbot", "automation", "machine learning", "llm", "gpt", "openai", "genai", "intelligent"],
  saas: ["saas", "product", "platform", "mvp", "subscription", "startup"],
  cloud: ["cloud", "aws", "devops", "deploy", "kubernetes", "docker", "hosting", "azure", "gcp", "ci/cd", "infrastructure"],
};

var INTENT_ORDER = ["pricing", "timeline", "mobile", "web", "design", "ai", "saas", "cloud"];

function detectIntents(text) {
  var P = " " + (text || "").toLowerCase().replace(/[^a-z0-9$+/\\-]/g, " ") + " ";
  var found = [];
  INTENT_ORDER.forEach(function (key) {
    var words = INTENT_WORDS[key];
    for (var i = 0; i < words.length; i++) {
      if (P.indexOf(" " + words[i] + " ") !== -1) {
        found.push(key);
        break;
      }
    }
  });
  return found;
}

function generateReply(enquiry) {
  var name = (enquiry.name || "there").trim();
  var service = enquiry.service && enquiry.service !== "General enquiry" ? enquiry.service : "project";
  var budget = enquiry.budget && enquiry.budget !== "Not specified" ? enquiry.budget : null;
  var intents = detectIntents(enquiry.message);
  var lines = [];

  lines.push("Hi " + name + ",");
  lines.push("");
  lines.push("Thanks for getting in touch about your " + service.toLowerCase() + " enquiry - I read through your message and it's on our radar.");

  if (intents.length === 0) {
    lines.push(
      "We can absolutely take this forward. To put together an accurate proposal, we'll follow up within 24 hours to clarify scope, timeline and budget."
    );
  } else {
    intents.forEach(function (key) {
      lines.push(INTENT_LINES[key]);
    });
  }

  if (budget) {
    lines.push("With a budget in the " + budget + " range, we can already tailor a plan that fits - we'll confirm the details with you directly.");
  } else {
    lines.push("If you can share an approximate budget, we'll be able to scope the project even faster.");
  }

  lines.push("");
  lines.push("We'll reply to " + (enquiry.email || "your email") + " within 24 hours - usually much sooner.");
  lines.push("-- Zensofto autobot");
  return lines.join("\n");
}

module.exports = { generateReply: generateReply, detectIntents: detectIntents };
