/*
 * Masar core: pure scoring, validation and export helpers.
 * No DOM access, so the same file runs in the browser and in Node tests.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MasarCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STORAGE_KEY = 'masar_jobs_v1';

  const roles = [
    'Data Analyst',
    'BI Analyst',
    'Power BI Developer',
    'Reporting Analyst',
    'MIS Analyst',
    'Business Intelligence',
    'Junior Data Scientist',
    'AI Analyst',
    'Junior AI Engineer',
    'أخصائي تقارير',
    'أخصائي مؤشرات أداء',
  ];
  const cities = ['المدينة المنورة', 'ينبع', 'الرياض', 'جدة', 'المنطقة الشرقية', 'بقية المدن', 'عن بُعد', 'مدينة أخرى'];
  const sectors = [
    'حكومي',
    'هيئات ومؤسسات عامة',
    'شبه حكومي',
    'شركات كبرى',
    'قطاع خاص',
    'بنوك وخدمات مالية',
    'تعليم وبحث',
    'غير ربحي',
    'أخرى',
  ];
  const sources = [
    'LinkedIn',
    'جدارات',
    'صبّار',
    'LinkedKSA',
    'أي وظيفة',
    'وظيفة.كوم',
    'موقع الجهة',
    'موقع التوظيف الرسمي',
    'X / تويتر',
    'مصدر آخر',
  ];
  const statuses = ['لم أقدم', 'مهتم', 'تم التقديم', 'تحت المراجعة', 'مقابلة', 'عرض وظيفي', 'مرفوض', 'مغلق'];
  const domains = ['data', 'bi', 'ai', 'none'];

  /** Skill weights (percent). They sum to 100. */
  const weights = { ai: 25, pmp: 10, powerbi: 20, sql: 15, python: 15, excel: 15 };
  const skillLabels = {
    ai: 'ماجستير الذكاء الاصطناعي',
    pmp: 'شهادة PMP',
    powerbi: 'Power BI',
    sql: 'SQL',
    python: 'Python',
    excel: 'Excel',
  };

  /** City preference used in the priority formula (0-100). */
  const cityRanks = {
    'المدينة المنورة': 100,
    ينبع: 90,
    الرياض: 80,
    جدة: 70,
    'المنطقة الشرقية': 60,
    'بقية المدن': 40,
    'عن بُعد': 30,
  };

  /** Priority = 56% match + 30% city + 14% deadline urgency. */
  const priorityMix = { match: 0.56, city: 0.3, urgency: 0.14 };

  const titleRx =
    /(data\s*(analys|scient|intelligen|engineer|visual|govern)|business\s*intelligen|\bbi\b|power\s*bi|report(ing|s)?\s*(analyst|specialist|develop|officer)|\bmis\b|artificial\s*intelligen|\bai\b|machine\s*learn|\bml\b|analytics|\bkpi\b|تحليل\s*البيانات|محلل\s*بيانات|بيانات\s*وتقارير|علم\s*البيانات|علوم\s*البيانات|ذكاء\s*الأعمال|ذكاء\s*اصطناعي|الذكاء\s*الاصطناعي|مؤشرات\s*(ال)?[أا]داء|أخصائي\s*تقارير|اخصائي\s*تقارير|محلل\s*تقارير|مطوّر\s*تقارير|مطور\s*تقارير)/i;

  const APPLIED = ['تم التقديم', 'تحت المراجعة', 'مقابلة', 'عرض وظيفي'];
  const CLOSED = ['مرفوض', 'مغلق', 'عرض وظيفي'];

  const escapeHtml = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );

  const toISODate = (d) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const todayISO = () => toISODate(new Date());
  const parseDay = (v) => (v ? new Date(v + 'T12:00:00') : null);

  /** Strict YYYY-MM-DD check that also rejects impossible dates such as 2026-02-31. */
  function validDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const d = parseDay(s);
    return !Number.isNaN(d.getTime()) && toISODate(d) === s;
  }

  /** Whole days from `today` (YYYY-MM-DD, defaults to the local date) to `date`. */
  function diffDays(date, today = todayISO()) {
    if (!date || !validDate(date)) return null;
    return Math.round((parseDay(date) - parseDay(today)) / 86400000);
  }

  const clampSkill = (v) => Math.max(0, Math.min(5, Number(v) || 0));

  /** Qualification match, 0-100. */
  const score = (j) =>
    Math.round(Object.entries(weights).reduce((sum, [k, w]) => sum + (clampSkill(j.matches?.[k]) / 5) * w, 0));

  const cRank = (c) => cityRanks[c] ?? 40;

  function urgency(j, today) {
    const d = diffDays(j.deadline, today);
    if (d === null) return 20;
    if (d < 0) return 0;
    if (d <= 2) return 100;
    if (d <= 7) return 88;
    if (d <= 14) return 65;
    if (d <= 30) return 45;
    return 25;
  }

  const priority = (j, today) =>
    Math.round(
      score(j) * priorityMix.match + cRank(j.city) * priorityMix.city + urgency(j, today) * priorityMix.urgency,
    );

  const titleIsRelevant = (title) => titleRx.test(title || '');
  const excluded = (j) =>
    j.domain === 'none' || (!titleIsRelevant(j.title) && String(j.evidence || '').trim().length < 12);
  const exclusionReason = (j) =>
    j.excludeReason ||
    (!titleIsRelevant(j.title)
      ? 'لم يُوثق ارتباط واضح بين المسمى ومهام البيانات أو ذكاء الأعمال أو الذكاء الاصطناعي'
      : 'المجال غير مرتبط بالتخصص');

  const isApplied = (s) => APPLIED.includes(s);
  const isClosed = (s) => CLOSED.includes(s);

  function safeUrl(str) {
    if (!str) return '';
    try {
      const u = new URL(str);
      return ['https:', 'http:'].includes(u.protocol) ? u.href : '';
    } catch {
      return '';
    }
  }

  function randomId() {
    return globalThis.crypto?.randomUUID?.() || 'job_' + Date.now() + '_' + Math.random().toString(36).slice(2);
  }

  /** Normalise any record (form, localStorage or import) into a safe job object. */
  function sanitizeJob(raw) {
    raw = raw && typeof raw === 'object' ? raw : {};
    const plain = (k, max = 5000) =>
      String(raw[k] ?? '')
        .trim()
        .slice(0, max);
    const matches = {};
    for (const k of Object.keys(weights)) matches[k] = clampSkill(raw.matches?.[k]);
    const found = plain('foundDate', 10);
    const deadline = plain('deadline', 10);
    return {
      id: plain('id', 100) || randomId(),
      company: plain('company', 150),
      title: plain('title', 160),
      city: plain('city', 80),
      sector: plain('sector', 100),
      source: plain('source', 100),
      url: safeUrl(plain('url', 900)),
      foundDate: validDate(found) ? found : todayISO(),
      deadline: validDate(deadline) ? deadline : '',
      requirements: plain('requirements'),
      status: statuses.includes(raw.status) ? raw.status : 'لم أقدم',
      domain: domains.includes(raw.domain) ? raw.domain : 'none',
      evidence: plain('evidence', 500),
      notes: plain('notes'),
      excludeReason: plain('excludeReason', 1600),
      matches,
      updatedAt: plain('updatedAt', 40) || new Date().toISOString(),
    };
  }

  /** Key used to detect the same posting saved twice. */
  const dedupeKey = (j) => [String(j.company).toLowerCase(), String(j.title).toLowerCase(), j.city, j.url].join('|');

  /**
   * Merge imported records into existing ones without duplicates.
   * Returns { jobs, added, skipped }. Existing records are never overwritten.
   */
  function mergeJobs(existing, incoming) {
    const out = existing.slice();
    const ids = new Set(out.map((x) => x.id));
    const keys = new Set(out.map(dedupeKey));
    let added = 0;
    for (const item of incoming) {
      const j = sanitizeJob(item);
      const k = dedupeKey(j);
      if (ids.has(j.id) || keys.has(k)) continue;
      out.push(j);
      ids.add(j.id);
      keys.add(k);
      added++;
    }
    return { jobs: out, added, skipped: incoming.length - added };
  }

  /** Validate the shape of an imported backup. Returns the record array or null. */
  function parseBackup(data) {
    const raw = Array.isArray(data) ? data : data?.jobs;
    if (!Array.isArray(raw) || raw.length > 10000) return null;
    if (raw.some((x) => !x || typeof x !== 'object' || !('title' in x) || !('company' in x))) return null;
    return raw;
  }

  /** CSV cell with quoting and spreadsheet formula-injection guard. */
  function csvCell(x) {
    let str = String(x ?? '');
    if (/^[\s]*[=+\-@\t\r]/.test(str)) str = "'" + str;
    return '"' + str.replace(/"/g, '""') + '"';
  }

  const csvColumns = [
    ['company', 'الجهة'],
    ['title', 'المسمى'],
    ['city', 'المدينة'],
    ['sector', 'القطاع'],
    ['source', 'المصدر'],
    ['url', 'الرابط'],
    ['foundDate', 'تاريخ العثور'],
    ['deadline', 'آخر موعد'],
    ['requirements', 'المتطلبات'],
    ['status', 'حالة التقديم'],
    ['domain', 'المجال'],
    ['evidence', 'إثبات الصلة'],
    ['notes', 'الملاحظات'],
    ['excludeReason', 'سبب الاستبعاد'],
  ];

  /** Excel-friendly CSV (UTF-8 BOM, CRLF) of every record, excluded ones included. */
  function buildCsv(jobs, today) {
    const headers = [
      ...csvColumns.map((x) => x[1]),
      'درجة التوافق %',
      'درجة الأولوية',
      'مستبعدة',
      ...Object.keys(weights).map((k) => skillLabels[k] + ' (0-5)'),
    ];
    const rows = jobs.map((j) => [
      ...csvColumns.map(([key]) => j[key]),
      score(j),
      priority(j, today),
      excluded(j) ? 'نعم' : 'لا',
      ...Object.keys(weights).map((k) => j.matches[k]),
    ]);
    return '\uFEFF' + [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  }

  return {
    STORAGE_KEY,
    roles,
    cities,
    sectors,
    sources,
    statuses,
    domains,
    weights,
    skillLabels,
    cityRanks,
    priorityMix,
    titleRx,
    escapeHtml,
    todayISO,
    parseDay,
    validDate,
    diffDays,
    score,
    cRank,
    urgency,
    priority,
    titleIsRelevant,
    excluded,
    exclusionReason,
    isApplied,
    isClosed,
    safeUrl,
    randomId,
    sanitizeJob,
    dedupeKey,
    mergeJobs,
    parseBackup,
    csvCell,
    buildCsv,
  };
});
