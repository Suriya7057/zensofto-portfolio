module.exports = {
  stats: [
    { value: 50, suffix: "+", label: "Projects delivered" },
    { value: 3, suffix: "+", label: "Years of experience" },
    { value: 50, suffix: "+", label: "Happy clients" },
    { value: 100, suffix: "%", label: "Client satisfaction" },
  ],

  services: [
    {
      id: "web-development",
      icon: "globe",
      title: "Web Development",
      tagline: "Fast, scalable websites & web apps",
      description:
        "From marketing sites to full-featured platforms, we build responsive, high-performance web applications with modern frameworks.",
      features: [
        "Custom websites & landing pages",
        "Progressive Web Apps (PWA)",
        "E-commerce solutions",
        "CMS & dashboards",
        "REST / GraphQL APIs",
      ],
    },
    {
      id: "mobile-apps",
      icon: "smartphone",
      title: "Mobile App Development",
      tagline: "Native-quality apps for iOS & Android",
      description:
        "We design and develop cross-platform mobile applications that feel native, perform flawlessly, and scale with your users.",
      features: [
        "iOS & Android apps",
        "Cross-platform (React Native / Flutter)",
        "App store deployment",
        "Push notifications",
        "Offline-first features",
      ],
    },
    {
      id: "ui-ux-design",
      icon: "pen",
      title: "UI/UX Design",
      tagline: "Interfaces your users will love",
      description:
        "Research-driven product design that turns complex problems into clean, intuitive, and beautiful user experiences.",
      features: [
        "Wireframes & prototypes",
        "Design systems & style guides",
        "Brand identity",
        "Usability testing",
        "Interactive mockups",
      ],
    },
    {
      id: "saas-platforms",
      icon: "layers",
      title: "SaaS & Product Development",
      tagline: "From idea to scalable product",
      description:
        "End-to-end product development. We take your idea from MVP to a fully-featured SaaS platform your customers depend on.",
      features: [
        "MVP development",
        "Multi-tenant architecture",
        "Subscription & billing",
        "Analytics & reporting",
        "Continuous delivery",
      ],
    },
    {
      id: "cloud-devops",
      icon: "cloud",
      title: "Cloud & DevOps",
      tagline: "Deploy, scale & stay reliable",
      description:
        "We modernize your infrastructure with cloud-native practices, automation, and monitoring that keep your systems running 24/7.",
      features: [
        "AWS / Azure / GCP",
        "CI/CD pipelines",
        "Docker & Kubernetes",
        "Database optimization",
        "Monitoring & security",
      ],
    },
    {
      id: "ai-integration",
      icon: "brain",
      title: "AI & Automation",
      tagline: "Intelligence baked into your software",
      description:
        "We integrate AI features and automation workflows that save your team hours and give your product a competitive edge.",
      features: [
        "Chatbots & assistants",
        "LLM / OpenAI integration",
        "Workflow automation",
        "Data processing pipelines",
        "Predictive analytics",
      ],
    },
  ],

  projects: [
    {
      id: "finloom",
      category: "SaaS Platform",
      title: "FinLoom",
      subtitle: "AI-powered personal finance manager",
      description:
        "FinLoom is a fintech SaaS that helps users track spending, set budgets and get AI-driven insights. We built the entire product from MVP to 40k+ users.",
      stack: ["Node.js", "React", "PostgreSQL", "Redis", "AWS"],
      image: "finloom",
      color: "#10b981",
      highlights: [
        "AI spending insights & forecasts",
        "Bank-level data encryption",
        "Handles 1M+ transactions / month",
        "99.9% uptime on AWS",
      ],
      url: "#",
      demo: {
        headline: "Your money, finally makes sense.",
        sub: "FinLoom connects your accounts, tracks every rupee and shows you exactly where your money goes — with AI tips that actually help.",
        cta: "Start tracking free",
        stats: ["40k+ users", "₹1.2B tracked", "4.8★ rating"],
        features: ["Smart budgets", "AI insights", "Bank-level security"],
      },
    },
    {
      id: "shopgrid",
      category: "E-commerce",
      title: "ShopGrid",
      subtitle: "Headless e-commerce storefront",
      description:
        "A blazing-fast headless commerce store for a retail brand. Custom storefront, real-time inventory, and a 45% boost in conversions.",
      stack: ["Next.js", "Shopify API", "Tailwind", "Vercel"],
      image: "shopgrid",
      color: "#f59e0b",
      highlights: [
        "45% increase in conversions",
        "< 1s page load times",
        "Real-time inventory sync",
        "Full order management admin",
      ],
      url: "#",
      demo: {
        headline: "Shop smarter. Sell faster.",
        sub: "A fast, modern storefront for your favourite products — free delivery over ₹999, easy returns and secure checkout in seconds.",
        cta: "Shop the collection",
        stats: ["12k+ products", "45% more sales", "1M+ visitors"],
        features: ["Fast checkout", "Live stock", "Easy returns"],
      },
    },
    {
      id: "meditrack",
      category: "HealthTech",
      title: "MediTrack",
      subtitle: "Clinic management & patient portal",
      description:
        "A complete clinic management system for a network of 12 clinics — appointments, patient records, billing, and role-based staff access.",
      stack: ["React Native", "Node.js", "MongoDB", "Firebase"],
      image: "meditrack",
      color: "#3b82f6",
      highlights: [
        "12 clinics onboarded",
        "15k+ patients managed",
        "Automated SMS reminders",
        "Offline-capable mobile app",
      ],
      url: "#",
      demo: {
        headline: "Healthcare that fits in your pocket.",
        sub: "Book appointments, view prescriptions and talk to your clinic from anywhere. MediTrack keeps your records safe and handy.",
        cta: "Book an appointment",
        stats: ["12 clinics", "15k+ patients", "50+ doctors"],
        features: ["Online booking", "Digital records", "SMS reminders"],
      },
    },
    {
      id: "evently",
      category: "Web App",
      title: "Evently",
      subtitle: "Event discovery & ticketing platform",
      description:
        "A social event platform where organizers create events, sell tickets and engage attendees — complete with live analytics.",
      stack: ["Vue.js", "Django", "PostgreSQL", "Stripe"],
      image: "evently",
      color: "#8b5cf6",
      highlights: [
        "10k+ monthly active users",
        "Live seat-selection ticketing",
        "Integrated payment gateway",
        "Real-time event analytics",
      ],
      url: "#",
      demo: {
        headline: "Find your next great event.",
        sub: "Discover concerts, workshops and meetups near you. Grab your tickets in seconds — no queues, no hassle.",
        cta: "Explore events",
        stats: ["10k+ monthly users", "1k+ events", "100k tickets sold"],
        features: ["Live seat picker", "Secure payments", "Event analytics"],
      },
    },
    {
      id: "cargoflow",
      category: "Logistics",
      title: "CargoFlow",
      subtitle: "Fleet & shipment tracking dashboard",
      description:
        "A logistics dashboard that tracks shipments in real time across a fleet of 200+ vehicles, with route optimization and driver apps.",
      stack: ["React", "Node.js", "MongoDB", "WebSockets", "Google Maps"],
      image: "cargoflow",
      color: "#06b6d4",
      highlights: [
        "Live GPS tracking",
        "Route optimization (-18% fuel)",
        "Driver mobile app",
        "Automated dispatch alerts",
      ],
      url: "#",
      demo: {
        headline: "Every shipment, live on one screen.",
        sub: "Track your fleet and shipments in real time. CargoFlow gives you live location, alerts and smarter routes for your drivers.",
        cta: "Track a shipment",
        stats: ["200+ vehicles", "18% less fuel", "24/7 tracking"],
        features: ["Live GPS", "Smart routes", "Instant alerts"],
      },
    },
    {
      id: "brightlearn",
      category: "EdTech",
      title: "BrightLearn",
      subtitle: "Interactive learning platform",
      description:
        "An online learning platform with video courses, quizzes, certificates and a student dashboard used by thousands of learners.",
      stack: ["React", "Node.js", "MongoDB", "Razorpay"],
      image: "brightlearn",
      color: "#ef4444",
      highlights: [
        "8k+ enrolled students",
        "Video course delivery",
        "Certificate generation",
        "Secure payment gateway",
      ],
      url: "#",
      demo: {
        headline: "Learn anything. Earn everywhere.",
        sub: "Video courses, quizzes and certificates that fit your schedule. Start learning today and level up your skills with BrightLearn.",
        cta: "Start learning free",
        stats: ["8k+ learners", "120+ courses", "90% completion"],
        features: ["Video lessons", "Certificates", "Track progress"],
      },
    },
  ],

  marqueeStrip1: [
    "Ship Faster",
    "Design First",
    "Code Clean",
    "Scale Simply",
    "Automate Everything",
    "Launch On Time",
  ],
  marqueeStrip2: ["Web Apps", "Mobile", "AI & ML", "SaaS", "Cloud & DevOps", "UI/UX"],

  techStack: [
    { name: "JavaScript", icon: "js" },
    { name: "TypeScript", icon: "ts" },
    { name: "React", icon: "react" },
    { name: "Node.js", icon: "node" },
    { name: "Python", icon: "py" },
    { name: "MongoDB", icon: "mongo" },
    { name: "PostgreSQL", icon: "pg" },
    { name: "AWS", icon: "aws" },
    { name: "Docker", icon: "docker" },
    { name: "Flutter", icon: "flutter" },
  ],

  whyUs: [
    {
      icon: "users",
      title: "Senior-only teams",
      description:
        "Every project is staffed with senior engineers and designers. No hand-offs to juniors learning on your budget.",
    },
    {
      icon: "calendar",
      title: "Weekly demos, zero surprises",
      description:
        "You see working software every week and steer the direction live — no black boxes, no status-report guesswork.",
    },
    {
      icon: "clock",
      title: "Timelines we actually keep",
      description:
        "Fixed scope, fixed dates. If we commit to a launch date, we hit it — that's a promise, not a plan.",
    },
    {
      icon: "heart",
      title: "Ownership after launch",
      description:
        "We stay past go-live: monitoring, support and continuous improvement so your product grows, not just launches.",
    },
  ],

  manifesto: {
    body: "The best product is the one that actually launches. So we ship early, iterate fast, and treat your deadline like our own reputation. Craft without a deadline is art; craft with one is engineering — and we do engineering.",
    points: ["Ship early", "Iterate fast", "Keep every promise"],
  },

  processSteps: [
    {
      number: "01",
      title: "Discover",
      description:
        "We dig deep into your goals, users and constraints. Every great product starts with a clear understanding of the problem.",
    },
    {
      number: "02",
      title: "Design",
      description:
        "We turn ideas into wireframes and prototypes, iterating with you until the experience feels right before a single line of code.",
    },
    {
      number: "03",
      title: "Develop",
      description:
        "Agile sprints, clean code, regular demos. You see progress weekly and stay in control of the direction.",
    },
    {
      number: "04",
      title: "Deploy & Grow",
      description:
        "We ship to production, monitor performance, and keep improving with you long after launch.",
    },
  ],

  testimonials: [
    {
      projectId: "finloom",
      projectName: "FinLoom",
      quote:
        "Zensofto took our rough idea and turned it into a polished fintech product used by 40,000+ users. Their communication, security standards and attention to detail are unmatched.",
      name: "Rahul Sharma",
      role: "Founder & CEO, FinLoom",
    },
    {
      projectId: "shopgrid",
      projectName: "ShopGrid",
      quote:
        "Our store got a 45% conversion lift after the rebuild. Pages load instantly, the checkout is effortless, and the team delivered ahead of schedule.",
      name: "Priya Menon",
      role: "Head of Digital, ShopGrid",
    },
    {
      projectId: "meditrack",
      projectName: "MediTrack",
      quote:
        "Professional, transparent and technically excellent. All 12 of our clinics now run on MediTrack without a hiccup — and our patients love the app.",
      name: "Dr. Anil Kumar",
      role: "Director, MediTrack Clinics",
    },
    {
      projectId: "evently",
      projectName: "Evently",
      quote:
        "Evently scaled to 10k monthly users in months. Seamless ticketing, live analytics and a UI our organizers actually enjoy using every day.",
      name: "Kavya Reddy",
      role: "Founder, Evently",
    },
    {
      projectId: "cargoflow",
      projectName: "CargoFlow",
      quote:
        "Live GPS tracking across 200+ vehicles changed our operations completely — we cut fuel costs by 18% and finally know where every truck is.",
      name: "Manoj Verma",
      role: "Operations Head, CargoFlow",
    },
    {
      projectId: "brightlearn",
      projectName: "BrightLearn",
      quote:
        "The platform handles thousands of learners without a glitch. Enrollments, videos, certificates — everything just works, and our students love it.",
      name: "Sarah Thomas",
      role: "CEO, BrightLearn",
    },
  ],
};
