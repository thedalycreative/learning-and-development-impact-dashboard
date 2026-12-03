import { RECORDS, UNITS, COHORTS, MONTHS, PERIODS, JOURNEY, RETENTION_BY_TERM, YEAR, PREV_YEAR } from './data.js';

/* ==========================================================================
   State & helpers
   ========================================================================== */
const state = { cohort: 'All', period: 'FY', sort: { key: 'c1', dir: 'descending' } };
const charts = {};
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (sel) => document.querySelector(sel);
const fmtInt = new Intl.NumberFormat('en-AU');
const pct = (v, d = 0) => `${(v * 100).toFixed(d)}%`;
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name, cls = '') => `<i data-lucide="${name}" class="icon ${cls}" aria-hidden="true"></i>`;
const unitLabel = (u) => `${u.short} · ${u.code}`;
// Chart axes: name + code on wide screens, name only on phones (code stays in tooltips)
const axisLabel = (u) => (window.innerWidth < 640 ? u.short : unitLabel(u));
// Swap every <i data-lucide> placeholder for its inline SVG (Lucide UMD build)
const paintIcons = () => window.lucide && window.lucide.createIcons();
const cohortIds = () => (state.cohort === 'All' ? COHORTS.map((c) => c.id) : [state.cohort]);
const cohortLabel = () => (state.cohort === 'All' ? 'all cohorts' : COHORTS.find((c) => c.id === state.cohort).name);

const SUM_KEYS = ['enrolled', 'withdrawn', 'assessed', 'firstPass', 'resubmitted', 'competent', 'nyc', 'satisfied', 'preSum', 'postSum'];

function sum(records) {
  const t = Object.fromEntries(SUM_KEYS.map((k) => [k, 0]));
  for (const r of records) for (const k of SUM_KEYS) t[k] += r[k];
  t.c1 = t.assessed ? t.firstPass / t.assessed : 0;
  t.resubRate = t.assessed ? t.resubmitted / t.assessed : 0;
  t.completion = t.enrolled ? t.competent / t.enrolled : 0;
  t.satisfaction = t.assessed ? t.satisfied / t.assessed : 0;
  t.pre = t.assessed ? t.preSum / t.assessed : 0;
  t.post = t.assessed ? t.postSum / t.assessed : 0;
  t.uplift = t.post - t.pre;
  return t;
}

function filtered(year) {
  const months = PERIODS[state.period].months;
  const ids = cohortIds();
  return RECORDS.filter((r) => r.year === year && months.includes(r.month) && ids.includes(r.cohort));
}

// Students active in the period: starting cohort size, reduced by retention
// at the first term in view.
function activeStudents(year) {
  const firstTerm = PERIODS[state.period].terms[0];
  return cohortIds().reduce((n, id) => n + Math.round(JOURNEY[year][id].enrolled * RETENTION_BY_TERM[firstTerm]), 0);
}

function journey(year) {
  const t = { enrolled: 0, census: 0, completed: 0, graduated: 0, employed: 0 };
  for (const id of cohortIds()) for (const k in t) t[k] += JOURNEY[year][id][k];
  return t;
}

function visibleUnits() {
  const terms = PERIODS[state.period].terms;
  return UNITS.filter((u) => terms.includes(u.term));
}

/* ==========================================================================
   KPI tiles
   ========================================================================== */
function renderKpis(cur, prev, students, prevStudents) {
  const tiles = [
    { label: 'Active students', icon: 'users', value: fmtInt.format(students), delta: students / prevStudents - 1, mode: 'rel' },
    { label: 'Competent first submission', icon: 'circle-check', value: pct(cur.c1), delta: cur.c1 - prev.c1, mode: 'pts' },
    { label: 'Resubmission rate', icon: 'rotate-ccw', value: pct(cur.resubRate), delta: cur.resubRate - prev.resubRate, mode: 'pts', lowerIsBetter: true },
    { label: 'Unit completion', icon: 'list-checks', value: pct(cur.completion), delta: cur.completion - prev.completion, mode: 'pts' },
    { label: 'Learner satisfaction', icon: 'smile', value: pct(cur.satisfaction), delta: cur.satisfaction - prev.satisfaction, mode: 'pts' },
  ];

  $('#kpis').innerHTML = tiles
    .map((t) => {
      const good = t.lowerIsBetter ? t.delta <= 0 : t.delta >= 0;
      const arrow = icon(t.delta >= 0 ? 'arrow-up' : 'arrow-down');
      const amount = t.mode === 'pts' ? `${Math.abs(t.delta * 100).toFixed(1)} pts` : pct(Math.abs(t.delta), 1);
      return `
        <article class="card kpi">
          <div class="kpi-head"><p class="kpi-label">${t.label}</p>${icon(t.icon, 'kpi-icon')}</div>
          <p class="kpi-value">${t.value}</p>
          <span class="delta ${good ? 'up' : 'down'}">${arrow}
            <span class="sr-only">${t.delta >= 0 ? 'up' : 'down'}</span>${amount}</span>
          <span class="delta-note">vs ${PREV_YEAR}</span>
        </article>`;
    })
    .join('');
}

