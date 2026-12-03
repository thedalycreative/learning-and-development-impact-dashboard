import { RECORDS, PROGRAMS, DEPARTMENTS, MONTHS, PERIODS } from './data.js';

/* ==========================================================================
   State & helpers
   ========================================================================== */
const state = { dept: 'All', period: 'FY', sort: { key: 'roi', dir: 'descending' } };
const charts = {};
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (sel) => document.querySelector(sel);
const fmtInt = new Intl.NumberFormat('en-AU');
const fmtAUD = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 });
const fmtAUDShort = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', notation: 'compact', maximumFractionDigits: 1 });
const pct = (v, d = 0) => `${(v * 100).toFixed(d)}%`;
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SUM_KEYS = ['enrolled', 'completed', 'satisfied', 'passed', 'applied', 'preSum', 'postSum', 'npsSum', 'cost', 'benefit'];

function sum(records) {
  const t = Object.fromEntries(SUM_KEYS.map((k) => [k, 0]));
  for (const r of records) for (const k of SUM_KEYS) t[k] += r[k];
  t.completionRate = t.enrolled ? t.completed / t.enrolled : 0;
  t.pre = t.completed ? t.preSum / t.completed : 0;
  t.post = t.completed ? t.postSum / t.completed : 0;
  t.uplift = t.pre ? (t.post - t.pre) / t.pre : 0;
  t.roi = t.cost ? (t.benefit - t.cost) / t.cost : 0;
  t.costPerLearner = t.completed ? t.cost / t.completed : 0;
  t.nps = t.completed ? t.npsSum / t.completed : 0;
  return t;
}

function filtered(fy) {
  const months = PERIODS[state.period].months;
  return RECORDS.filter(
    (r) => r.fy === fy && months.includes(r.month) && (state.dept === 'All' || r.dept === state.dept)
  );
}

function visiblePrograms() {
  return PROGRAMS.filter((p) => state.dept === 'All' || p.dept === state.dept);
}

/* ==========================================================================
   KPI tiles
   ========================================================================== */
