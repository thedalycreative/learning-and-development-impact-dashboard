/**
 * Sample data generator for the Diploma of IT delivery & outcomes dashboard.
 *
 * Unit codes and titles are real ICT50220 units; every number is fictional.
 * A seeded random number generator keeps the "random" data identical on every
 * page load, so screenshots and demos always match.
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

const rand = mulberry32(50220);
const jitter = (spread) => 1 + (rand() * 2 - 1) * spread;
const clamp = (v, lo = 0, hi = 0.99) => Math.min(hi, Math.max(lo, v));

export const QUALIFICATION = { code: 'ICT50220', title: 'Diploma of Information Technology' };
export const YEAR = '2026';
export const PREV_YEAR = '2025';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const PERIODS = {
  FY: { label: 'Full year', months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], terms: [0, 1, 2, 3] },
  T1: { label: 'Term 1 (Jan–Mar)', months: [0, 1, 2], terms: [0] },
  T2: { label: 'Term 2 (Apr–Jun)', months: [3, 4, 5], terms: [1] },
  T3: { label: 'Term 3 (Jul–Sep)', months: [6, 7, 8], terms: [2] },
  T4: { label: 'Term 4 (Oct–Dec)', months: [9, 10, 11], terms: [3] },
};

/**
 * Cohorts. size = students starting the year.
 * Online learners typically withdraw more and pass first time a little less.
 */
export const COHORTS = [
  { id: 'ft', name: 'Full-time · Day', size: 140, c1: 0.03, withdraw: 0.8 },
  { id: 'pt', name: 'Part-time · Evening', size: 95, c1: 0, withdraw: 1.0 },
  { id: 'ol', name: 'Online · Blended', size: 105, c1: -0.06, withdraw: 1.6 },
];

// Share of the starting cohort still enrolled in each term
const RETENTION = [1, 0.95, 0.91, 0.88];

/**
 * Units of competency (real ICT50220 codes; outcome assumptions are fictional).
 * short     – plain-English name shown next to the code for at-a-glance reading
 * term      – term the unit is delivered (0–3)
 * c1        – share of assessed students competent on first submission
 * resubPass – share of resubmissions then judged competent
 * withdraw  – share of enrolled students who withdraw from the unit
 * pre/post  – average skills-check score (out of 100) at start and end of unit
 * sat       – share of students who agree the unit was well delivered
 */
export const UNITS = [
  { code: 'BSBCRT512', short: 'Concept development', name: 'Originate and develop concepts', stream: 'Core', term: 0, c1: 0.82, resubPass: 0.9, withdraw: 0.02, pre: 48, post: 72, sat: 0.84 },
  { code: 'ICTSAS527', short: 'Client problems', name: 'Manage client problems', stream: 'Core', term: 0, c1: 0.86, resubPass: 0.92, withdraw: 0.02, pre: 55, post: 76, sat: 0.88 },
  { code: 'ICTWEB522', short: 'Web info architecture', name: 'Develop website information architecture', stream: 'Web', term: 0, c1: 0.79, resubPass: 0.88, withdraw: 0.03, pre: 41, post: 73, sat: 0.91 },
  { code: 'BSBXCS402', short: 'Cyber awareness', name: 'Promote workplace cyber security awareness and best practices', stream: 'Core', term: 1, c1: 0.88, resubPass: 0.93, withdraw: 0.02, pre: 52, post: 78, sat: 0.83 },
  { code: 'ICTDBS506', short: 'Database design', name: 'Design databases', stream: 'Data', term: 1, c1: 0.71, resubPass: 0.85, withdraw: 0.04, pre: 37, post: 68, sat: 0.8 },
  { code: 'ICTPRG549', short: 'OO programming', name: 'Apply intermediate object-oriented language skills', stream: 'Programming', term: 1, c1: 0.58, resubPass: 0.78, withdraw: 0.07, pre: 33, post: 61, sat: 0.72 },
  { code: 'ICTCYS407', short: 'Threat intelligence', name: 'Gather, analyse and interpret threat data', stream: 'Cyber', term: 2, c1: 0.76, resubPass: 0.87, withdraw: 0.03, pre: 39, post: 70, sat: 0.89 },
  { code: 'ICTNWK546', short: 'Network security', name: 'Manage network security', stream: 'Networking', term: 2, c1: 0.69, resubPass: 0.84, withdraw: 0.04, pre: 42, post: 69, sat: 0.82 },
  { code: 'BSBXTW401', short: 'Team leadership', name: 'Lead and facilitate a team', stream: 'Core', term: 2, c1: 0.9, resubPass: 0.95, withdraw: 0.01, pre: 58, post: 75, sat: 0.79 },
  { code: 'ICTCLD505', short: 'Infrastructure as code', name: 'Implement cloud infrastructure with code', stream: 'Cloud', term: 3, c1: 0.66, resubPass: 0.83, withdraw: 0.04, pre: 31, post: 64, sat: 0.9 },
  { code: 'ICTICT517', short: 'ICT strategy', name: 'Match ICT needs with the strategic direction of the organisation', stream: 'Core', term: 3, c1: 0.84, resubPass: 0.91, withdraw: 0.02, pre: 50, post: 71, sat: 0.77 },
];

