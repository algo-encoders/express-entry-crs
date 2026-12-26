# express-entry-crs

Unofficial calculator for the **Comprehensive Ranking System (CRS)** used in Canada's Express Entry, under the rules in force since **3 November 2026** (including the new job offer and high-wage occupation points). It also converts IELTS, CELPIP, PTE, TEF and TCF results to CLB or NCLC levels.

No dependencies. Works in Node and in the browser. This is the same scoring code that runs [CRS Gap](https://crsgap.com), where you can try it with a form.

**Not immigration advice, and not affiliated with the Government of Canada.** Rules change: check your score with the [official CRS tool on canada.ca](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score.html).

## Install

```sh
npm install express-entry-crs
```

## Use

```js
const { score, clb } = require('express-entry-crs');

const result = score({
  age: 29,
  education: 'bachelor',
  english: { test: 'ielts', listening: 8, reading: 7, writing: 7, speaking: 7 },
  canadianWork: 1,
  foreignWork: '3+'
});

result.total; // 482
result.parts; // { age: 110, education: 120, language: 124, work: 40, partner: 0, skills: 88, additional: 0 }

clb('ielts', 'listening', 8); // 9
```

## Profile fields

All fields are optional except `age`, `education` and a first language.

| Field | Values |
| --- | --- |
| `age` | Age in years |
| `education` | `none`, `secondary`, `one`, `two`, `bachelor`, `multiple`, `master`, `phd` |
| `english`, `french` | `{ test, listening, reading, writing, speaking }` with `test` one of `ielts`, `celpip`, `pte`, `tef`, `tcf`; or `{ test, clb: { listening, reading, writing, speaking } }` |
| `canadianWork` | Years of skilled work in Canada, 0 to 5 |
| `foreignWork` | `'1-2'` or `'3+'` years outside Canada |
| `highWageExperience` | Wage level of your Canadian work in a high-wage occupation: `'1.3'`, `'1.5'` or `'2.0'` |
| `jobOffer` | Wage level of a valid high-wage job offer: `'1.3'`, `'1.5'` or `'2.0'` |
| `canadianStudy` | `'1-2'` or `'3+'` years of study in Canada after high school |
| `tradeCertificate`, `sibling`, `nomination`, `partnered` | `true` or `false` |
| `partnerEducation`, `partnerLanguage`, `partnerCanadianWork` | Same formats as above, for a spouse or partner coming with you |

The result also has `workFrom` (`'offer'` or `'experience'`: job offer and Canadian work points are never added together) and `first` (which official language was counted first; the higher one wins).

## Tests

```sh
npm test
```

The tests include profiles checked against the official canada.ca CRS tool on 16 December 2026.

## Source

Points come from the CRS criteria and language test equivalency pages on canada.ca. Bug reports are welcome as GitHub issues.

## Licence

MIT
