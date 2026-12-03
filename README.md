# Supratip Banerjee — Portfolio

A static, configuration-driven portfolio hosted free on **GitHub Pages** at <https://supratipb.github.io/>.

There is no backend, no build step and no framework. The pages are small HTML shells; **all content lives in JSON files in `config/`**, and a little vanilla JavaScript turns that JSON into the page. To update the site you normally edit one JSON file and publish.

---

## 1. Architecture

```
Browser ──► index.html (shell) ──► js/main.js
                                      │  fetch()
                                      ▼
                               config/*.json  ──► validate ──► render components ──► page
```

* **HTML shells** (`index.html`, `cert.html`, …) contain only the `<head>` metadata, an empty `<div id="app">`, and `<body data-page="…">`. You should never need to edit them for normal content changes.
* **`config/*.json`** hold the content (profile, experience, certifications …).
* **`js/`** loads, validates and renders the JSON using safe DOM calls (never `innerHTML`, so text in JSON can't inject markup; only `http`, `https`, `mailto`, `tel` links are allowed).
* **`css/site.css`** is the single shared stylesheet. No external fonts, icon libraries or third-party scripts are loaded.
* A **bad entry never breaks the site**: an entry with a missing required field is skipped and a message appears in the browser console (F12). A JSON syntax error shows a friendly error box on that page only.

## 2. Directory structure

```
index.html  cert.html  comm.html  publication.html  speaker.html  blog.html  projects.html   ← page shells (URLs unchanged)
404.html  robots.txt  sitemap.xml
config/                 ← ALL YOUR CONTENT (edit these)
  site-config.json        site name, URL, options, optional analytics
  profile.json            name, title, summary, photo, stats, education, accolades, interests, e-mail
  navigation.json         menu items
  social-links.json       LinkedIn / Medium / dev.to …
  experience.json         career timeline
  skills.json             skill groups
  projects.json           projects (empty until you add some)
  certifications.json     65 certifications
  publications.json       publishers and their articles
  speaking.json           talks & webinars
  community.json          community roles
  blog.json               blog platforms + individual posts
  pages.json              page headings + order of homepage sections
  examples/               sample entries (not loaded by the site)
js/                     ← site code (you don't need to edit)
  main.js  pages.js  layout.js
  core/        dom.js  config.js  validate.js  dates.js  icons.js
  components/  hero, profile, skills, experience, projects, ai, certifications,
               publications, speaking, community, blog, contact, common
css/site.css
assets/ files/                   ← images & documents
tools/check-config.py          ← optional pre-publish checker (needs Python on YOUR computer only)
```

## 3. JSON file reference

General rules: dates are `"YYYY-MM"` (e.g. `"2025-03"`; `"YYYY"` also works where noted). Keep the commas and quotes — the checker (section 6) tells you if you slip. Keys starting with `_` (like `_about`) are notes and are ignored.

| File | Purpose | Required fields per entry |
|---|---|---|
| `profile.json` | Identity shown in hero, header, footer, contact | `name`, `title` |
| `experience.json` → `items` | Timeline, newest first (sorted automatically) | `company`, `role`, `start` |
| `skills.json` → `groups` | Skill cards | `name`, `items` |
| `projects.json` → `items` | Project cards / Projects page | `title`, `summary` |
| `certifications.json` → `items` | Cards + filter on Certifications page | `name`, `issuer`, `group` |
| `publications.json` → `items` | Publishers, each with `articles` | `name`, `articles` |
| `speaking.json` → `items` | Talks, sorted newest first | `title`, `venue`, `date` |
| `community.json` → `items` | Community roles | `title`, `organization` |
| `blog.json` → `platforms`, `posts` | Where you write / individual articles | platform: `name`, `url`; post: `title`, `url` |
| `navigation.json` → `items` | Menu | `id`, `label`, `href` |
| `social-links.json` → `items` | Social links | `id`, `label`, `url` |
| `pages.json` | Page headings; homepage section order | — |
| `site-config.json` | Site-wide options | — |

### Add a certification — `config/certifications.json`
Add an object inside `items` (mind the comma after the previous one):

```json
{
  "name": "AWS Certified Machine Learning – Specialty",
  "issuer": "AWS",
  "group": "AWS",
  "issued": "2026-02",
  "expires": "2029-02",
  "image": "files/icons/aws-ml.png",
  "url": "https://www.credly.com/badges/your-badge-id/public_url",
  "tags": ["ai"],
  "featured": true
}
```
* `group` creates the section and the filter button (new group names appear automatically).
* `expires`: a date, `null` = "Does not expire", or leave it out to show nothing.
* `featured: true` puts it on the homepage (up to `homeFeaturedCertifications` in `site-config.json`).
* `tags: ["ai"]` also lists it in the homepage **AI & Generative AI** section.

### Add a project — `config/projects.json`
Projects is empty because the old site had no project descriptions and nothing was invented. The **Projects** menu item and homepage section appear automatically once there is one item.

```json
{
  "title": "Medical imaging platform modernisation",
  "summary": "Re-architected a legacy PACS integration layer into event-driven microservices on AWS.",
  "industry": "Healthcare",
  "role": "Principal Architect",
  "period": "2025",
  "technologies": ["FHIR", "DICOM", "Microservices", "AWS"],
  "image": "assets/images/projects/imaging.png",
  "imageAlt": "Architecture diagram of the imaging platform",
  "links": [{ "label": "Case study", "url": "https://example.com/case-study" }],
  "tags": ["ai"],
  "featured": true
}
```
Only `title` and `summary` are required. Only add confidential-safe, publicly shareable information — this repository is public.

### Update experience — `config/experience.json`
```json
{
  "company": "CitiusTech",
  "role": "Principal Architect",
  "domain": "Healthcare",
  "start": "2025-01",
  "end": null,
  "bullets": ["First achievement.", "Second achievement."]
}
```
`"end": null` = current role (shows a "Current" tag). Durations ("1 yr 11 mos") are calculated automatically, so they never go stale. The homepage shows the 4 most recent roles with a button for the rest.

### Add a publication — `config/publications.json`
Add an article to an existing publisher:
```json
{ "title": "How to Scale Observability", "url": "https://example.com/article", "date": "2026-03" }
```
…inside that publisher's `articles` list, or add a new publisher object: `{ "name": "…", "logo": "files/pub_icons/xyz.png", "description": "…", "articles": [ … ] }`.

### Add a talk — `config/speaking.json`
```json
{
  "title": "Platform Engineering for Healthcare",
  "venue": "Some Conference",
  "date": "2026-05",
  "type": "Webinar",
  "image": "files/speaker_icons/event.png",
  "description": "One or two sentences.",
  "url": "https://youtube.com/watch?v=…",
  "tags": []
}
```
Order in the file doesn't matter — the site sorts newest first.

### Add a blog post — `config/blog.json`
Put it in `posts` (newest first is automatic):
```json
{ "title": "Event-Driven Architecture in Practice", "date": "2026-04-10", "category": "Architecture",
  "summary": "A short teaser.", "url": "https://medium.com/@you/your-post", "tags": ["ai"] }
```
When `posts` has entries the homepage shows "Latest articles"; otherwise it shows your writing platforms.

### Update profile — `config/profile.json`
Edit `title`, `company`, `tagline`, `summary` (list of paragraphs), `focusAreas` (hero chips), `stats` (hero numbers), `education`, `accolades`, `interests`, `photo`. The header, hero, footer, contact block and search-engine data all read from here. The e-mail is stored as `emailUser` + `emailDomain` (assembled by JavaScript so it isn't a plain `mailto:` in the HTML).

### Update navigation — `config/navigation.json`
Reorder, rename or remove items. `"requires": "projects"` hides an item while there are no projects. If you add a **new page**, copy `projects.html`, change `data-page`, and register the page in `js/pages.js`.

### Homepage layout — `config/pages.json`
`home.sections` is the order of homepage sections. Delete a name to hide that section; available names: `profile, expertise, experience, projects, ai, certifications, publications, speaking, community, blog, accolades, contact`.

### Options — `config/site-config.json`
`showExpiredBadge` (`true` shows "Expired Jul 2024" instead of "Expires Jul 2024"), how many items the homepage previews, and optional Google Analytics 4 (`analytics.enabled` + `measurementId`; off by default).

## 4. Images and documents

* Put files under `assets/` or `files/` (e.g. `files/icons/my-badge.png`) and reference them with a path **relative to the site root, no leading slash**: `"image": "files/icons/my-badge.png"`.
* **File names are case-sensitive on GitHub Pages** (`Badge.PNG` ≠ `badge.png`) — copy the name exactly. The checker enforces this.
* Keep badge images small (≈ 128–256 px, under ~50 KB). Images are lazy-loaded.
* For a downloadable PDF, put it in `files/` and use the path as a link `url`, e.g. `"url": "files/my-paper.pdf"`.

## 5. Test locally

The site must be opened through a web server (browsers block JSON loading from `file://`). From the repo folder:

```powershell
python -m http.server 8000
```
Then open <http://localhost:8000/>. (Any static server works, e.g. VS Code “Live Server”.) Hard-refresh (Ctrl+F5) after changing JS/CSS.

Optional pre-publish check of all JSON, dates and image paths:
```powershell
python tools/check-config.py
```

## 6. Deploy to GitHub Pages

GitHub Pages serves the repository as-is — there is nothing to build.

```powershell
git add .
git commit -m "Update certifications"
git push origin master
```
Changes appear on <https://supratipb.github.io/> within a minute or two. The repository's Pages setting should be **Settings → Pages → Deploy from a branch → `master` / `(root)`** (please confirm it is set that way).

To publish this redesign, review the `modernize-portfolio` branch, then merge it into `master` (or open a pull request) and push. The previous site stays in `master`'s history for comparison/rollback.

## 7. SEO notes

* Each HTML shell has a static title, description, canonical URL and Open Graph/Twitter tags (these must be static because social-media crawlers don't run JavaScript). Edit them in the page's `<head>` if you want different wording.
* Person structured data (JSON-LD) is generated from `profile.json` and `social-links.json`.
* `sitemap.xml` and `robots.txt` are included. Add `projects.html` to `sitemap.xml` once it has content.

## 8. Troubleshooting

| Symptom | Cause |
|---|---|
| Page shows "This page could not be loaded" | JSON syntax error (missing comma/quote). Run `python tools/check-config.py` or read the console message. |
| One card is missing | A required field is missing — see console warning (F12). |
| Image missing | Path typo or wrong letter case. |
| Old content after publishing | Browser cache — hard refresh. |

## Image credits
The images in `assets/publications/stock-*.jpg` are free-to-use photos from [Unsplash](https://unsplash.com) (Unsplash License, attribution not required), used where an article has no picture of its own. The other images in `assets/publications/` come from the articles themselves.