// When in its term each unit's assessments come in (most land late in term).
const TERM_WEIGHTS = [[0.15, 0.4, 0.45], [0.25, 0.35, 0.4], [0.25, 0.35, 0.4], [0.4, 0.45, 0.15]];

// 2025 is the comparison year: slightly fewer students and weaker results,
// before the unit redesigns that 2026 reflects.
const YEARS = {
  [PREV_YEAR]: { reach: 0.88, c1: -0.07, withdraw: 1.3, uplift: 0.88, sat: -0.05, grad: 0.74, outcome: 0.76 },
  [YEAR]: { reach: 1.0, c1: 0, withdraw: 1.0, uplift: 1.0, sat: 0, grad: 0.79, outcome: 0.82 },
};

function buildRecords() {
  const records = [];
  for (const [year, adj] of Object.entries(YEARS)) {
    for (const cohort of COHORTS) {
      for (const u of UNITS) {
        const unitEnrolled = Math.round(cohort.size * adj.reach * RETENTION[u.term]);
        TERM_WEIGHTS[u.term].forEach((w, i) => {
          const month = u.term * 3 + i;
          const enrolled = Math.max(1, Math.round(unitEnrolled * w * jitter(0.08)));
          const withdrawn = Math.round(enrolled * clamp(u.withdraw * cohort.withdraw * adj.withdraw * jitter(0.25)));
          const assessed = enrolled - withdrawn;
          const firstPass = Math.round(assessed * clamp((u.c1 + cohort.c1 + adj.c1) * jitter(0.04)));
          const resubmitted = assessed - firstPass;
          const resubPass = Math.round(resubmitted * clamp(u.resubPass * jitter(0.05)));
          const pre = u.pre * jitter(0.05);
          const post = pre + (u.post - u.pre) * adj.uplift * jitter(0.08);
          records.push({
            year, month, term: u.term, unit: u.code, cohort: cohort.id,
            enrolled, withdrawn, assessed, firstPass, resubmitted,
            competent: firstPass + resubPass,
            nyc: resubmitted - resubPass,
            satisfied: Math.round(assessed * clamp((u.sat + adj.sat) * jitter(0.05))),
            preSum: pre * assessed, postSum: post * assessed,
          });
        });
      }
    }
  }
  return records;
}

/**
 * Student journey for the year, per cohort: enrolled → past census →
 * completed all units → graduated, plus graduate outcomes from the
 * previous year's graduates surveyed six months after finishing.
 */
function buildJourney() {
  const journey = {};
  for (const [year, adj] of Object.entries(YEARS)) {
    journey[year] = {};
    for (const cohort of COHORTS) {
      const enrolled = Math.round(cohort.size * adj.reach);
      const census = Math.round(enrolled * clamp(0.95 - (cohort.withdraw - 1) * 0.04) * jitter(0.01));
      const completed = Math.round(enrolled * clamp(adj.grad + 0.04 - (cohort.withdraw - 1) * 0.08) * jitter(0.02));
      const graduated = Math.round(completed * clamp(0.97 * jitter(0.01)));
      const employed = Math.round(graduated * clamp((adj.outcome + cohort.c1) * jitter(0.03)));
      journey[year][cohort.id] = { enrolled, census, completed, graduated, employed };
    }
  }
  return journey;
}

export const RECORDS = buildRecords();
export const JOURNEY = buildJourney();
export const RETENTION_BY_TERM = RETENTION;