/* ==========================================================================
   Charts (Chart.js). Colours come from CSS variables so theme switches
   re-skin every chart without duplicating palettes in JS.
   ========================================================================== */
function baseOptions() {
  const text = cssVar('--text-muted');
  const grid = cssVar('--grid');
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: reduceMotion ? false : { duration: 600, easing: 'easeOutQuart' },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { color: text, usePointStyle: true, pointStyle: 'rectRounded', boxWidth: 10, font: { family: 'Inter', size: 12, weight: 500 } } },
      tooltip: {
        backgroundColor: cssVar('--surface'), titleColor: cssVar('--text'), bodyColor: cssVar('--text'),
        borderColor: cssVar('--border'), borderWidth: 1, padding: 10, cornerRadius: 10,
        titleFont: { family: 'Inter', weight: 700 }, bodyFont: { family: 'Inter' }, boxPadding: 4,
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: text, font: { family: 'Inter', size: 11 } } },
      y: { grid: { color: grid }, border: { display: false }, ticks: { color: text, font: { family: 'Inter', size: 11 } } },
    },
  };
}

function withAlpha(hex, alpha) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function upsertChart(id, config) {
  if (charts[id]) {
    charts[id].data = config.data;
    charts[id].options = config.options;
    charts[id].update();
  } else {
    charts[id] = new Chart(document.getElementById(id), config);
  }
}

function renderTrend() {
  const months = PERIODS[state.period].months;
  const rows = filtered(YEAR);
  const byMonth = months.map((m) => sum(rows.filter((r) => r.month === m)));
  const opts = baseOptions();

  opts.scales.y.title = { display: true, text: 'Submissions', color: cssVar('--text-muted'), font: { family: 'Inter', size: 11 } };
  opts.scales.y1 = {
    position: 'right', min: 0.4, max: 1, grid: { display: false }, border: { display: false },
    ticks: { color: cssVar('--text-muted'), callback: (v) => pct(v), font: { family: 'Inter', size: 11 } },
  };
  opts.plugins.tooltip.callbacks = {
    label: (ctx) => (ctx.dataset.yAxisID === 'y1' ? ` Competent first time: ${pct(ctx.parsed.y, 1)}` : ` Submissions: ${fmtInt.format(ctx.parsed.y)}`),
  };

  upsertChart('trendChart', {
    type: 'bar',
    data: {
      labels: months.map((m) => MONTHS[m]),
      datasets: [
        { type: 'bar', label: 'Submissions', data: byMonth.map((t) => t.assessed), backgroundColor: withAlpha(cssVar('--accent'), 0.85), hoverBackgroundColor: cssVar('--accent'), borderRadius: 6, maxBarThickness: 38, yAxisID: 'y', order: 2 },
        { type: 'line', label: 'Competent first submission', data: byMonth.map((t) => t.c1), borderColor: cssVar('--accent-2'), backgroundColor: cssVar('--accent-2'), borderWidth: 2.5, tension: 0.35, pointRadius: 3, pointHoverRadius: 6, yAxisID: 'y1', order: 1 },
      ],
    },
    options: opts,
  });
}

function unitStats() {
  const cur = filtered(YEAR);
  const prev = filtered(PREV_YEAR);
  return visibleUnits().map((u) => {
    const t = sum(cur.filter((r) => r.unit === u.code));
    const last = sum(prev.filter((r) => r.unit === u.code));
    return { ...u, ...t, c1Change: t.c1 - last.c1 };
  });
}

const statusOf = (s) => (s.c1 >= 0.8 ? { tone: 'good', label: 'On track' } : s.c1 >= 0.68 ? { tone: 'warn', label: 'Monitor' } : { tone: 'bad', label: 'Review' });

