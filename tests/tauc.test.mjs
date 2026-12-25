import test from 'node:test';
import assert from 'node:assert/strict';
import { HC, EXPONENT, toAbsorption, taucCurve, autoRange, fitTauc, linearFit, findMaxima } from '../src/lib/tauc.ts';
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
const wl = Array.from({ length: 601 }, (_, i) => 200 + i);
// 理想吸收：(αhν)^n = B (hν − Eg)
const ideal = (eg, n, base = 0) => wl.map((w) => { const e = HC / w; return Math.max(e - eg, 0) ** (1 / n) / e + base; });

test('unit conversion', () => {
  near(toAbsorption([10], 'T')[0], 1, 1e-12); near(toAbsorption([0.1], 'T', true)[0], 1, 1e-12);
  assert.ok(Number.isNaN(toAbsorption([0.01], 'T')[0]));
  near(toAbsorption([50], 'R')[0], 0.25, 1e-12);
  assert.deepEqual(toAbsorption([0.7], 'abs'), [0.7]);
});
test('every transition type returns the band gap used to make the data', () => {
  for (const [name, n] of Object.entries(EXPONENT)) for (const eg of [2.4, 3.2]) {
    const c = taucCurve(wl, ideal(eg, n), name);
    const r = autoRange(c); assert.ok(r, name);
    near(fitTauc(c, r).eg, eg, 0.01, `${name} ${eg}`);
  }
});
test('thickness changes alpha, not the band gap', () => {
  const a = taucCurve(wl, ideal(3.2, 2), 'direct'), b = taucCurve(wl, ideal(3.2, 2), 'direct', 0.5);
  near(b.alpha.at(-1) / a.alpha.at(-1), 2.302585 / 0.5e-4, 1e-3);
  near(fitTauc(a, [3.4, 3.9]).eg, fitTauc(b, [3.4, 3.9]).eg, 1e-9);
});
test('baseline intersection removes the bias from sub-gap absorption', () => {
  const c = taucCurve(wl, ideal(3.2, 0.5, 0.15), 'indirect');
  const plain = fitTauc(c, [3.7, 4.1]), corrected = fitTauc(c, [3.7, 4.1], [2.2, 3.0]);
  assert.ok(Math.abs(corrected.eg - 3.2) < Math.abs(plain.eg - 3.2));
  assert.ok(corrected.baseline);
});
test('intercept error uses the covariance and matches repeated noise', () => {
  let s = 11; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const g = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const e = Array.from({ length: 40 }, (_, i) => 3.4 + i * 0.01); const eg = [], err = [];
  for (let i = 0; i < 300; i++) { const y = e.map((v) => 10 * (v - 3.2) + 0.1 * g()); const r = fitTauc({ e, y, alpha: y }, [3.39, 3.8]); eg.push(r.eg); err.push(r.egErr); }
  const m = eg.reduce((a, b) => a + b) / eg.length, sd = Math.sqrt(eg.reduce((a, b) => a + (b - m) ** 2, 0) / (eg.length - 1));
  near(err.reduce((a, b) => a + b) / err.length / sd, 1, 0.12);
});
test('flat data gives no result instead of a made-up gap', () => {
  assert.equal(autoRange(taucCurve(wl, wl.map(() => 0), 'direct')), null);
  assert.equal(fitTauc(taucCurve(wl, wl.map(() => 0), 'direct'), [2, 3]), null);
  assert.equal(linearFit([1, 1], [1, 2]).slope, 0);
});
test('finds the absorption maximum but not noise', () => {
  const y = wl.map((w, i) => Math.exp(-(((w - 520) / 30) ** 2)) + 0.002 * Math.sin(i * 1.7));
  const p = findMaxima(wl, y); assert.equal(p.length, 1); near(p[0].x, 520, 3);
});

test('a saturating edge is read at the edge, not on the flat high-absorbance part', () => {
  const eg = 3.2, nm = Array.from({ length: 551 }, (_, i) => 250 + i);
  const y = nm.map((w) => { const e = HC / w, d = (e - eg) / 0.01, a = Math.sqrt(0.01 * (d > 50 ? d : Math.log1p(Math.exp(d)))) / e; return 1.35 * (1 - Math.exp(-3.8 * a)); });
  const c = taucCurve(nm, y, 'direct', null), r = autoRange(c);
  assert.ok(Math.abs(fitTauc(c, r).eg - eg) < 0.08, String(fitTauc(c, r).eg));
});
