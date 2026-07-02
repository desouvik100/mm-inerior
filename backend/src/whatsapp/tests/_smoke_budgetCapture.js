'use strict';

const { captureBudget, normaliseDashes, parseAmount } = require('../services/budgetCapture.js');

const tests = [
  // Menu index
  ['1', 'budget_1'],
  ['2', 'budget_2'],
  ['3', 'budget_3'],
  ['4', 'budget_4'],
  // Plain numbers — boundary values
  ['0', 'budget_1'],
  ['49999', 'budget_1'],
  ['50000', 'budget_2'],
  ['75000', 'budget_2'],
  ['99999', 'budget_2'],
  ['100000', 'budget_3'],
  ['200000', 'budget_3'],
  ['299999', 'budget_3'],
  ['300000', 'budget_4'],
  ['500000', 'budget_4'],
  // Comma-formatted numbers
  ['75,000', 'budget_2'],
  // Rs-prefixed
  ['\u20b990,000', 'budget_2'],
  ['\u20b950000', 'budget_2'],
  ['\u20b940,000', 'budget_1'],
  // Lakh expressions
  ['1 lakh', 'budget_3'],
  ['1.5l', 'budget_3'],
  ['2lac', 'budget_3'],
  ['above 3 lakh', 'budget_4'],
  ['1.5 lakh', 'budget_3'],
  ['2.5 lakh', 'budget_3'],
  // null for empty / unparseable
  ['', null],
  ['random text', null],
];

let passed = 0;
let failed = 0;

for (const [input, expected] of tests) {
  const result = captureBudget(input);
  const got = result ? result.id : null;
  const ok = got === expected;
  if (!ok) {
    console.error('FAIL: input=' + JSON.stringify(input) + ' => got=' + got + ' expected=' + expected);
    failed++;
  } else {
    console.log('PASS: input=' + JSON.stringify(input) + ' => ' + got);
    passed++;
  }
}

// Unicode dash normalisation tests
const dashVariants = ['\u2013', '\u2014', '\u2011', '\u2012'];
for (const dash of dashVariants) {
  const label = '\u20b950,000 ' + dash + ' \u20b91,00,000';
  const r = normaliseDashes(label);
  const stillHasBadDash = /[\u2013\u2014\u2011\u2012]/.test(r);
  if (stillHasBadDash) {
    console.error('FAIL: dash U+' + dash.codePointAt(0).toString(16).toUpperCase() + ' not normalised');
    failed++;
  } else {
    console.log('PASS: dash U+' + dash.codePointAt(0).toString(16).toUpperCase() + ' normalised to hyphen-minus');
    passed++;
  }
}

// captureBudget with en-dash in input label text should still match
const enDashInput = '\u20b950,000 \u2013 \u20b91,00,000';
const dashResult = captureBudget(enDashInput);
if (dashResult && dashResult.id === 'budget_2') {
  console.log('PASS: en-dash label input matched to budget_2');
  passed++;
} else {
  console.error('FAIL: en-dash label input should match budget_2, got ' + (dashResult ? dashResult.id : null));
  failed++;
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
