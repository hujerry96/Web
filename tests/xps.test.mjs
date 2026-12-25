import test from 'node:test';
import assert from 'node:assert/strict';
import { profile, unitArea, componentCurve, background, fitModel, suggestPeak, reviewFit, guessPreset, demoC1s, PRESETS } from '../src/lib/xps.ts';
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
const comp = (id, center, fwhm, area, extra = {}) => ({ id, name: id, center, fwhm, area, fixCenter: false, fixFwhm: false, doublet: null, ...extra });
const model = (components, extra = {}) => ({ components, shape: 'product', mix: 30, fitMix: false, sameFwhm: false, fwhmMin: 0.4, fwhmMax: 4, maxShift: 0.8, ...extra });
const axis = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
const trap = (x, y) => y.reduce((s, v, i) => (i ? s + ((v + y[i - 1]) * (x[i] - x[i - 1])) / 2 : 0), 0);
const sum = (x, m) => m.components.map((c) => componentCurve(x, c, m.mix, m.shape)).reduce((a, b) => a.map((v, i) => v + b[i]));

test('profile has unit height and the stated FWHM for sum and pure shapes', () => {
  for (const shape of ['product', 'sum']) for (const mix of [0, 100]) { near(profile(0, mix, shape), 1, 1e-12); near(profile(0.5, mix, shape), 0.5, 1e-12); }
  near(profile(0.5, 40, 'sum'), 0.5, 1e-12);
});
test('area parameter equals the integrated area, singlet and doublet', () => {
  const x = axis(-60, 80, 0.01);
  for (const shape of ['product', 'sum']) near(trap(x, componentCurve(x, comp('a', 0, 1.2, 500), 30, shape)), 500, shape === 'sum' ? 3 : 1e-3, shape);
  near(trap(x, componentCurve(x, comp('a', 0, 1.2, 600, { doublet: { split: 5.7, ratio: 0.5, widthFactor: 1.4 } }), 30, 'product')), 600, 1e-3);
  near(unitArea(0, 'product'), Math.sqrt(Math.PI / (4 * Math.LN2)), 1e-9);
  // 與獨立的梯形積分比對（尾端用 u² 倒數修正）
  for (const mix of [30, 80]) { const u = axis(-40, 40, 0.001); near(unitArea(mix, 'product'), trap(u, u.map((v) => profile(v, mix, 'product'))), 1e-6, `mix ${mix}`); }
});
test('doublet partner has the fixed split and area ratio', () => {
  const x = axis(450, 475, 0.01);
  const y = componentCurve(x, comp('ti', 458.5, 1.1, 900, { doublet: { split: 5.7, ratio: 0.5, widthFactor: 1 } }), 0, 'sum');
  const i = (e) => x.findIndex((v) => Math.abs(v - e) < 0.004);
  near(y[i(464.2)] / y[i(458.5)], 0.5, 1e-3);
});
test('Shirley background recovers a known step proportional to cumulative area', () => {
  const x = axis(280, 294, 0.05);
  const net = componentCurve(x, comp('a', 286, 1.3, 1000), 0, 'sum');
  let cum = 0; const bg = net.map((v, i) => { if (i) cum += ((v + net[i - 1]) * 0.05) / 2; return 100 + 0.2 * cum; });
  const got = background(x, net.map((v, i) => v + bg[i]), 'shirley', 5);
  bg.forEach((v, i) => near(got[i], v, 0.5, `i=${i}`));
  near(got[0], 100, 0.5); near(got.at(-1), 300, 0.5);
});
test('linear background goes through both ends', () => {
  const x = axis(0, 10, 0.1); const got = background(x, x.map((v) => 5 + 2 * v), 'linear', 1);
  near(got[0], 5, 1e-9); near(got.at(-1), 25, 1e-9);
});
test('fit recovers three overlapping peaks from noise-free data', () => {
  const x = axis(281, 293, 0.05);
  const truth = model([comp('a', 284.8, 1.2, 1000), comp('b', 286.2, 1.4, 400), comp('c', 288.7, 1.3, 200)]);
  const start = model([comp('a', 284.6, 1.6, 700), comp('b', 286.5, 1.6, 300), comp('c', 288.3, 1.6, 100)]);
  const f = fitModel(x, sum(x, truth), start);
  f.model.components.forEach((c, i) => { const t = truth.components[i]; near(c.center, t.center, 1e-3); near(c.fwhm, t.fwhm, 2e-3); near(c.area, t.area, 1); });
  assert.ok(f.r2 > 0.999999);
  assert.deepEqual(f.atLimit, []);
});
test('fit recovers a doublet and the mixing parameter', () => {
  const x = axis(452, 470, 0.05), dbl = { split: 5.7, ratio: 0.5, widthFactor: 1 };
  const truth = model([comp('a', 458.6, 1.1, 1000, { doublet: dbl })], { mix: 45, shape: 'sum' });
  const f = fitModel(x, sum(x, truth), model([comp('a', 458.2, 1.5, 500, { doublet: dbl })], { mix: 20, shape: 'sum', fitMix: true }));
  near(f.model.components[0].center, 458.6, 1e-3); near(f.model.components[0].area, 1000, 1); near(f.model.mix, 45, 0.2);
});
test('fixed values stay fixed, limits are respected and reported', () => {
  const x = axis(281, 293, 0.05);
  const y = sum(x, model([comp('a', 286, 1.2, 1000)]));
  const f = fitModel(x, y, model([comp('a', 284.8, 1.5, 500, { fixFwhm: true })], { maxShift: 0.5 }));
  assert.equal(f.model.components[0].fwhm, 1.5); near(f.model.components[0].center, 285.3, 1e-9);
  assert.deepEqual(f.atLimit, ['a:center']);
  assert.ok(reviewFit(x, y, f).some((c) => c.id === 'limit-center'));
  assert.equal(f.errors.a.center, null);
});
test('shared FWHM keeps every free width equal', () => {
  const x = axis(281, 293, 0.05);
  const f = fitModel(x, sum(x, model([comp('a', 284.8, 1.2, 1000), comp('b', 286.4, 1.5, 500)])), model([comp('a', 284.8, 1, 700), comp('b', 286.4, 2, 300)], { sameFwhm: true }));
  assert.equal(f.model.components[0].fwhm, f.model.components[1].fwhm);
});
test('reported errors match the scatter over repeated noise', () => {
  const x = axis(281, 293, 0.1), truth = model([comp('a', 284.8, 1.3, 2000), comp('b', 286.6, 1.3, 700)]), clean = sum(x, truth);
  let s = 7; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const centers = [], areas = [], errC = [], errA = [];
  for (let i = 0; i < 80; i++) { const f = fitModel(x, clean.map((v) => v + 20 * gauss()), truth); centers.push(f.model.components[1].center); areas.push(f.model.components[1].area); errC.push(f.errors.b.center); errA.push(f.errors.b.area); }
  const sd = (v) => { const m = v.reduce((a, b) => a + b) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)); };
  const mean = (v) => v.reduce((a, b) => a + b) / v.length;
  near(mean(errC) / sd(centers), 1, 0.25, 'center'); near(mean(errA) / sd(areas), 1, 0.25, 'area');
});
test('demo data fits back to the values it was made from', () => {
  const { x, y } = demoC1s(); const bg = background(x, y, 'shirley');
  const net = y.map((v, i) => v - bg[i]);
  const f = fitModel(x, net, model(PRESETS[0].peaks.map((p, i) => comp(String(i), p.center, 1.4, 1000)), { fwhmMax: 3 }));
  const share = f.model.components.map((c) => c.area / f.model.components.reduce((s, q) => s + q.area, 0));
  [284.8, 286.3, 288.65].forEach((e, i) => near(f.model.components[i].center, e, 0.06));
  [9000, 3100, 1700].forEach((a, i) => near(share[i], a / 13800, 0.02));
  assert.ok(f.r2 > 0.995);
});
test('suggestPeak finds the missing component', () => {
  const x = axis(281, 293, 0.05), y = sum(x, model([comp('a', 284.8, 1.2, 1000), comp('b', 289, 1.2, 300)]));
  near(suggestPeak(x, y, model([comp('a', 284.8, 1.2, 1000)])).center, 289, 0.15);
});
test('presets: ratios follow degeneracy and region guess works', () => {
  for (const p of PRESETS) {
    const orbital = p.label.slice(-1);
    if (p.doublet) near(p.doublet.ratio, { p: 1 / 2, d: 2 / 3, f: 3 / 4 }[orbital], 1e-9, p.id); else assert.equal(orbital, 's');
    p.peaks.forEach((q) => assert.ok(q.center > p.range[0] && q.center < p.range[1], p.id));
    assert.equal(guessPreset(axis(p.range[0], p.range[1], 0.1))?.id, p.id);
  }
  assert.equal(guessPreset(axis(0, 1200, 1)), null);
});