// 100% stacked bar: what happened to every student enrolled in each unit
function renderResults(stats) {
  const sorted = [...stats].sort((a, b) => b.firstPass / b.enrolled - a.firstPass / a.enrolled);
  const share = (s, k) => (s.enrolled ? s[k] / s.enrolled : 0);
  const segments = [
    { key: 'firstPass', label: 'Competent first time', colour: cssVar('--good') },
    { key: 'resubPassed', label: 'Competent after resubmission', colour: cssVar('--accent') },
    { key: 'nyc', label: 'Not yet competent', colour: cssVar('--warn') },
    { key: 'withdrawn', label: 'Withdrawn', colour: cssVar('--bad') },
  ];
  sorted.forEach((s) => (s.resubPassed = s.competent - s.firstPass));

  const opts = baseOptions();
  opts.indexAxis = 'y';
  opts.scales.x.stacked = true;
  opts.scales.y.stacked = true;
  opts.scales.x.max = 1;
  opts.scales.x.grid = { color: cssVar('--grid') };
  opts.scales.x.ticks.callback = (v) => pct(v);
  opts.scales.y.grid = { display: false };
  opts.plugins.legend.position = 'bottom';
  opts.interaction = { mode: 'nearest', axis: 'y', intersect: false };
  opts.plugins.tooltip.callbacks = {
    title: (items) => {
      const s = sorted[items[0].dataIndex];
      return [`${s.code} ${s.name}`];
    },
    label: (ctx) => {
      const s = sorted[ctx.dataIndex];
      const k = segments[ctx.datasetIndex].key;
      return ` ${ctx.dataset.label}: ${pct(ctx.parsed.x)} (${fmtInt.format(s[k])})`;
    },
  };

  upsertChart('roiChart', {
    type: 'bar',
    data: {
      labels: sorted.map(axisLabel),
      datasets: segments.map((seg) => ({
        label: seg.label, data: sorted.map((s) => share(s, seg.key)),
        backgroundColor: withAlpha(seg.colour, 0.85), borderWidth: 0, maxBarThickness: 20,
      })),
    },
    options: opts,
  });
}

