# Zensofto — Portfolio Website

Portfolio website for **Zensofto**, a software development agency. Built with **Node.js + Express + EJS**, featuring a dark, modern tech design.

## Pages

- **Home** — hero, stats, services, featured projects, tech stack, process, testimonials, CTA
- **Services** — detailed service offerings
- **Projects** — portfolio grid with individual case-study pages
- **About** — company story, process and stack
- **Contact** — enquiry form (saved server-side)

## How to run

1. Install Node.js (v18 or newer) from https://nodejs.org
2. Open a terminal in this folder and run:

```bash
npm install
npm start
```

3. Open **http://localhost:3000** in your browser

## Contact form

Submissions are saved to `data/enquiries.json` (created automatically). No database needed.
Edit the email/phone/location in `views/partials/footer.ejs` and `views/contact.ejs` to your real details.

## Customizing content

All site content lives in **`lib/site-data.js`** — services, projects, testimonials, stats, tech stack and process steps. Edit the file and the website updates automatically:

```js
{
  id: "finloom",
  category: "SaaS Platform",
  title: "FinLoom",
  subtitle: "AI-powered personal finance manager",
  description: "...",
  stack: ["Node.js", "React", "PostgreSQL", "Redis", "AWS"],
  image: "finloom",
  color: "#10b981",
  highlights: ["...", "..."],
}
```

## Styling

All styles live in `public/css/style.css` using CSS variables in `:root` (colors, fonts, radius). Adjust the `--primary` / `--primary-2` values to change the brand accent colors.

## Project structure

```
├── server.js          # Express app + page routes
├── lib/site-data.js   # All editable site content
├── routes/enquiry.js  # Contact form handling
├── views/             # EJS templates (pages + partials)
├── public/            # CSS + JS
└── data/enquiries.json# Contact form submissions (auto-created)
```
