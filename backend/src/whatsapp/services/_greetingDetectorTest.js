'use strict';

const { isGreeting, GREETING_WORDS } = require('./greetingDetector.js');

const cases = [
  // exact matches
  ['hi', true],
  ['hello', true],
  ['hey', true],
  ['good morning', true],
  ['good evening', true],
  ['start', true],
  ['namaste', true],
  // case insensitive
  ['HI', true],
  ['Hello', true],
  ['GOOD MORNING', true],
  // leading/trailing whitespace
  ['  hi  ', true],
  // substring matches (single-word greetings)
  ['hi there', true],
  ['hey how are you', true],
  // multi-word greetings should NOT substring match
  ['good morning friend', false],
  ['good evening everyone', false],
  // non-greetings
  ['kitchen renovation', false],
  ['how much does it cost', false],
  ['', false],
  [null, false],
];

let pass = true;
for (const [input, expected] of cases) {
  const result = isGreeting(input);
  const ok = result === expected;
  if (!ok) pass = false;
  console.log((ok ? 'PASS' : 'FAIL') + ' | isGreeting(' + JSON.stringify(input) + ') = ' + result + ' (expected ' + expected + ')');
}

console.log('');
console.log('GREETING_WORDS:', GREETING_WORDS);
console.log('');
console.log(pass ? 'All tests passed.' : 'SOME TESTS FAILED.');
process.exit(pass ? 0 : 1);
