/**
 * Sample data generator for the L&D Impact & ROI dashboard.
 *
 * All figures are fictional. A seeded random number generator is used so the
 * "random" data is identical on every page load, which keeps the dashboard
 * stable for screenshots, demos and testing.
 */

// mulberry32: tiny, fast, seedable PRNG
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261203);
const jitter = (spread) => 1 + (rand() * 2 - 1) * spread;

// Australian financial year: July to June
export const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

export const PERIODS = {
  FY: { label: 'Full year', months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  Q1: { label: 'Q1 (Jul–Sep)', months: [0, 1, 2] },
  Q2: { label: 'Q2 (Oct–Dec)', months: [3, 4, 5] },
  Q3: { label: 'Q3 (Jan–Mar)', months: [6, 7, 8] },
  Q4: { label: 'Q4 (Apr–Jun)', months: [9, 10, 11] },
};

export const DEPARTMENTS = ['Leadership', 'Customer', 'Technology', 'Operations', 'Sales'];

/**
 * Program assumptions.
 * base       – average monthly enrolments
 * completion – share of enrolled learners who complete
 * pre/post   – average assessment score (out of 100) before and after
 * costFixed  – annual design + delivery overhead (AUD)
 * costPer    – variable cost per enrolled learner (AUD)
 * value      – monetised annual benefit per learner who applies the skill on the job (AUD)
 */
export const PROGRAMS = [
  { id: 'lead', name: 'Leadership Essentials', dept: 'Leadership', base: 18, completion: 0.88, pre: 51, post: 76, costFixed: 42000, costPer: 1650, value: 7400, nps: 64 },
  { id: 'coach', name: 'Coaching for Performance', dept: 'Leadership', base: 14, completion: 0.84, pre: 48, post: 71, costFixed: 26000, costPer: 1150, value: 5200, nps: 58 },
  { id: 'cx', name: 'Customer Conversations', dept: 'Customer', base: 46, completion: 0.81, pre: 57, post: 74, costFixed: 30000, costPer: 420, value: 1650, nps: 47 },
  { id: 'digi', name: 'Digital Fluency', dept: 'Technology', base: 62, completion: 0.69, pre: 44, post: 63, costFixed: 24000, costPer: 260, value: 900, nps: 31 },
  { id: 'data', name: 'Data Literacy', dept: 'Technology', base: 28, completion: 0.74, pre: 39, post: 66, costFixed: 34000, costPer: 640, value: 2900, nps: 52 },
  { id: 'safe', name: 'Safety & Wellbeing', dept: 'Operations', base: 85, completion: 0.95, pre: 68, post: 84, costFixed: 18000, costPer: 140, value: 520, nps: 39 },
  { id: 'onb', name: 'Onboarding Accelerator', dept: 'Operations', base: 24, completion: 0.92, pre: 35, post: 70, costFixed: 22000, costPer: 520, value: 2600, nps: 71 },
  { id: 'neg', name: 'Sales Negotiation', dept: 'Sales', base: 16, completion: 0.79, pre: 49, post: 69, costFixed: 28000, costPer: 1100, value: 4800, nps: 55 },
];

// Learning tends to dip over the Christmas break and peak in Feb/Mar
const SEASONALITY = [1.0, 1.12, 1.05, 1.0, 0.95, 0.55, 0.65, 1.2, 1.25, 1.05, 1.0, 0.9];

// FY25 is the comparison year: smaller reach and slightly weaker outcomes
const YEARS = {
  FY25: { reach: 0.82, completion: -0.06, uplift: 0.85, apply: -0.07 },
  FY26: { reach: 1.0, completion: 0, uplift: 1.0, apply: 0 },
};

function buildRecords() {
  const records = [];
  for (const [fy, adj] of Object.entries(YEARS)) {
    for (const p of PROGRAMS) {
      MONTHS.forEach((_, m) => {
        const enrolled = Math.max(1, Math.round(p.base * SEASONALITY[m] * adj.reach * jitter(0.18)));
        const completionRate = Math.min(0.99, (p.completion + adj.completion) * jitter(0.05));
        const completed = Math.round(enrolled * completionRate);
        const satisfied = Math.round(completed * Math.min(0.98, 0.86 * jitter(0.06)));
        const passed = Math.round(completed * Math.min(0.97, 0.82 * jitter(0.06)));
        const applied = Math.round(passed * Math.min(0.95, (0.68 + adj.apply) * jitter(0.08)));
        const pre = p.pre * jitter(0.04);
        const post = pre + (p.post - p.pre) * adj.uplift * jitter(0.08);
        const cost = p.costFixed / 12 + p.costPer * enrolled;
        const benefit = applied * p.value;
        records.push({
          fy, month: m, programId: p.id, dept: p.dept,
          enrolled, completed, satisfied, passed, applied,
          preSum: pre * completed, postSum: post * completed,
          npsSum: (p.nps + (fy === 'FY25' ? -8 : 0)) * jitter(0.1) * completed,
          cost, benefit,
        });
      });
    }
  }
  return records;
}

export const RECORDS = buildRecords();