function renderKpis(cur, prev) {
  const tiles = [
    { label: 'Learners reached', value: fmtInt.format(cur.enrolled), delta: cur.enrolled / prev.enrolled - 1, mode: 'rel' },
    { label: 'Completion rate', value: pct(cur.completionRate), delta: cur.completionRate - prev.completionRate, mode: 'pts' },
    { label: 'Avg skill uplift', value: `+${pct(cur.uplift)}`, delta: cur.uplift - prev.uplift, mode: 'pts' },
    { label: 'Training ROI', value: pct(cur.roi), delta: cur.roi - prev.roi, mode: 'pts' },
    { label: 'Cost per completion', value: fmtAUD.format(cur.costPerLearner), delta: cur.costPerLearner / prev.costPerLearner - 1, mode: 'rel', lowerIsBetter: true },
  ];

  $('#kpis').innerHTML = tiles
    .map((t) => {
      const good = t.lowerIsBetter ? t.delta < 0 : t.delta >= 0;
      const arrow = t.delta >= 0 ? '▲' : '▼';
      const amount = t.mode === 'pts' ? `${Math.abs(t.delta * 100).toFixed(1)} pts` : pct(Math.abs(t.delta), 1);
      return `
        <article class="card kpi">
          <p class="kpi-label">${t.label}</p>
          <p class="kpi-value">${t.value}</p>
          <span class="delta ${good ? 'up' : 'down'}"><span aria-hidden="true">${arrow}</span>
            <span class="sr-only">${t.delta >= 0 ? 'up' : 'down'}</span>${amount}</span>
          <span class="delta-note">vs FY25</span>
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
  const rows = filtered('FY26');
  const byMonth = months.map((m) => sum(rows.filter((r) => r.month === m)));
  const accent = cssVar('--accent');
  const accent2 = cssVar('--accent-2');
  const opts = baseOptions();

  opts.scales.y.title = { display: true, text: 'Enrolments', color: cssVar('--text-muted'), font: { family: 'Inter', size: 11 } };
  opts.scales.y1 = {
    position: 'right', min: 0.5, max: 1, grid: { display: false }, border: { display: false },
    ticks: { color: cssVar('--text-muted'), callback: (v) => pct(v), font: { family: 'Inter', size: 11 } },
  };
  opts.plugins.tooltip.callbacks = {
    label: (ctx) => (ctx.dataset.yAxisID === 'y1' ? ` Completion: ${pct(ctx.parsed.y, 1)}` : ` Enrolments: ${fmtInt.format(ctx.parsed.y)}`),
  };

  upsertChart('trendChart', {
    type: 'bar',
    data: {
      labels: months.map((m) => MONTHS[m]),
      datasets: [
        { type: 'bar', label: 'Enrolments', data: byMonth.map((t) => t.enrolled), backgroundColor: withAlpha(accent, 0.85), hoverBackgroundColor: accent, borderRadius: 6, maxBarThickness: 38, yAxisID: 'y', order: 2 },
        { type: 'line', label: 'Completion rate', data: byMonth.map((t) => t.completionRate), borderColor: accent2, backgroundColor: accent2, borderWidth: 2.5, tension: 0.35, pointRadius: 3, pointHoverRadius: 6, yAxisID: 'y1', order: 1 },
      ],
    },
    options: opts,
  });
}

function programStats() {
  const cur = filtered('FY26');
  const prev = filtered('FY25');
  return visiblePrograms().map((p) => {
    const t = sum(cur.filter((r) => r.programId === p.id));
    const last = sum(prev.filter((r) => r.programId === p.id));
    return { ...p, ...t, roiChange: t.roi - last.roi };
  });
}

function renderRoi(stats) {
  const sorted = [...stats].sort((a, b) => b.roi - a.roi);
  const good = cssVar('--good'), warn = cssVar('--warn'), bad = cssVar('--bad');
  const colour = (v) => (v >= 0.6 ? good : v >= 0.25 ? warn : bad);
  const opts = baseOptions();
  opts.indexAxis = 'y';
  opts.plugins.legend.display = false;
  opts.scales.x.grid = { color: cssVar('--grid') };
  opts.scales.x.ticks.callback = (v) => pct(v);
  opts.scales.y.grid = { display: false };
  opts.plugins.tooltip.callbacks = {
    label: (ctx) => {
      const s = sorted[ctx.dataIndex];
      return [` ROI: ${pct(s.roi)}`, ` Benefit: ${fmtAUDShort.format(s.benefit)}`, ` Cost: ${fmtAUDShort.format(s.cost)}`];
    },
  };

  upsertChart('roiChart', {
    type: 'bar',
    data: {
      labels: sorted.map((s) => s.name),
      datasets: [{ label: 'ROI', data: sorted.map((s) => s.roi), backgroundColor: sorted.map((s) => withAlpha(colour(s.roi), 0.85)), borderRadius: 6, maxBarThickness: 22 }],
    },
    options: opts,
  });
}

function renderUplift(stats) {
  const sorted = [...stats].sort((a, b) => b.post - b.pre - (a.post - a.pre));
  const opts = baseOptions();
  opts.scales.y.min = 0;
  opts.scales.y.max = 100;
  // Wrap long program names onto two lines instead of tilting them
  const narrow = window.innerWidth < 640 && sorted.length > 4;
  opts.scales.x.ticks.maxRotation = narrow ? 60 : 0;
  opts.scales.x.ticks.autoSkip = false;
  opts.scales.x.ticks.callback = function (v) {
    const words = this.getLabelForValue(v).split(' ');
    return words.length > 1 ? [words.slice(0, -1).join(' '), words.at(-1)] : words;
  };
  opts.plugins.tooltip.callbacks = {
    afterBody: (items) => {
      const s = sorted[items[0].dataIndex];
      return `Uplift: +${(s.post - s.pre).toFixed(1)} points`;
    },
    label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)}`,
  };

  upsertChart('upliftChart', {
    type: 'bar',
    data: {
      labels: sorted.map((s) => s.name),
      datasets: [
        { label: 'Before', data: sorted.map((s) => s.pre), backgroundColor: withAlpha(cssVar('--text-muted'), 0.35), borderRadius: 5, maxBarThickness: 22 },
        { label: 'After', data: sorted.map((s) => s.post), backgroundColor: withAlpha(cssVar('--accent-2'), 0.9), borderRadius: 5, maxBarThickness: 22 },
      ],
    },
    options: opts,
  });
}

/* ==========================================================================
   Kirkpatrick funnel
   ========================================================================== */
function renderFunnel(cur) {
  const steps = [
    { level: 'L0', label: 'Completed a program', value: cur.completed },
    { level: 'L1', label: 'Rated it 4+ out of 5', value: cur.satisfied },
    { level: 'L2', label: 'Passed the assessment', value: cur.passed },
    { level: 'L3', label: 'Applied it on the job', value: cur.applied },
  ];
  const max = steps[0].value || 1;
  $('#funnel').innerHTML =
    steps
      .map(
        (s) => `
      <li>
        <div class="funnel-top">
          <span><span class="funnel-level">${s.level}</span>${s.label}</span>
          <span>${fmtInt.format(s.value)} · ${pct(s.value / max)}</span>
        </div>
        <div class="funnel-bar" role="presentation"><div class="funnel-fill" style="width:${(s.value / max) * 100}%"></div></div>
      </li>`
      )
      .join('') +
    `<li class="funnel-value">
       <span><span class="funnel-level">L4</span>Business value created</span>
       <strong>${fmtAUDShort.format(cur.benefit)}</strong>
     </li>`;
}

/* ==========================================================================
   Scorecard table (sortable, exportable)
   ========================================================================== */
const COLUMNS = [
  { key: 'name', label: 'Program', type: 'text' },
  { key: 'enrolled', label: 'Learners', render: (s) => fmtInt.format(s.enrolled) },
  { key: 'completionRate', label: 'Completion', render: (s) => pct(s.completionRate) },
  { key: 'nps', label: 'NPS', render: (s) => (s.nps > 0 ? '+' : '') + s.nps.toFixed(0) },
  { key: 'cost', label: 'Cost', render: (s) => fmtAUDShort.format(s.cost) },
  { key: 'roi', label: 'ROI', render: (s) => `<span class="pill ${s.roi >= 0.6 ? 'good' : s.roi >= 0.25 ? 'warn' : 'bad'}">${pct(s.roi)}</span>` },
];

function renderTable(stats) {
  const { key, dir } = state.sort;
  const col = COLUMNS.find((c) => c.key === key);
  const sorted = [...stats].sort((a, b) => {
    const cmp = col.type === 'text' ? a[key].localeCompare(b[key]) : a[key] - b[key];
    return dir === 'ascending' ? cmp : -cmp;
  });

  $('#scorecard thead tr').innerHTML = COLUMNS.map(
    (c) => `<th scope="col" ${c.key === key ? `aria-sort="${dir}"` : ''}><button type="button" data-key="${c.key}">${c.label}</button></th>`
  ).join('');

  $('#scorecard tbody').innerHTML = sorted.length
    ? sorted
        .map(
          (s) => `<tr>
          <th scope="row"><span class="prog-name">${escapeHtml(s.name)}</span><span class="prog-dept">${escapeHtml(s.dept)}</span></th>
          ${COLUMNS.slice(1).map((c) => `<td>${c.render(s)}</td>`).join('')}
        </tr>`
        )
        .join('')
    : `<tr><td class="empty" colspan="${COLUMNS.length}">No programs for this filter.</td></tr>`;

  state.lastStats = sorted;
}

function exportCsv() {
  const rows = state.lastStats || [];
  const header = ['Program', 'Department', 'Learners', 'Completed', 'Completion rate', 'Pre score', 'Post score', 'NPS', 'Cost (AUD)', 'Benefit (AUD)', 'ROI'];
  const lines = rows.map((s) =>
    [s.name, s.dept, s.enrolled, s.completed, s.completionRate.toFixed(3), s.pre.toFixed(1), s.post.toFixed(1), s.nps.toFixed(0), Math.round(s.cost), Math.round(s.benefit), s.roi.toFixed(3)]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  );
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' });
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(blob),
    download: `ld-scorecard-${state.dept.toLowerCase()}-${state.period.toLowerCase()}-fy26.csv`,
  });
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ==========================================================================
   Insights: plain-English narrative generated from the filtered data
   ========================================================================== */
