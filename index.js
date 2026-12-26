/* CRS scoring, rules in force since 3 November 2026.
   Source: canada.ca CRS criteria (page dated 2026-11-03) and language test results (2026-10-16). */
(function (root) {
  'use strict';

  const ABILITIES = ['listening', 'reading', 'writing', 'speaking'];

  // Lowest score for CLB/NCLC 4, 5, 6, 7, 8, 9, 10.
  const TESTS = {
    ielts: {
      listening: [4.5, 5, 5.5, 6, 7.5, 8, 8.5], reading: [3.5, 4, 5, 6, 6.5, 7, 8],
      writing: [4, 5, 5.5, 6, 6.5, 7, 7.5], speaking: [4, 5, 5.5, 6, 6.5, 7, 7.5]
    },
    celpip: {
      listening: [4, 5, 6, 7, 8, 9, 10], reading: [4, 5, 6, 7, 8, 9, 10],
      writing: [4, 5, 6, 7, 8, 9, 10], speaking: [4, 5, 6, 7, 8, 9, 10]
    },
    pte: {
      listening: [28, 39, 50, 60, 71, 82, 89], reading: [33, 42, 51, 60, 69, 78, 88],
      writing: [41, 51, 60, 69, 79, 88, 90], speaking: [42, 51, 59, 68, 76, 84, 89]
    },
    tef: {
      listening: [145, 181, 217, 249, 280, 298, 316], reading: [121, 151, 181, 207, 233, 248, 263],
      writing: [181, 226, 271, 310, 349, 371, 393], speaking: [181, 226, 271, 310, 349, 371, 393]
    },
    tcf: {
      listening: [331, 369, 398, 458, 503, 523, 549], reading: [342, 375, 406, 453, 499, 524, 549],
      writing: [4, 6, 7, 10, 12, 14, 16], speaking: [4, 6, 7, 10, 12, 14, 16]
    }
  };

  // Lowest and highest score each test can give: [min, max, step].
  // Maximums for PTE, TEF and TCF are from the same canada.ca tables. TEF is the "Équivalence ancien score" scale.
  const four = range => ({ listening: range, reading: range, writing: range, speaking: range });
  const LIMITS = {
    ielts: four([0, 9, 0.5]),
    celpip: four([0, 12, 1]),
    pte: four([10, 90, 1]),
    tef: { listening: [0, 360, 1], reading: [0, 300, 1], writing: [0, 450, 1], speaking: [0, 450, 1] },
    tcf: { listening: [100, 699, 1], reading: [100, 699, 1], writing: [0, 20, 1], speaking: [0, 20, 1] }
  };

  // Returns '' for a score the test can give, otherwise what to fix.
  function checkRange(value, [min, max, step]) {
    const n = Number(value);
    if (value === '' || value == null || Number.isNaN(n)) return `Enter a number from ${min} to ${max}.`;
    if (n < min || n > max) return `Must be from ${min} to ${max}.`;
    if (!Number.isInteger(n / step)) return step === 1 ? 'Use a whole number.' : 'Use whole or half bands, like 6.5.';
    return '';
  }
  function checkScore(test, ability, value) {
    const problem = checkRange(value, LIMITS[test][ability]);
    if (test === 'tef' && Number(value) > LIMITS.tef[ability][1] && Number(value) <= 699) {
      return problem + " Use the 'Équivalence ancien score' column, not 'Score / 699'.";
    }
    return problem;
  }

  function clb(test, ability, score) {
    const steps = TESTS[test] && TESTS[test][ability];
    if (!steps || checkScore(test, ability, score)) return 0;
    const n = Number(score);
    let level = 0;
    steps.forEach((min, i) => { if (n >= min) level = i + 4; });
    return level;
  }

  function levels(language) {
    if (!language || !language.test) return [0, 0, 0, 0];
    return ABILITIES.map(a => language.clb ? language.clb[a] || 0 : clb(language.test, a, language[a]));
  }

  // Index: none, high school, 1-year, 2-year, bachelor, two or more, master's/professional, PhD
  const EDUCATION = { none: 0, secondary: 1, one: 2, two: 3, bachelor: 4, multiple: 5, master: 6, phd: 7 };
  const EDU_SINGLE = [0, 30, 90, 98, 120, 128, 135, 150];
  const EDU_SPOUSE = [0, 28, 84, 91, 112, 119, 126, 140];
  const EDU_PARTNER = [0, 2, 6, 7, 8, 9, 10, 10];
  const AGE_SINGLE = { 18: 99, 19: 105, 30: 105, 31: 99, 32: 94, 33: 88, 34: 83, 35: 77, 36: 72, 37: 66, 38: 61, 39: 55, 40: 50, 41: 39, 42: 28, 43: 17, 44: 6 };
  const AGE_SPOUSE = { 18: 90, 19: 95, 30: 95, 31: 90, 32: 85, 33: 80, 34: 75, 35: 70, 36: 65, 37: 60, 38: 55, 39: 50, 40: 45, 41: 35, 42: 25, 43: 15, 44: 5 };
  const CANADA_WORK_SINGLE = [0, 40, 53, 64, 72, 80];
  const CANADA_WORK_SPOUSE = [0, 35, 46, 56, 63, 70];
  const HIGH_WAGE_EXPERIENCE = { '2.0': 70, '1.5': 40, '1.3': 20 };
  const JOB_OFFER = { '2.0': 100, '1.5': 70, '1.3': 50 };
  const PARTNER_WORK = [0, 5, 7, 8, 9, 10];

  const agePoints = (age, partnered) => {
    if (age >= 20 && age <= 29) return partnered ? 100 : 110;
    return (partnered ? AGE_SPOUSE : AGE_SINGLE)[age] || 0;
  };

  function firstLanguagePoints(level, partnered) {
    if (level >= 10) return partnered ? 32 : 34;
    if (level === 9) return partnered ? 29 : 31;
    if (level === 8) return partnered ? 22 : 23;
    if (level === 7) return partnered ? 16 : 17;
    if (level === 6) return partnered ? 8 : 9;
    return level >= 4 ? 6 : 0;
  }
  const secondLanguagePoints = level => level >= 9 ? 6 : level >= 7 ? 3 : level >= 5 ? 1 : 0;
  const partnerLanguagePoints = level => level >= 9 ? 5 : level >= 7 ? 3 : level >= 5 ? 1 : 0;

  const sum = list => list.reduce((a, b) => a + b, 0);
  const min = list => Math.min(...list);

  function transferability(p, first, edu) {
    // low column = 13 or 25 points, high column = 25 or 50
    const lowest = min(first);
    const eduTier = edu >= 5 ? 2 : edu >= 2 ? 1 : 0;
    const pair = (tier, high) => tier === 0 ? 0 : high ? tier * 25 : (tier === 1 ? 13 : 25);
    const canada = p.canadianWork || 0;
    const foreignTier = p.foreignWork === '3+' ? 2 : p.foreignWork === '1-2' ? 1 : 0;

    const eduLanguage = lowest >= 7 ? pair(eduTier, lowest >= 9) : 0;
    const eduWork = canada >= 1 ? pair(eduTier, canada >= 2) : 0;
    const foreignLanguage = lowest >= 7 ? pair(foreignTier, lowest >= 9) : 0;
    const foreignCanada = canada >= 1 ? pair(foreignTier, canada >= 2) : 0;
    const trade = p.tradeCertificate && lowest >= 5 ? (lowest >= 7 ? 50 : 25) : 0;

    return Math.min(100,
      Math.min(50, eduLanguage + eduWork) + Math.min(50, foreignLanguage + foreignCanada) + trade);
  }

  function scoreWith(p, firstName, secondName) {
    const partnered = !!p.partnered;
    const first = levels(p[firstName]);
    const second = levels(p[secondName]);
    const edu = EDUCATION[p.education] || 0;
    const canada = Math.min(5, p.canadianWork || 0);

    const age = agePoints(Number(p.age), partnered);
    const education = (partnered ? EDU_SPOUSE : EDU_SINGLE)[edu];
    const firstPoints = sum(first.map(l => firstLanguagePoints(l, partnered)));
    const secondPoints = Math.min(partnered ? 22 : 24, sum(second.map(secondLanguagePoints)));

    const workPoints = (partnered ? CANADA_WORK_SPOUSE : CANADA_WORK_SINGLE)[canada] +
      (canada >= 1 ? HIGH_WAGE_EXPERIENCE[p.highWageExperience] || 0 : 0);
    const offerPoints = JOB_OFFER[p.jobOffer] || 0;
    const work = Math.max(workPoints, offerPoints); // one or the other, never both

    let partner = 0;
    if (partnered) {
      partner = EDU_PARTNER[EDUCATION[p.partnerEducation] || 0] +
        sum(levels(p.partnerLanguage).map(partnerLanguagePoints)) +
        PARTNER_WORK[Math.min(5, p.partnerCanadianWork || 0)];
    }

    const skills = transferability(p, first, edu);

    const english = levels(p.english);
    const french = levels(p.french);
    let additional = 0;
    if (min(french) >= 7) additional += min(english) >= 5 ? 50 : 25;
    if (p.sibling) additional += 15;
    additional += p.canadianStudy === '3+' ? 30 : p.canadianStudy === '1-2' ? 15 : 0;
    if (p.nomination) additional += 600;
    additional = Math.min(600, additional);

    const language = firstPoints + secondPoints;
    return {
      total: age + education + language + work + partner + skills + additional,
      parts: { age, education, language, work, partner, skills, additional },
      workFrom: offerPoints > workPoints ? 'offer' : 'experience',
      levels: { english, french }
    };
  }

  // Whichever official language scores higher is counted as the first one.
  function score(p) {
    const a = scoreWith(p, 'english', 'french');
    const b = scoreWith(p, 'french', 'english');
    return b.total > a.total ? { ...b, first: 'french' } : { ...a, first: 'english' };
  }

  root.CRS = { score, clb, levels, LIMITS, checkRange, checkScore, ABILITIES, TESTS, EDUCATION };
  if (typeof module !== 'undefined') module.exports = root.CRS;
})(typeof window !== 'undefined' ? window : globalThis);
