const test = require('node:test');
const assert = require('node:assert');
const { score, clb } = require('..');

const ielts = (listening, reading, writing, speaking) => ({ test: 'ielts', listening, reading, writing, speaking });
const level = n => ({ test: 'celpip', listening: n, reading: n, writing: n, speaking: n });
const french = n => ({ test: 'tcf', clb: { listening: n, reading: n, writing: n, speaking: n } });

const sample = { age: 29, education: 'bachelor', english: ielts(8, 7, 7, 7), canadianWork: 1, foreignWork: '3+' };

test('single sample profile', () => {
  const r = score(sample);
  assert.deepStrictEqual(r.parts, { age: 110, education: 120, language: 124, work: 40, partner: 0, skills: 88, additional: 0 });
  assert.strictEqual(r.total, 482);
});

test('adding French NCLC 7 adds 62', () => {
  assert.strictEqual(score({ ...sample, french: french(7) }).total, 544);
});

test('with a spouse', () => {
  const r = score({ age: 35, partnered: true, education: 'master', english: level(9),
    partnerEducation: 'bachelor', partnerLanguage: level(7) });
  assert.strictEqual(r.total, 70 + 126 + 116 + 50 + 20);
});

test('job offer counts when there is no Canadian work', () => {
  const r = score({ age: 30, education: 'bachelor', english: level(7), jobOffer: '2.0' });
  assert.strictEqual(r.total, 105 + 120 + 68 + 100 + 13);
});

test('job offer and Canadian work are never added together', () => {
  const r = score({ ...sample, jobOffer: '1.5' });
  assert.strictEqual(r.parts.work, 70);
  assert.strictEqual(r.workFrom, 'offer');
});

test('every cap holds at the maximum of 1270', () => {
  const r = score({ age: 25, education: 'phd', english: level(10), french: french(10), canadianWork: 5,
    highWageExperience: '2.0', foreignWork: '3+', tradeCertificate: true, sibling: true,
    canadianStudy: '3+', nomination: true });
  assert.strictEqual(r.total, 1270);
});

test('French can be the first language', () => {
  const r = score({ age: 25, education: 'bachelor', french: french(9) });
  assert.strictEqual(r.parts.language, 124);
  assert.strictEqual(r.parts.additional, 25);
});

test('test scores convert to CLB', () => {
  assert.strictEqual(clb('ielts', 'listening', 8), 9);
  assert.strictEqual(clb('ielts', 'listening', 7.5), 8);
  assert.strictEqual(clb('ielts', 'reading', 3), 0);
  assert.strictEqual(clb('pte', 'writing', 89), 9);
  assert.strictEqual(clb('celpip', 'speaking', 12), 10);
  assert.strictEqual(clb('tef', 'listening', 249), 7);
  assert.strictEqual(clb('tcf', 'reading', 453), 7);
  assert.strictEqual(clb('ielts', 'reading', ''), 0);
});

test('scores a test cannot give are rejected', () => {
  const { checkScore } = require('..');
  const good = [['ielts', 'listening', 0], ['ielts', 'listening', '9'], ['ielts', 'reading', 6.5], ['celpip', 'reading', 12], ['pte', 'writing', 10],
    ['pte', 'writing', 90], ['tef', 'listening', 360], ['tef', 'reading', 300], ['tef', 'writing', 450], ['tcf', 'reading', 699], ['tcf', 'speaking', 20]];
  const wrong = [['ielts', 'listening', 9.5], ['ielts', 'listening', -1], ['ielts', 'reading', 6.3], ['celpip', 'reading', 13], ['celpip', 'reading', 7.5],
    ['pte', 'writing', 9], ['pte', 'writing', 91], ['tef', 'listening', 361], ['tef', 'reading', 301], ['tef', 'writing', 451], ['tcf', 'reading', 700], ['tcf', 'speaking', 21], ['ielts', 'reading', '']];
  good.forEach(g => assert.strictEqual(checkScore(...g), '', g.join()));
  wrong.forEach(w => { assert.notStrictEqual(checkScore(...w), '', w.join()); assert.strictEqual(clb(...w), 0); });
});

test('empty answers score nothing', () => {
  assert.strictEqual(score({}).total, 0);
});

// Totals confirmed on the canada.ca CRS tool on 2026-12-15.
test('matches the government calculator', () => {
  assert.strictEqual(score(sample).total, 482);
  assert.strictEqual(score({ age: 33, education: 'bachelor', canadianStudy: '1-2', english: ielts(6, 6, 6, 6),
    french: { test: 'tef', speaking: 310, listening: 249, reading: 207, writing: 310 }, sibling: true }).total, 381);
  assert.strictEqual(score({ age: 30, education: 'two', english: level(7), tradeCertificate: true, jobOffer: '2.0' }).total, 434);
  assert.strictEqual(score({ age: 27, education: 'phd', canadianWork: 3, highWageExperience: '1.5', foreignWork: '1-2',
    english: { test: 'pte', speaking: 85, listening: 89, reading: 88, writing: 90 } }).total, 597);
});

// Totals confirmed on the canada.ca CRS tool on 2026-12-16.
test('matches the government calculator when job offer and Canadian work are both given', () => {
  const { TESTS } = require('..');
  const at = (t, i) => Object.fromEntries([['test', t], ...Object.keys(TESTS[t]).map(a => [a, TESTS[t][a][i]])]);
  const base = { age: 30, education: 'bachelor', english: at('ielts', 3) };
  const couple = { ...base, partnered: true, canadianWork: 2, jobOffer: '1.5', foreignWork: '3+', partnerEducation: 'bachelor', partnerCanadianWork: 1, partnerLanguage: at('ielts', 3) };
  assert.strictEqual(score({ ...base, canadianWork: 1, jobOffer: '2.0' }).total, 419);
  assert.strictEqual(score({ ...base, canadianWork: 3, highWageExperience: '2.0', jobOffer: '1.3' }).total, 465);
  assert.strictEqual(score({ ...base, canadianWork: 1, jobOffer: '1.3' }).total, 369);
  assert.strictEqual(score({ ...base, canadianWork: 1, highWageExperience: '1.3', jobOffer: '1.3' }).total, 379);
  assert.strictEqual(score(couple).total, 454);
  const r = score({ ...couple, french: at('tef', 6) });
  assert.strictEqual(r.total, 592); // with French entered first
  assert.strictEqual(r.first, 'french');
});