function renderInsights(cur, prev, stats) {
  const items = [];
  if (stats.length) {
    const best = [...stats].sort((a, b) => b.roi - a.roi)[0];
    items.push({ tone: 'good', icon: '↗', html: `<strong>${escapeHtml(best.name)}</strong> is the strongest investment, returning <strong>${pct(best.roi)}</strong> on ${fmtAUDShort.format(best.cost)} spent.` });

    const biggest = [...stats].sort((a, b) => b.post - b.pre - (a.post - a.pre))[0];
    items.push({ tone: 'info', icon: '★', html: `<strong>${escapeHtml(biggest.name)}</strong> lifted assessed capability the most: <strong>+${(biggest.post - biggest.pre).toFixed(0)} points</strong> on average.` });

    const weakest = [...stats].sort((a, b) => a.completionRate - b.completionRate)[0];
    if (weakest.completionRate < 0.8 || weakest.roi < 0.25) {
      items.push({ tone: 'warn', icon: '!', html: `<strong>${escapeHtml(weakest.name)}</strong> needs attention: only ${pct(weakest.completionRate)} complete it. Shorter modules or manager nudges could lift both completion and ROI.` });
    }
  }
  const valueGain = cur.benefit - prev.benefit;
  items.push({
    tone: valueGain >= 0 ? 'good' : 'warn',
    icon: '$',
    html: `Business value is <strong>${fmtAUDShort.format(cur.benefit)}</strong>, ${valueGain >= 0 ? 'up' : 'down'} <strong>${fmtAUDShort.format(Math.abs(valueGain))}</strong> on the same period last year.`,
  });

  $('#insights').innerHTML = items
    .map((i) => `<li><span class="insight-icon ${i.tone}" aria-hidden="true">${i.icon}</span><p>${i.html}</p></li>`)
    .join('');
}

