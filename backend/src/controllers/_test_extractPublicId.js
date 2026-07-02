'use strict';

function extractPublicId(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)$/);
  if (!match) return null;
  const withoutExt = match[1].replace(/\.[^/.]+$/, '');
  return withoutExt || null;
}

const tests = [
  ['https://res.cloudinary.com/demo/image/upload/v1234/mm-interior/projects/abc123.jpg', 'mm-interior/projects/abc123'],
  ['https://res.cloudinary.com/demo/image/upload/mm-interior/projects/abc123.png',       'mm-interior/projects/abc123'],
  ['https://res.cloudinary.com/demo/image/upload/v1/mm-interior/projects/thumb.webp',    'mm-interior/projects/thumb'],
  [null,  null],
  ['',    null],
];

let pass = true;
for (const [url, expected] of tests) {
  const got = extractPublicId(url);
  const ok  = got === expected;
  if (!ok) pass = false;
  console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(got), '(expected', JSON.stringify(expected) + ')');
}
process.exit(pass ? 0 : 1);
