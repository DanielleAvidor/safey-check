// Fuzz: random answer sets, including invalid values, must never break the rules.
const test = require('node:test'), assert = require('node:assert/strict');
const { Q, score, spfRule, dmarcRule, normDomain } = require('../docs/score.js');
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(rnd() * a.length)];
function randomAnswers() {
  const A = {};
  for (const q of Q) {
    if (rnd() < 0.15) continue; // unanswered
    if (q.type === 'grid') { A.tfa = {}; q.rows.forEach(([r]) => { if (rnd() < 0.9) A.tfa[r] = pick([...q.o.map(o => o[0]), 'junk']); }); }
    else if (q.type === 'many') A[q.id] = q.o.filter(() => rnd() < 0.35).map(o => o[0]);
    else A[q.id] = rnd() < 0.05 ? 'junk' : pick(q.o)[0];
  }
  return A;
}
const N = 5000, runs = Array.from({ length: N }, randomAnswers);

test(`fuzz ${N}: score stays within 0 to 100`, () => runs.forEach(A => { const t = score(A).total; assert.ok(t >= 0 && t <= 100 && Number.isFinite(t)); }));
test(`fuzz ${N}: score plus fix gains is always 100`, () => runs.forEach(A => { const r = score(A); assert.ok(Math.abs(r.total + r.fixes.reduce((s, f) => s + f.gain, 0) - 100) < 1e-6); }));
test(`fuzz ${N}: every fix has steps and a positive gain`, () => runs.forEach(A => score(A).fixes.forEach(f => assert.ok(f.gain > 0 && f.steps.length >= 2 && f.t.length > 5))));
test(`fuzz ${N}: improving any one answer never lowers the score`, () => {
  const best = { tfa: 'y', incident: 'written', detect: 'alerts', admin: 'me', bkdata: 'tested', bkcode: 'auto', retain: 'rule', pay: 'prov', ai: 'code', dbcheck: 'yes' };
  runs.forEach(A => { const t0 = score(A).total;
    for (const [k, v] of Object.entries(best)) { const B = JSON.parse(JSON.stringify(A)); if (k === 'tfa') { B.tfa = {}; Q.find(q => q.id === 'tfa').rows.forEach(([r]) => B.tfa[r] = v); } else B[k] = v; assert.ok(score(B).total >= t0 - 1e-9, k); } });
});
test('fuzz: random SPF and DMARC strings never throw', () => {
  const parts = ['v=spf1', 'v=DMARC1', ';', ' ', 'p=', 'reject', 'none', '-all', '~all', '+all', 'all', 'include:x', '"', 'sp=quarantine', '\u05d0'];
  for (let i = 0; i < 3000; i++) { const s = Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => pick(parts)).join(pick(['', ' '])); const a = spfRule([s]), b = dmarcRule([s]); assert.ok(['pass', 'fail', 'info'].includes(a[0]) && ['pass', 'fail'].includes(b[0])); }
});
test('fuzz: random text never passes as a domain with markup or spaces', () => {
  const ch = 'ab.-:/<>" \u05d0'; for (let i = 0; i < 3000; i++) { const s = Array.from({ length: Math.floor(rnd() * 14) }, () => pick(ch)).join(''); const d = normDomain(s); if (d) assert.match(d, /^[a-z0-9.-]+$/); }
});
