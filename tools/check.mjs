// Checks a pull request. usage: node tools/check.mjs file1 file2 ...
// It protects the original and points out things a person should look at. It does not replace reading the code.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const files = process.argv.slice(2);
let bad = 0;
const no = (f, m) => {
  bad++;
  console.log(`✗ ${f}: ${m}`);
};
const risky = [
  [/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\b/, 'talks to the network'],
  [/\beval\b|new Function|\bimport\s*\(/, 'runs code from text'],
  [/document\.cookie|localStorage|sessionStorage|indexedDB/, 'reads or stores visitor data'],
  [/<(script|link|img|iframe)[^>]+(src|href)=["']?(https?:)?\/\//i, 'loads something from another site'],
  [/geolocation|getUserMedia/, 'asks for location, camera or microphone'],
];
for (const f of files) {
  if (/^original\//.test(f))
    no(
      f,
      'the original does not change. To correct a place, add together/places/<district>-<place>.js with the same id',
    );
  if (/^(together\/places|community)\/list\.js$/.test(f)) no(f, 'this list is written automatically, leave it out');
  if (!existsSync(f)) continue;
  const size = statSync(f).size;
  if (size > 3e6) no(f, 'larger than 3 MB');
  if (!/^(together\/places|community)\//.test(f) || !/\.(js|mjs|html|svg|css)$/.test(f)) continue;
  if (/^together\/places\//.test(f) && !/^together\/places\/(_template|[a-z0-9-]+)\.js$/.test(f))
    no(f, 'use small letters, numbers and hyphens: jumla-sinja.js');
  const s = readFileSync(f, 'utf8');
  for (const [r, m] of risky) if (r.test(s)) no(f, m + '. If your idea needs it, say why in the pull request');
  if (/\.js$/.test(f))
    try {
      execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
    } catch (e) {
      no(f, 'has a typing mistake\n' + String(e.stderr).split('\n').slice(0, 4).join('\n'));
    }
}
console.log(bad ? `${bad} thing(s) to look at` : 'All good');
process.exit(bad ? 1 : 0);