function renderUplift(stats) {
  const sorted = [...stats].sort((a, b) => b.uplift - a.uplift);
  const opts = baseOptions();
  opts.indexAxis = 'y';
  opts.interaction = { mode: 'nearest', axis: 'y', intersect: false };
  opts.scales.x.min = 0;
  opts.scales.x.max = 100;
  opts.scales.x.grid = { color: cssVar('--grid') };
  opts.scales.y.grid = { display: false };
  opts.plugins.legend.position = 'bottom';
  opts.plugins.tooltip.callbacks = {
    title: (items) => `${sorted[items[0].dataIndex].code} ${sorted[items[0].dataIndex].name}`,
    afterBody: (items) => `Uplift: +${sorted[items[0].dataIndex].uplift.toFixed(1)} points`,
    label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.x.toFixed(1)}`,
  };

  upsertChart('upliftChart', {
    type: 'bar',
    data: {
      labels: sorted.map(axisLabel),
      datasets: [
        { label: 'Start of unit', data: sorted.map((s) => s.pre), backgroundColor: withAlpha(cssVar('--text-muted'), 0.35), borderRadius: 4, barPercentage: 0.9, categoryPercentage: 0.75 },
        { label: 'End of unit', data: sorted.map((s) => s.post), backgroundColor: withAlpha(cssVar('--accent-2'), 0.9), borderRadius: 4, barPercentage: 0.9, categoryPercentage: 0.75 },
      ],
    },
    options: opts,
  });
}

/* ==========================================================================
   Student journey funnel (always full year, cohort filter applies)
   ========================================================================== */
function renderJourney() {
  const j = journey(YEAR);
  const prev = journey(PREV_YEAR);
  const steps = [
    { label: 'Enrolled', icon: 'user-plus', value: j.enrolled },
    { label: 'Still enrolled at census', icon: 'clipboard-check', value: j.census },
    { label: 'Competent in all units', icon: 'badge-check', value: j.completed },
    { label: 'Graduated', icon: 'graduation-cap', value: j.graduated },
  ];
  const max = steps[0].value || 1;
  const outcome = j.employed / j.graduated;
  const prevOutcome = prev.employed / prev.graduated;
  const change = outcome - prevOutcome;

  $('#funnel').innerHTML =
    steps
      .map(
        (s) => `
      <li>
        <div class="funnel-top">
          <span><span class="funnel-level">${icon(s.icon)}</span>${s.label}</span>
          <span>${fmtInt.format(s.value)} · ${pct(s.value / max)}</span>
        </div>
        <div class="funnel-bar" role="presentation"><div class="funnel-fill" style="width:${(s.value / max) * 100}%"></div></div>
      </li>`
      )
      .join('') +
    `<li class="funnel-value">
       <span><span class="funnel-level">${icon('briefcase')}</span>Employed or in further study<br>
         <small class="funnel-note">${fmtInt.format(j.employed)} of ${fmtInt.format(j.graduated)} graduates, 6 months on · ${icon(change >= 0 ? 'arrow-up' : 'arrow-down')} ${Math.abs(change * 100).toFixed(1)} pts vs ${PREV_YEAR}</small></span>
       <strong>${pct(outcome)}</strong>
     </li>`;
}

/* ==========================================================================
   Unit scorecard (sortable, exportable)
   ========================================================================== */
const COLUMNS = [
  { key: 'code', label: 'Unit', type: 'text' },
  { key: 'enrolled', label: 'Students', render: (s) => fmtInt.format(s.enrolled) },
  { key: 'c1', label: '1st time', render: (s) => pct(s.c1) },
  { key: 'resubRate', label: 'Resubmit', render: (s) => pct(s.resubRate) },
  { key: 'satisfaction', label: 'Satisfied', render: (s) => pct(s.satisfaction) },
  { key: 'status', label: 'Status', type: 'status', render: (s) => { const st = statusOf(s); return `<span class="pill ${st.tone}">${st.label}</span>`; } },
];

function renderTable(stats) {
  const { key, dir } = state.sort;
  const col = COLUMNS.find((c) => c.key === key);
  const value = (s) => (col.type === 'status' ? s.c1 : s[key]);
  const sorted = [...stats].sort((a, b) => {
    const cmp = col.type === 'text' ? a[key].localeCompare(b[key]) : value(a) - value(b);
    return dir === 'ascending' ? cmp : -cmp;
  });

  $('#scorecard thead tr').innerHTML = COLUMNS.map(
    (c) => `<th scope="col" ${c.key === key ? `aria-sort="${dir}"` : ''}><button type="button" data-key="${c.key}">${c.label}</button></th>`
  ).join('');

  $('#scorecard tbody').innerHTML = sorted
    .map(
      (s) => `<tr>
        <th scope="row"><span class="prog-name">${escapeHtml(s.code)} · ${escapeHtml(s.short)} <span class="stream">${escapeHtml(s.stream)}</span></span><span class="prog-dept" title="${escapeHtml(s.name)}">${escapeHtml(s.name)}</span></th>
        ${COLUMNS.slice(1).map((c) => `<td>${c.render(s)}</td>`).join('')}
      </tr>`
    )
    .join('');

  state.lastStats = sorted;
  paintIcons();
}

function exportCsv() {
  const rows = state.lastStats || [];
  const header = ['Unit code', 'Short name', 'Unit title', 'Stream', 'Students', 'Withdrawn', 'Assessed', 'Competent first submission', 'Resubmitted', 'Competent', 'Not yet competent', 'First-time rate', 'Satisfaction', 'Start score', 'End score'];
  const lines = rows.map((s) =>
    [s.code, s.short, s.name, s.stream, s.enrolled, s.withdrawn, s.assessed, s.firstPass, s.resubmitted, s.competent, s.nyc, s.c1.toFixed(3), s.satisfaction.toFixed(3), s.pre.toFixed(1), s.post.toFixed(1)]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  );
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' });
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(blob),
    download: `ict50220-units-${state.cohort.toLowerCase()}-${state.period.toLowerCase()}-${YEAR}.csv`,
  });
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ==========================================================================
   Insights: plain-English notes generated from the filtered data
   ========================================================================== */
function renderInsights(cur, prev, stats) {
  const items = [];
  const best = [...stats].sort((a, b) => b.c1 - a.c1)[0];
  items.push({ tone: 'good', icon: 'award', html: `<strong>${escapeHtml(unitLabel(best))}</strong> has the best first-time result: <strong>${pct(best.c1)}</strong> competent on first submission.` });

  const uplift = [...stats].sort((a, b) => b.uplift - a.uplift)[0];
  items.push({ tone: 'info', icon: 'sparkles', html: `<strong>${escapeHtml(unitLabel(uplift))}</strong> builds the most skill: students gain <strong>+${uplift.uplift.toFixed(0)} points</strong> from the start to the end of the unit.` });

  const weakest = [...stats].sort((a, b) => a.c1 - b.c1)[0];
  if (weakest.c1 < 0.75) {
    items.push({ tone: 'warn', icon: 'triangle-alert', html: `<strong>${escapeHtml(unitLabel(weakest))}</strong> needs a review: <strong>${pct(weakest.resubRate)}</strong> of students resubmit. Worked examples and a mid-unit practice task could lift first-time results.` });
  }

  const change = cur.c1 - prev.c1;
  items.push({
    tone: change >= 0 ? 'good' : 'warn',
    icon: change >= 0 ? 'trending-up' : 'trending-down',
    html: `First-time competency across ${escapeHtml(cohortLabel())} is <strong>${pct(cur.c1)}</strong>, ${change >= 0 ? 'up' : 'down'} <strong>${Math.abs(change * 100).toFixed(1)} pts</strong> on ${PREV_YEAR}.`,
  });

  $('#insights').innerHTML = items
    .map((i) => `<li><span class="insight-icon ${i.tone}" aria-hidden="true">${icon(i.icon)}</span><p>${i.html}</p></li>`)
    .join('');
}

/* ==========================================================================
   Render pipeline
   ========================================================================== */
function render() {
  const cur = sum(filtered(YEAR));
  const prev = sum(filtered(PREV_YEAR));
  const stats = unitStats();

  $('#contextLine').textContent = `${state.cohort === 'All' ? 'All cohorts' : cohortLabel()} · ${PERIODS[state.period].label} ${YEAR} · ${stats.length} unit${stats.length === 1 ? '' : 's'}`;

  renderKpis(cur, prev, activeStudents(YEAR), activeStudents(PREV_YEAR));
  renderTrend();
  renderResults(stats);
  renderUplift(stats);
  renderJourney();
  renderTable(stats);
  renderInsights(cur, prev, stats);
  paintIcons();
}

/* ==========================================================================
   Controls
   ========================================================================== */
function initControls() {
  const cohort = $('#cohortFilter');
  cohort.innerHTML = [`<option value="All">All cohorts</option>`, ...COHORTS.map((c) => `<option value="${c.id}">${c.name}</option>`)].join('');
  const period = $('#periodFilter');
  period.innerHTML = Object.entries(PERIODS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');

  // Filters live in the URL so a specific view can be shared or embedded
  const params = new URLSearchParams(location.search);
  if (COHORTS.some((c) => c.id === params.get('cohort'))) state.cohort = params.get('cohort');
  if (PERIODS[params.get('period')]) state.period = params.get('period');
  cohort.value = state.cohort;
  period.value = state.period;

  const onChange = () => {
    state.cohort = cohort.value;
    state.period = period.value;
    const p = new URLSearchParams();
    if (state.cohort !== 'All') p.set('cohort', state.cohort);
    if (state.period !== 'FY') p.set('period', state.period);
    history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
    render();
  };
  cohort.addEventListener('change', onChange);
  period.addEventListener('change', onChange);

  $('#scorecard thead').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-key]');
    if (!btn) return;
    const key = btn.dataset.key;
    state.sort = state.sort.key === key
      ? { key, dir: state.sort.dir === 'descending' ? 'ascending' : 'descending' }
      : { key, dir: key === 'code' ? 'ascending' : 'descending' };
    renderTable(unitStats());
    $(`#scorecard thead button[data-key="${key}"]`).focus();
  });

  $('#exportCsv').addEventListener('click', exportCsv);

  const toggle = $('#themeToggle');
  const syncToggle = () => toggle.setAttribute('aria-checked', String(document.documentElement.dataset.theme === 'dark'));
  syncToggle();
  toggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('ld-theme', next); } catch (e) { /* storage unavailable */ }
    syncToggle();
    render(); // re-read CSS variables so charts pick up the new palette
  });
}

function start() {
  if (!window.Chart) {
    $('#contextLine').textContent = 'Charts could not load. Check your connection and refresh.';
    return;
  }
  Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
  initControls();
  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
