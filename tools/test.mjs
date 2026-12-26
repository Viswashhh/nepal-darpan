// Opens every place by day and by night in a real browser, and fails on errors or empty pictures.
// usage: npm test            all places
//        npm test -- rara    only the ones you name (pictures are kept in test-output/)
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import './build.mjs';

const only = process.argv.slice(2);
const server = await serve(0);
const site = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
let failed = 0;
let where = '';
const fail = (message) => {
  failed++;
  console.log(`✗ ${where}: ${message}`);
};
page.on('pageerror', (e) => fail(e.message));
page.on('console', (m) => m.type() === 'error' && !/net::ERR_FAILED/.test(m.text()) && fail(m.text()));
// Tests never touch the network. Anything that tries, other than the weather, is a failure.
await page.route('**/*', (route) => {
  const url = route.request().url();
  if (url.startsWith(site) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
  if (!url.startsWith('https://api.open-meteo.com/')) fail(`asks for ${url}`);
  return route.abort();
});

async function scene(folder, query, name) {
  where = `${folder} ${name}`;
  await page.goto(`${site}/${folder}/?still=1&ft=64&wx=1,18,6,14&${query}`);
  try {
    await page.waitForFunction(() => typeof cur !== 'undefined' && cur && light > 0, null, { timeout: 30000 });
  } catch {
    return fail('did not start');
  }
  const shades = await page.evaluate(() => {
    const small = document.createElement('canvas');
    small.width = 48;
    small.height = 27;
    const pen = small.getContext('2d');
    pen.drawImage(cv, 0, 0, 48, 27);
    const d = pen.getImageData(0, 0, 48, 27).data;
    const seen = new Set();
    for (let i = 0; i < d.length; i += 4) seen.add(`${d[i] >> 3},${d[i + 1] >> 3},${d[i + 2] >> 3}`);
    return seen.size;
  });
  if (shades < 8) fail('the picture looks empty');
  if (only.length) {
    mkdirSync('test-output', { recursive: true });
    await page.screenshot({ path: `test-output/${name.replaceAll(' ', '-')}.png` });
  }
}

where = 'together';
await page.goto(`${site}/together/`);
await page.waitForFunction(() => typeof IDS !== 'undefined' && IDS.length > 0);
const all = await page.evaluate(() => IDS.map((id) => [id, !!PL[id].city]));
for (const name of only) if (!all.some(([id]) => id === name)) ((where = name), fail('no place with this id'));
let scenes = 0;
for (const [id, city] of all) {
  if (only.length && !only.includes(id)) continue;
  for (const [time, label] of [
    ['2026-12-26T10:30', 'day'],
    ['2026-12-26T19:00', 'night'],
  ]) {
    for (const mode of city ? ['d', 's'] : ['s']) {
      await scene(
        'together',
        `p=${id}&t=${time}&m=${mode}&u=.2`,
        `${id} ${label}${city ? (mode === 'd' ? ' drone' : ' street') : ''}`,
      );
      scenes++;
    }
  }
}
if (!only.length) {
  await scene('original', 'p=boudha&t=2026-12-26T10:30', 'boudha');
  await scene('together', 'try=_template.js&p=my-place&t=2026-12-26T10:30', 'template');
  const sandbox = {};
  new Function('window', readFileSync('community/list.js', 'utf8'))(sandbox);
  for (const v of [{ url: 'community/_starter/' }, ...sandbox.VERSIONS]) {
    if (/^https:/.test(v.url)) continue;
    where = v.url;
    await page.goto(`${site}/${v.url}`);
    await page.waitForTimeout(2000);
  }
  where = 'front page';
  await page.goto(`${site}/`);
  await page
    .waitForFunction(() => /^Right now/.test(document.querySelector('#cap').textContent), null, { timeout: 30000 })
    .catch(() => fail('the live view did not start'));
  await page.click('#here');
  await page.waitForSelector('#show iframe');
}
console.log(failed ? `${failed} problem(s)` : `${scenes} scenes and the front page are fine`);
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
