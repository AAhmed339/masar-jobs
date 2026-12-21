<div align="center">

# Masar · مسار

**A bilingual job opportunity tracker for data analytics, business intelligence and AI roles in Saudi Arabia.**

[**Live demo**](https://aahmed339.github.io/masar-jobs/) · [العربية](README.ar.md) · [Report an issue](https://github.com/AAhmed339/masar-jobs/issues)

![CI](https://github.com/AAhmed339/masar-jobs/actions/workflows/ci.yml/badge.svg)
![No build step](https://img.shields.io/badge/build-none-0b1426)
![Arabic RTL + English LTR](https://img.shields.io/badge/UI-Arabic%20RTL%20%2B%20English%20LTR-e9be6a)

![Masar dashboard (English)](docs/screenshots/dashboard-en.png)

</div>

## Overview

Masar turns a scattered job search into a ranked, trackable pipeline. Each opportunity is scored against the candidate's qualifications, weighted by preferred city and deadline, and followed through every stage from "interested" to "offer". Roles that are not clearly related to data, BI or AI are moved to a separate excluded list with a reason, so the indicators only reflect relevant work.

It is a static web app: no account, no server and no tracking. Records stay in the browser (`localStorage`) and can be exported at any time.

## Business problem

Job seekers in data and AI fields track postings from Jadarat, LinkedIn, employer sites and other platforms in notes or spreadsheets. Deadlines are missed, unrelated titles inflate the list, and there is no consistent way to decide which application deserves attention first.

## Objectives

- Keep every opportunity, its source link and its status in one place.
- Rank opportunities with a transparent formula instead of gut feeling.
- Surface deadlines before they pass.
- Separate relevant roles from unrelated ones without deleting anything.
- Work in Arabic and English, on desktop and mobile, without sign-in.

## Screenshots

| Dashboard (Arabic, RTL) | Opportunity register (English, LTR) |
| --- | --- |
| ![Dashboard in Arabic](docs/screenshots/dashboard-ar.png) | ![Opportunities in English](docs/screenshots/opportunities-en.png) |
| **Side-by-side comparison** | **Add / edit form with live score preview** |
| ![Comparison](docs/screenshots/compare-en.png) | ![Form](docs/screenshots/form-ar.png) |

<p align="center">
  <img src="docs/screenshots/mobile-ar.png" alt="Mobile dashboard" width="260" />
  <img src="docs/screenshots/mobile-opportunities-ar.png" alt="Mobile opportunity cards" width="260" />
</p>

Screenshots are captured from the running app with its built-in sample data (`npm run screenshots`). The sample employers are fictional and labelled "(sample)".

## Main features

- **Indicator dashboard:** relevant opportunities, applications sent, deadlines within 7 days and average match.
- **City distribution and application stages** for relevant roles.
- **Upcoming deadlines timeline** colour-coded by urgency (≤2 days, ≤7 days, later).
- **Opportunity register** with search across employer, title, requirements, notes and evidence, plus filters for title, sector, source, status, city and deadline window (open, due in 7 days, expired, no deadline), and five sort orders.
- **Comparison** of two or three opportunities side by side.
- **Relevance rules:** unrelated titles move to the excluded list unless the posting shows clear evidence of data, BI or AI work.
- **Backup and portability:** JSON backup and import with duplicate protection, Excel-friendly CSV export with formula-injection protection.
- **Arabic and English interface:** one click switches language and direction; the choice is remembered. Search finds records in both languages (for example "Riyadh" or "الرياض").
- **Navigation:** views are linkable (`#dashboard`, `#jobs`, `#excluded`), the back button works, and `/` jumps to search.
- **Sample data** for first-time visitors, removable in one click without touching real records.
- **Accessibility:** keyboard focus returns after dialogs close, `Esc` closes dialogs, reduced-motion preference respected, mobile card layout below 620 px.

## How priority is calculated

```
priority = 0.56 × match + 0.30 × city preference + 0.14 × deadline urgency
match    = Σ (rating / 5) × weight     ratings 0–5, weights below
```

| Qualification | Weight | | City | Rank |
| --- | --- | --- | --- | --- |
| MSc in AI | 25% | | Madinah | 100 |
| Power BI | 20% | | Yanbu | 90 |
| SQL | 15% | | Riyadh | 80 |
| Python | 15% | | Jeddah | 70 |
| Excel | 15% | | Eastern Province | 60 |
| PMP | 10% | | Other cities / remote | 40 / 30 |

Deadline urgency: 100 within 2 days, 88 within 7, 65 within 14, 45 within 30, 25 later, 20 when no deadline is set and 0 once expired. Scores are planning estimates, not a prediction of acceptance.

## Technologies

- HTML, CSS and vanilla JavaScript, no framework and no build step
- `Intl` APIs for Arabic and English number and date formatting
- Node.js built-in test runner for unit tests
- Playwright for browser tests and screenshots
- GitHub Actions for CI, GitHub Pages for hosting

## Project structure

```
index.html            App shell and markup
css/masar.css         Styles, including LTR overrides and mobile layout
js/core.js            Pure logic: scoring, validation, CSV, import merge (browser + Node)
js/i18n.js            Arabic → English interface translation and direction switch
js/app.js             Rendering, forms, storage, filters and navigation
assets/favicon.svg    App icon
tests/core.test.js    Unit tests for the scoring and data rules
tests/e2e.test.js     Browser tests for the main user flows
tests/server.js       Small static server for local preview and tests
scripts/screenshots.js  Regenerates docs/screenshots
```

## Data

Masar ships with no dataset. Every record is entered by the user or imported from a Masar JSON backup, and is stored only in the browser on that device. The optional sample data is fictional and generated in the browser relative to today's date.

## Testing

```bash
npm ci
npm test                 # 14 unit tests
npx playwright install chromium
npm run test:e2e         # 7 browser tests: add, exclude, filters, compare, language, export/import, mobile
```

The same tests run on every push and pull request in GitHub Actions.

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
npm start                # http://localhost:8080
```

## Live demo

https://aahmed339.github.io/masar-jobs/ — add `?lang=en` to open in English.

## Author

**Ahmed Aljabri**
Data Analytics | Business Intelligence | Artificial Intelligence

- GitHub: [AAhmed339](https://github.com/AAhmed339)
- Portfolio: [aahmed339.github.io](https://aahmed339.github.io)
- LinkedIn: [ahmed-aljabri-ai](https://linkedin.com/in/ahmed-aljabri-ai/)
