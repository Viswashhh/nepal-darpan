// Finds every added place and every community version, and writes the two lists the site reads.
import { readdirSync, readFileSync, existsSync, writeFileSync, statSync } from 'node:fs';
const top = '/* Written by tools/build.mjs when the site is published. Do not edit. */\n';
const places = readdirSync('together/places')
  .filter((f) => /^[a-z0-9-]+\.js$/.test(f) && f !== 'list.js')
  .sort();
writeFileSync('together/places/list.js', top + 'window.TOGETHER=' + JSON.stringify(places) + ';\n');
const clean = (s, n) => String(s || '').slice(0, n);
const versions = [];
for (const d of readdirSync('community').sort()) {
  const at = 'community/' + d;
  if (d.startsWith('_') || !statSync(at).isDirectory()) continue;
  try {
    const v = JSON.parse(readFileSync(at + '/version.json', 'utf8'));
    const url = /^https:\/\//.test(v.url || '') ? v.url : existsSync(at + '/index.html') ? at + '/' : null;
    if (!v.name || !v.by || !url) throw Error('needs name, by, and an index.html or a url');
    versions.push({
      name: clean(v.name, 60),
      by: clean(v.by, 40),
      about: clean(v.about, 240),
      url,
      preview: existsSync(at + '/preview.jpg') ? at + '/preview.jpg' : '',
    });
  } catch (e) {
    console.log('skipped ' + d + ': ' + e.message);
  }
}
writeFileSync('community/list.js', top + 'window.VERSIONS=' + JSON.stringify(versions, null, 1) + ';\n');
console.log(places.length + ' added places, ' + versions.length + ' community versions');
