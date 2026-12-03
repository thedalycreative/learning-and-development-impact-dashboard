# Diploma of IT · Delivery & Outcomes Dashboard

An interactive trainer dashboard for the **ICT50220 Diploma of Information Technology**: how students move from enrolment, through each unit of competency, to graduation and employment.

**Live demo:** https://ld-impact-dashboard.vercel.app

Built by [Tim Daly · The Daly Creative](https://thedalycreative.com/) as a portfolio piece. Unit codes are real ICT50220 units; every number is fictional sample data.

## What it shows

- **Five headline KPIs** compared with 2025: active students, competent on first submission, resubmission rate, unit completion and learner satisfaction
- **Filters** by cohort (Full-time day, Part-time evening, Online blended) and term. The view is saved in the URL (`?cohort=ol&period=T2`) so any view can be shared or embedded
- **Assessment activity**: submissions each month with the first-submission competency rate
- **Results by unit**: competent first time, competent after resubmission, not yet competent and withdrawn, for every student enrolled
- **Skills uplift**: start-of-unit vs end-of-unit skills-check scores
- **Student journey**: enrolled → census → competent in all units → graduated → employed or in further study six months on
- **Auto-generated insights** in plain English from whatever is in view, including which unit needs a review
- **Sortable unit scorecard** with On track / Monitor / Review status and CSV export
- **Light and dark mode**, remembering your choice and following your system setting by default

Units cover the core plus a mix of specialisations: web, data, programming, cyber security, networking and cloud. Every unit code is paired with a short plain-English name (for example *ICTPRG549 · OO programming*) so the charts can be read at a glance.

## Branding

The logo, favicons and hero illustrations were generated with ChatGPT from a brief that used the dashboard's own colours. The hero swaps between a light and a dark version with the theme, using a CSS custom property (`--hero`), so no JavaScript is involved. Social links get a 1200×630 preview card (`img/og-image.jpg`).

## Accessibility

- Theme toggle is a real `role="switch"` with `aria-checked`
- Sortable table headers are buttons with `aria-sort`
- Skip link, visible focus styles and labelled charts
- Respects `prefers-reduced-motion`
- Status colours are always paired with text, never colour alone

## Tech

Plain HTML, CSS and JavaScript (ES modules) with [Chart.js](https://www.chartjs.org/) and [Lucide](https://lucide.dev/) icons (the same set React Icons ships as `Lu*`, loaded here without React). No build step.

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `styles.css` | Design tokens for both themes, layout, components |
| `data.js` | Units, cohorts and a seeded sample-data generator (same "random" data on every load) |
| `app.js` | Aggregation, charts, insights, table, filters and theme |
| `img/` | Logo, favicons, light/dark hero banners (WebP) and social card |

Every colour is a CSS custom property. Chart.js reads the same variables at render time, so switching theme re-skins the charts without a second palette in JavaScript.

## Run locally

```bash
npx serve .
```

Then open http://localhost:3000. (Opening `index.html` directly won't work because ES modules need a server.)

## Embed on another site

```html
<iframe src="https://ld-impact-dashboard.vercel.app" title="Diploma of IT delivery and outcomes dashboard"
        style="width:100%;height:1900px;border:0;border-radius:16px"></iframe>
```
