// Browser test of the built site: opens it in a real Chromium on a phone-sized screen and goes through every part of the page.
// Usage: node tools/site_smoke.mjs <site-dir>  [--offline-dns]   or   node tools/site_smoke.mjs https://<live-address>/
// --offline-dns answers DNS-over-HTTPS from fixtures, for machines without internet; CI uses the real public DNS.
// SCREENSHOTS=<dir> saves a picture of each step.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const arg = process.argv[2], offline = process.argv.includes('--offline-dns'), shots = process.env.SCREENSHOTS;
let url = arg, server;
if (!/^https?:/.test(arg)) {
  const root = path.resolve(arg), types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff': 'font/woff' };
  server = http.createServer((req, res) => {
    const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.on('listening', r));
  url = `http://127.0.0.1:${server.address().port}/`;
}
const T = (...s) => ({ Status: 0, Answer: s.map(d => ({ type: 16, data: d })) });
const FIX = { 'github.com|A': { Status: 0, AD: false, Answer: [{ type: 1, data: '140.82.121.4' }] }, 'github.com|MX': { Status: 0, Answer: [{ type: 15, data: '1 aspmx.l.google.com.' }] },
  'github.com|TXT': T('"v=spf1 ip4:192.30.252.0/22 include:_spf.google.com ~all"'), '_dmarc.github.com|TXT': T('"v=DMARC1; p=reject; pct=100"'),
  'google._domainkey.github.com|TXT': T('"v=DKIM1; k=rsa; p=MIIBIjANBg"'), 'github.com|CAA': { Status: 0, Answer: [{ type: 257, data: '0 issue "digicert.com"' }] },
  'example.com|A': { Status: 0, Answer: [{ type: 1, data: '93.184.215.14' }] } };

const fails = [], ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {});
const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, locale: 'he-IL' });
const pg = await ctx.newPage(), errors = [];
pg.on('pageerror', e => errors.push(String(e)));
pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
if (offline) await pg.route(/cloudflare-dns\.com|dns\.google/, r => { const u = new URL(r.request().url()); r.fulfill({ contentType: 'application/dns-json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(FIX[u.searchParams.get('name') + '|' + u.searchParams.get('type')] || { Status: 0 }) }); });
const shot = async n => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await pg.screenshot({ path: path.join(shots, n + '.png'), fullPage: true }); } };
const txt = s => pg.locator(s).first().evaluate(e => (e.innerText ?? e.textContent).trim());
const n = s => pg.locator(s).count();

await pg.goto(url, { waitUntil: 'networkidle' });
await pg.evaluate(() => localStorage.clear()); await pg.reload({ waitUntil: 'networkidle' });
await shot('01-example');
ok(await txt('#dnum') === '45', 'example business opens with score 45');
ok(await n('.fix') === 7, 'example business lists 7 fixes');
ok((await txt('.fix .ft')).includes('לגבות'), 'first fix is the customer-data backup');
ok(await pg.evaluate(() => document.fonts.check('700 20px "Open Sans"')), 'Open Sans font loaded from the site itself');
for (const w of [360, 390, 820, 1280]) { await pg.setViewportSize({ width: w, height: 860 }); ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no sideways scroll at ${w}px`); }
await pg.setViewportSize({ width: 390, height: 860 });
await pg.click('.fix .donebtn');
ok(await n('.fix.done') === 1, 'marking a fix as done works');
ok((await txt('#after')).includes('84'), 'score after the next 3 fixes counts the done fix (45 + 12 done + 27 next = 84)');
await pg.click('#go');
ok(await txt('#dnum') === '0' && (await txt('#verdict')).includes('עוד לא'), 'starting fresh resets to 0');
const best = { build: 'ai', store: 'db', pay: 'prov', admin: 'me', ai: 'code', dbcheck: 'yes', bkcode: 'auto', bkdata: 'tested', retain: 'rule', incident: 'written', detect: 'alerts' };
for (const [k, v] of Object.entries(best)) await pg.click(`[data-q="${k}"][data-v="${v}"]`);
await pg.click('[data-q="data"][data-v="contact"]');
for (const r of ['email', 'code', 'host', 'pay', 'ai', 'social']) await pg.click(`[data-q="tfa"][data-r="${r}"][data-v="y"]`);
await shot('02-all-good');
ok(await txt('#dnum') === '100', 'best answers give 100');
ok((await txt('#prog')).includes('13 מתוך 13'), 'progress counts all 13 questions');
ok(await n('.you.y') === 6, 'comparison shows "yes" on all 6 topics');
ok((await txt('.allgood')).length > 0, 'no fixes left when everything is in place');
await pg.click('[data-q="data"][data-v="pass"]');
ok((await txt('.flag')).includes('מומחה'), 'storing passwords shows the expert-review warning');
await pg.click('[data-q="store"][data-v="plat"]');
ok(await n('#q-dbcheck.dis') === 1, 'database question switches off when data is in the platform');
await pg.click('[data-q="admin"][data-v="shared"]');
ok((await txt('.fix .ft')).includes('משתמש משלו'), 'shared admin password becomes the top fix');
await pg.reload({ waitUntil: 'networkidle' });
ok(await n('[data-q="admin"][data-v="shared"][aria-pressed="true"]') === 1, 'answers survive a reload (this browser only)');
await pg.click('#demo');
ok(await txt('#dnum') === '45', 'example button brings the example back');

ok(await pg.locator('#domain').isVisible(), 'live domain check is shown');
if (await pg.locator('#domain').isVisible()) {
  await pg.fill('#dom', 'https://www.github.com/about');
  await pg.click('#dform button[type=submit]');
  await pg.waitForSelector('#dres h3', { timeout: 20000 }).catch(() => {});
  await shot('03-domain');
  ok((await n('#dres h3')) === 1 && (await txt('#dres h3')).includes('github.com'), 'domain check answers for github.com');
  ok(await n('.ck') === 6, 'domain check shows 6 results');
  ok((await txt('#dsrc')).includes('DNS'), 'domain check names its source');
  await pg.fill('#dom', 'not a domain'); await pg.click('#dform button[type=submit]');
  ok((await txt('#dres')).includes('example.co.il'), 'bad input gets a hint, not a result');
}
ok(errors.length === 0, 'no errors in the browser console' + (errors.length ? ': ' + errors.join(' | ') : ''));
await b.close(); server?.close();
console.log(fails.length ? `\n${fails.length} failed` : '\nall passed');
process.exit(fails.length ? 1 : 0);
