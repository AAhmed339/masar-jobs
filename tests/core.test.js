const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/core.js');

const job = (over = {}) =>
  core.sanitizeJob({
    id: 'x1',
    company: 'Test Co',
    title: 'Data Analyst',
    city: 'الرياض',
    domain: 'data',
    foundDate: '2026-12-01',
    matches: { ai: 5, pmp: 5, powerbi: 5, sql: 5, python: 5, excel: 5 },
    ...over,
  });

test('skill weights add up to 100 and priority mix to 1', () => {
  assert.equal(
    Object.values(core.weights).reduce((a, b) => a + b, 0),
    100,
  );
  const mix = core.priorityMix;
  assert.equal(Math.round((mix.match + mix.city + mix.urgency) * 100), 100);
});

test('score is 0 for no skills, 100 for full marks, and clamps bad input', () => {
  assert.equal(core.score(job({ matches: {} })), 0);
  assert.equal(core.score(job()), 100);
  assert.equal(core.score({ matches: { ai: 99, pmp: -3, powerbi: 'abc' } }), 25);
  // Power BI 3/5 => 12, Excel 5/5 => 15
  assert.equal(core.score(job({ matches: { powerbi: 3, excel: 5 } })), 27);
});

test('urgency follows the documented deadline bands', () => {
  const today = '2026-12-21';
  const u = (deadline) => core.urgency({ deadline }, today);
  assert.equal(u(''), 20);
  assert.equal(u('2026-12-20'), 0);
  assert.equal(u('2026-12-21'), 100);
  assert.equal(u('2026-12-23'), 100);
  assert.equal(u('2026-12-28'), 88);
  assert.equal(u('2027-01-04'), 65);
  assert.equal(u('2027-01-20'), 45);
  assert.equal(u('2027-03-01'), 25);
});

test('priority combines match, city and urgency', () => {
  const j = job({ city: 'المدينة المنورة', deadline: '2026-12-22' });
  // 100*0.56 + 100*0.30 + 100*0.14
  assert.equal(core.priority(j, '2026-12-21'), 100);
  const remote = job({ city: 'عن بُعد', matches: {}, deadline: '' });
  assert.equal(core.priority(remote, '2026-12-21'), Math.round(30 * 0.3 + 20 * 0.14));
  assert.equal(core.cRank('مدينة غير مدرجة'), 40);
});

test('diffDays handles month and year boundaries and invalid dates', () => {
  assert.equal(core.diffDays('2027-01-01', '2026-12-31'), 1);
  assert.equal(core.diffDays('2026-03-01', '2026-02-28'), 1);
  assert.equal(core.diffDays('', '2026-12-31'), null);
  assert.equal(core.diffDays('2026-02-31', '2026-02-01'), null);
});

test('validDate rejects impossible calendar dates', () => {
  assert.ok(core.validDate('2028-02-29'));
  assert.ok(!core.validDate('2026-02-29'));
  assert.ok(!core.validDate('2026-13-01'));
  assert.ok(!core.validDate('21/12/2026'));
});

test('every predefined role title counts as relevant', () => {
  for (const r of core.roles) assert.ok(core.titleIsRelevant(r), r);
});

test('relevance: unrelated titles are excluded unless evidence is given', () => {
  assert.equal(core.excluded(job()), false);
  assert.equal(core.excluded(job({ title: 'محلل بيانات' })), false);
  assert.equal(core.excluded(job({ title: 'Sales Representative' })), true);
  assert.equal(
    core.excluded(job({ title: 'Sales Representative', evidence: 'Builds Power BI reports from SQL' })),
    false,
  );
  assert.equal(core.excluded(job({ domain: 'none' })), true);
  assert.match(core.exclusionReason(job({ title: 'Driver' })), /لم يُوثق/);
});

test('sanitizeJob drops unsafe URLs, unknown enums and trims long text', () => {
  const j = core.sanitizeJob({
    company: 'A'.repeat(500),
    title: 'BI Analyst',
    url: 'javascript:alert(1)',
    status: 'hacked',
    domain: 'evil',
    deadline: '2026-02-31',
    matches: { ai: 9 },
  });
  assert.equal(j.url, '');
  assert.equal(j.status, 'لم أقدم');
  assert.equal(j.domain, 'none');
  assert.equal(j.deadline, '');
  assert.equal(j.company.length, 150);
  assert.equal(j.matches.ai, 5);
  assert.ok(j.id);
  assert.equal(core.sanitizeJob({ url: 'https://example.com/job?id=1' }).url, 'https://example.com/job?id=1');
  assert.doesNotThrow(() => core.sanitizeJob(null));
});

test('escapeHtml neutralises markup', () => {
  assert.equal(core.escapeHtml('<img src=x onerror="a">\''), '&lt;img src=x onerror=&quot;a&quot;&gt;&#39;');
});

test('csvCell quotes values and blocks spreadsheet formulas', () => {
  assert.equal(core.csvCell('a"b'), '"a""b"');
  assert.equal(core.csvCell('=SUM(A1)'), '"\'=SUM(A1)"');
  assert.equal(core.csvCell('  @cmd'), '"\'  @cmd"');
  assert.equal(core.csvCell(null), '""');
});

test('buildCsv has a BOM, a header and one row per record', () => {
  const csv = core.buildCsv([job(), job({ id: 'x2', title: 'Driver' })], '2026-12-21');
  assert.ok(csv.startsWith('\uFEFF'));
  const lines = csv.slice(1).split('\r\n');
  assert.equal(lines.length, 3);
  assert.match(lines[0], /^"الجهة","المسمى"/);
  assert.match(lines[2], /"نعم"/);
});

test('mergeJobs skips duplicates by id and by employer/title/city/url', () => {
  const a = job();
  const res = core.mergeJobs([a], [{ ...a }, { ...a, id: 'other' }, { ...a, id: 'new', title: 'BI Analyst' }]);
  assert.equal(res.added, 1);
  assert.equal(res.skipped, 2);
  assert.equal(res.jobs.length, 2);
});

test('parseBackup accepts arrays and app exports, rejects other shapes', () => {
  assert.ok(core.parseBackup([{ title: 't', company: 'c' }]));
  assert.ok(core.parseBackup({ app: 'masar-job-tracker', jobs: [] }));
  assert.equal(core.parseBackup({ foo: 1 }), null);
  assert.equal(core.parseBackup([{ title: 't' }]), null);
  assert.equal(core.parseBackup([null]), null);
});
