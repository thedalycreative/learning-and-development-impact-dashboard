# L&D Impact & ROI Dashboard

An interactive dashboard that shows how learning programs turn into capability and business value: reach, completion, skill uplift, Kirkpatrick outcomes and program ROI.

**Live demo:** https://ld-impact-dashboard.vercel.app

Built by [Tim Daly · The Daly Creative](https://thedalycreative.com/) as a portfolio piece. All data is fictional.

## Features

- **Five headline KPIs** with year-on-year change: learners reached, completion rate, skill uplift, training ROI and cost per completion
- **Filters** by department and quarter. The view is saved in the URL (`?dept=Leadership&period=Q3`) so any view can be shared or embedded
- **Program ROI** using the Phillips method, colour-coded by return
- **Skill uplift**: pre vs post assessment scores per program
- **Kirkpatrick funnel** from completion (L0) through satisfaction, learning and application to business value (L4)
- **Auto-generated insights** written in plain English from whatever data is in view
- **Sortable scorecard** with CSV export
- **Light and dark mode**, remembering your choice and following your system setting by default

## Accessibility

- Theme toggle is a real `role="switch"` with `aria-checked`
- Sortable table headers are buttons with `aria-sort`
- Skip link, visible focus styles and labelled charts
- Respects `prefers-reduced-motion`
- Status colours are always paired with text or arrows, never colour alone

## Tech

Plain HTML, CSS and JavaScript (ES modules) with [Chart.js](https://www.chartjs.org/). No build step.

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `styles.css` | Design tokens for both themes, layout, components |
| `data.js` | Seeded sample-data generator (same "random" data on every load) |
| `app.js` | Aggregation, charts, insights, table, filters and theme |

Every colour is a CSS custom property. Chart.js reads the same variables at render time, so switching theme re-skins the charts without a second palette in JavaScript.

## Run locally

```bash
npx serve .
```

Then open http://localhost:3000. (Opening `index.html` directly won't work because ES modules need a server.)

## Embed on another site

```html
<iframe src="https://ld-impact-dashboard.vercel.app" title="L&D Impact & ROI dashboard"
        style="width:100%;height:1900px;border:0;border-radius:16px"></iframe>
```