/* ==========================================================================
   Render pipeline
   ========================================================================== */
function render() {
  const cur = sum(filtered('FY26'));
  const prev = sum(filtered('FY25'));
  const stats = programStats();

  $('#contextLine').textContent = `Showing ${state.dept === 'All' ? 'all departments' : state.dept} · ${PERIODS[state.period].label}, FY26 · ${stats.length} program${stats.length === 1 ? '' : 's'}`;

  renderKpis(cur, prev);
  renderTrend();
  renderRoi(stats);
  renderUplift(stats);
  renderFunnel(cur);
  renderTable(stats);
  renderInsights(cur, prev, stats);
}

/* ==========================================================================
   Controls
   ========================================================================== */
function initControls() {
  const dept = $('#deptFilter');
  dept.innerHTML = ['All', ...DEPARTMENTS].map((d) => `<option value="${d}">${d === 'All' ? 'All departments' : d}</option>`).join('');
  const period = $('#periodFilter');
  period.innerHTML = Object.entries(PERIODS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');

  // Filters live in the URL so a specific view can be shared or embedded
  const params = new URLSearchParams(location.search);
  if (DEPARTMENTS.includes(params.get('dept'))) state.dept = params.get('dept');
  if (PERIODS[params.get('period')]) state.period = params.get('period');
  dept.value = state.dept;
  period.value = state.period;

  const onChange = () => {
    state.dept = dept.value;
    state.period = period.value;
    const p = new URLSearchParams();
    if (state.dept !== 'All') p.set('dept', state.dept);
    if (state.period !== 'FY') p.set('period', state.period);
    history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
    render();
  };
  dept.addEventListener('change', onChange);
  period.addEventListener('change', onChange);

  $('#scorecard thead').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-key]');
    if (!btn) return;
    const key = btn.dataset.key;
    state.sort = state.sort.key === key
      ? { key, dir: state.sort.dir === 'descending' ? 'ascending' : 'descending' }
      : { key, dir: key === 'name' ? 'ascending' : 'descending' };
    renderTable(programStats());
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
