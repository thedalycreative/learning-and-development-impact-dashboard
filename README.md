<div align="center">

<img src="img/icon-192.png" width="88" alt="Delivery & Outcomes logo" />

# Delivery & Outcomes

**A trainer dashboard for the ICT50220 Diploma of Information Technology.**<br />
Follows students from enrolment, through every unit of competency, to graduation and work.

[![Live demo](https://img.shields.io/badge/live_demo-ld--impact--dashboard.vercel.app-2f5bea?style=for-the-badge&logo=vercel&logoColor=white)](https://ld-impact-dashboard.vercel.app)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4-FF6384?style=flat-square&logo=chartdotjs&logoColor=white)
![Lucide](https://img.shields.io/badge/icons-Lucide-F56565?style=flat-square&logo=lucide&logoColor=white)
![Vercel](https://img.shields.io/badge/deployed_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

![Build step](https://img.shields.io/badge/build_step-none-0ea5a4?style=flat-square)
![Frameworks harmed](https://img.shields.io/badge/frameworks_harmed-0-2dd4bf?style=flat-square)
![Accessibility](https://img.shields.io/badge/a11y-keyboard_%26_screen_reader_friendly-12925f?style=flat-square)
![Dark mode](https://img.shields.io/badge/dark_mode-yes,_obviously-6d8cff?style=flat-square)
![Data](https://img.shields.io/badge/data-100%25_fictional-c27803?style=flat-square)
![Fuel](https://img.shields.io/badge/fuelled_by-flat_whites-8B5E3C?style=flat-square)

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/hero-dark.webp" />
  <img src="img/hero-light.webp" alt="Illustration of charts, a learning funnel ending in a graduation cap, and icons for code, cyber security, cloud and databases" width="100%" />
</picture>

[**Open the live dashboard →**](https://ld-impact-dashboard.vercel.app)

</div>

---

## TL;DR

Most training reports stop at *"94% completed the course"*. Lovely. But did they get it right the first time? Which unit had half the class resubmitting? Did anyone get a job?

This dashboard answers those questions for a cohort of **340 Diploma of IT students** across **11 units of competency**. It flags the unit that needs attention and writes the insight in plain English, so you don't have to squint at a chart at 4:55 pm on a Friday.

<div align="center">
  <img src="docs/demo.gif" alt="Animated demo: switching to dark mode, filtering to the Online cohort and Term 2, scrolling through the charts and sorting the unit scorecard" width="100%" />
  <sub>Dark mode, cohort and term filters, charts updating, and a sortable scorecard. No page reloads, no spinners.</sub>
</div>

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [How the numbers work](#how-the-numbers-work)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Embed it](#embed-it)
- [Accessibility](#accessibility)
- [Design notes](#design-notes)
- [FAQ](#faq)
- [Credits](#credits)

---

## Features

| | Feature | What it does |
|---|---|---|
| 📊 | **Headline KPIs** | Active students, competent on first submission, resubmission rate, unit completion and learner satisfaction, each compared with 2025 |
| 🎛️ | **Cohort & term filters** | Full-time Day, Part-time Evening, Online Blended × Terms 1–4. The view is saved in the URL (`?cohort=ol&period=T2`), so any view can be shared |
| 🧱 | **Results by unit** | Every enrolled student counted: competent first time, competent after resubmission, not yet competent, or withdrawn |
| 📈 | **Skills uplift** | Start-of-unit vs end-of-unit skills-check scores |
| 🎓 | **Student journey** | Enrolled → census → competent in all units → graduated → employed or studying 6 months on |
| 💡 | **Auto insights** | Plain-English notes written from whatever is in view, including which unit needs a review and a suggested fix |
| 🗂️ | **Unit scorecard** | Sortable, with *On track / Monitor / Review* status and CSV export |
| 🏷️ | **Readable unit names** | Every code has a plain name beside it (*ICTPRG549 · OO programming*), because nobody memorises unit codes for fun |
| 🌗 | **Light & dark mode** | Follows your system setting, remembers your choice, and swaps the hero art to match |
| 📱 | **Responsive** | Works on a phone. Charts drop the codes on small screens so the names fit |

---

## Screenshots

<div align="center">
  <img src="docs/split-light-dark.webp" alt="Dashboard split diagonally: light mode on the left, dark mode on the right" width="100%" />
  <sub>Light mode or dark mode? Yes.</sub>
</div>

<br />

<table>
  <tr>
    <td width="72%"><img src="docs/desktop-light.webp" alt="Desktop, light mode" /></td>
    <td><img src="docs/mobile-light.webp" alt="Mobile, light mode" /></td>
  </tr>
  <tr>
    <td><img src="docs/desktop-dark.webp" alt="Desktop, dark mode" /></td>
    <td><img src="docs/mobile-dark.webp" alt="Mobile, dark mode" /></td>
  </tr>
</table>

### Close-ups

<table>
  <tr>
    <td width="50%"><img src="docs/card-insights.webp" alt="Insights card with four plain-English findings" /><br /><sub><b>Insights:</b> the dashboard reads its own charts so you don't have to.</sub></td>
    <td width="50%"><img src="docs/card-journey.webp" alt="Student journey funnel from enrolment to employment" /><br /><sub><b>Student journey:</b> from "enrolled" to "employed", with the drop-offs in between.</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/card-results.webp" alt="Stacked bar chart of competency results for each unit" /><br /><sub><b>Results by unit:</b> OO programming is down the bottom. It knows what it did.</sub></td>
  </tr>
</table>

<details>
<summary><b>Full-page screenshots</b> (long scroll ahead)</summary>
<br />

| Light | Dark |
|---|---|
| <img src="docs/full-light.webp" alt="Full page, light mode" /> | <img src="docs/full-dark.webp" alt="Full page, dark mode" /> |

</details>

---

## How the numbers work

| Measure | Meaning |
|---|---|
| **Competent on first submission** | Share of assessed students judged competent without resubmitting |
| **Resubmission rate** | Share who needed a second attempt after feedback |
| **Unit completion** | Competent ÷ enrolled, so withdrawals count against the unit, not quietly vanish |
| **Skills uplift** | The same short practical skills check in week one and at the end of the unit |
| **Graduate outcomes** | Employed or in further study about six months after finishing, in the style of the NCVER Student Outcomes Survey |
| **Status** | ≥ 80% first-time competent = *On track*, ≥ 68% = *Monitor*, below that = *Review* |

> [!NOTE]
> Unit codes and titles are real ICT50220 units. **Every number is fictional**, made by a seeded random generator so the data is identical on every load. No students were harmed, surveyed or resubmitted in the making of this dashboard.

---

## Tech stack

| | Tool | Why |
|---|---|---|
| 🧩 | **HTML, CSS, JavaScript (ES modules)** | No build step, no `node_modules` black hole, and anyone can read it |
| 📊 | **[Chart.js 4.4](https://www.chartjs.org/)** | Accessible canvas charts with good tooltips and a small footprint |
| ✨ | **[Lucide](https://lucide.dev/)** | The same icon set React Icons ships as `Lu*`, loaded here without React |
| 🔤 | **[Inter](https://rsms.me/inter/)** | Tabular figures, so numbers line up in columns |
| ▲ | **[Vercel](https://vercel.com/)** | Every push to `main` deploys itself |

---

## Project structure

```text
.
├── index.html      # Page structure, meta tags and social card
├── styles.css      # Design tokens for both themes, layout, components
├── data.js         # Units, cohorts and the seeded sample-data generator
├── app.js          # Aggregation, charts, insights, table, filters, theme
├── img/            # Logo, favicons, light/dark hero art, social card
└── docs/           # README screenshots and demo GIF
```

---

## Run it locally

```bash
git clone https://github.com/thedalycreative/learning-and-development-impact-dashboard.git
cd learning-and-development-impact-dashboard
npx serve .
```

Then open <http://localhost:3000>.

> [!TIP]
> Double-clicking `index.html` won't work: browsers block ES modules on `file://`. A local server fixes it, and `npx serve .` is the quickest one.

---

## Embed it

```html
<iframe
  src="https://ld-impact-dashboard.vercel.app"
  title="Diploma of IT delivery and outcomes dashboard"
  style="width:100%;height:2000px;border:0;border-radius:16px"
  loading="lazy"></iframe>
```

To open a specific view, add the filters to the URL: `?cohort=pt&period=T3`.

---

## Accessibility

- ⌨️ Skip link, visible focus rings, and everything works from the keyboard
- 🔀 Theme toggle is a real `role="switch"` with `aria-checked`
- ↕️ Sortable headers are buttons with `aria-sort`, not clickable `<div>`s
- 🎨 Status is always shown as text (*On track*, *Review*), never by colour alone
- 🐢 Respects `prefers-reduced-motion`: no animations if you've asked for none
- 🏷️ Every chart has an `aria-label`, and the insights panel repeats the key findings as text

---

## Design notes

<details>
<summary><b>One palette, two themes</b></summary>
<br />
Every colour is a CSS custom property set per theme. Chart.js reads the same variables when it draws, so switching theme re-skins the charts without a second palette in JavaScript. The hero art swaps the same way: <code>--hero</code> points at a different image in each theme, with no JavaScript involved.
</details>

<details>
<summary><b>Students ≠ unit enrolments</b></summary>
<br />
One student takes many units, so adding up unit enrolments would count each student several times. <i>Active students</i> comes from cohort size and how many students are still enrolled each term. The competency rates come from the unit results.
</details>

<details>
<summary><b>Withdrawals count</b></summary>
<br />
The Results chart shows all four outcomes for every enrolled student. Leaving withdrawals out would make a struggling unit look better than it is, which is great for morale and terrible for decisions.
</details>

<details>
<summary><b>Seeded "random" data</b></summary>
<br />
<code>data.js</code> uses a tiny seeded generator (mulberry32), so the "random" sample data is identical on every load. Screenshots always match the live site, and the insights never contradict the demo GIF.
</details>

---

## FAQ

**Are these real students?**<br />
No. They're 340 imaginary people who are nonetheless doing better than last year. Good for them.

**Why is OO programming flagged?**<br />
In the sample data, 42% of students resubmit it. Anyone who has taught inheritance and polymorphism the week before the mid-semester break will understand.

**Why no React?**<br />
It didn't need it. The whole thing is four files, loads instantly, and has no build step to break at 2 am.

**Can I use this for my own course?**<br />
Swap the units and cohorts in `data.js` for your own and the rest follows. The same layout works for corporate learning too: change units to apps or programs and cohorts to teams.

---

## Credits

- **Design, code and questionable jokes:** [Tim Daly · The Daly Creative](https://thedalycreative.com/)
- **Logo and hero illustrations:** generated with ChatGPT from a brief built on the dashboard's palette
- **Charts:** [Chart.js](https://www.chartjs.org/) · **Icons:** [Lucide](https://lucide.dev/) · **Type:** [Inter](https://rsms.me/inter/)

<div align="center">
<br />

<img src="img/favicon-32.png" width="20" alt="" />

<sub>Built in Western Australia. If this dashboard made you think "huh, that's useful", it's done its job.</sub>

</div>
