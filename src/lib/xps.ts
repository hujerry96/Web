// XPS 分峰擬合：背景（線性／Shirley）、Gaussian–Lorentzian 峰形、自旋軌道雙峰、
// 有上下限的 Levenberg–Marquardt 最小平方。純函式，瀏覽器與測試共用。

export type BackgroundType = 'shirley' | 'linear' | 'none';
export type Shape = 'product' | 'sum';

/** 雙峰：一列就是一組，間距與面積比固定，不會被擬合拉壞。 */
export interface Doublet { split: number; ratio: number; widthFactor: number }
export interface Component {
  id: string;
  name: string;
  center: number;
  fwhm: number;
  area: number;
  fixCenter: boolean;
  fixFwhm: boolean;
  doublet: Doublet | null;
}
export interface Model {
  components: Component[];
  shape: Shape;
  /** Lorentzian 比例（%），所有峰共用 */
  mix: number;
  fitMix: boolean;
  sameFwhm: boolean;
  fwhmMin: number;
  fwhmMax: number;
  /** 每次擬合峰位最多移動多少（eV） */
  maxShift: number;
}

const LN2 = Math.LN2;
/** 高度為 1、u = (x − 中心) / FWHM 的峰形。product 與 CasaXPS 的 GL(m) 同式，sum 同 SGL(m)。 */
export function profile(u: number, mix: number, shape: Shape): number {
  const m = mix / 100;
  if (shape === 'product') return Math.exp(-4 * LN2 * (1 - m) * u * u) / (1 + 4 * m * u * u);
  return (1 - m) * Math.exp(-4 * LN2 * u * u) + m / (1 + 4 * u * u);
}
const areaCache = new Map<string, number>();
/** 單位高度、單位 FWHM 的面積。sum 有解析解，product 用數值積分（m = 100 時就是 Lorentzian）。 */
export function unitArea(mix: number, shape: Shape): number {
  const m = mix / 100;
  const gauss = Math.sqrt(Math.PI / (4 * LN2)), lorentz = Math.PI / 2;
  if (shape === 'sum') return (1 - m) * gauss + m * lorentz;
  if (m <= 0) return gauss;
  if (m >= 1) return lorentz;
  const key = m.toFixed(8);
  let a = areaCache.get(key);
  if (a === undefined) {
    // u = tan(t)/2 把無限區間變成有限，梯形法即可收斂到 1e-10
    const N = 4000; a = 0;
    for (let i = 1; i < N; i++) { const t = -Math.PI / 2 + (i * Math.PI) / N; const u = Math.tan(t) / 2; a += profile(u, mix, 'product') * (0.5 / Math.cos(t) ** 2); }
    a *= Math.PI / N;
    if (areaCache.size > 500) areaCache.clear();
    areaCache.set(key, a);
  }
  return a;
}

export function componentCurve(x: number[], c: Component, mix: number, shape: Shape): number[] {
  const k = unitArea(mix, shape);
  const main = c.doublet ? c.area / (1 + c.doublet.ratio) : c.area;
  const h = main / (c.fwhm * k);
  if (!c.doublet) return x.map((v) => h * profile((v - c.center) / c.fwhm, mix, shape));
  const w2 = c.fwhm * c.doublet.widthFactor;
  const h2 = (main * c.doublet.ratio) / (w2 * k);
  const c2 = c.center + c.doublet.split;
  return x.map((v) => h * profile((v - c.center) / c.fwhm, mix, shape) + h2 * profile((v - c2) / w2, mix, shape));
}

/** 背景。x 需由小到大（束縛能）。edge = 兩端各取幾點平均當端點。 */
export function background(x: number[], y: number[], type: BackgroundType, edge = 5): number[] {
  const n = y.length;
  if (type === 'none' || n < 3) return y.map(() => 0);
  const k = Math.max(1, Math.min(edge, Math.floor(n / 4)));
  const mean = (a: number, b: number) => { let s = 0; for (let i = a; i < b; i++) s += y[i]; return s / (b - a); };
  const low = mean(0, k), high = mean(n - k, n);
  const linear = x.map((v) => low + ((high - low) * (v - x[0])) / (x[n - 1] - x[0]));
  if (type === 'linear') return linear;
  // Shirley：每一點的背景正比於它低束縛能側的峰面積
  let bg = linear;
  for (let iter = 0; iter < 200; iter++) {
    const cum = new Array<number>(n).fill(0);
    for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + ((y[i] - bg[i] + y[i - 1] - bg[i - 1]) * (x[i] - x[i - 1])) / 2;
    const total = cum[n - 1];
    if (!(Math.abs(total) > 0)) break;
    const next = cum.map((v) => low + ((high - low) * v) / total);
    let diff = 0, scale = Math.abs(high - low) || 1;
    for (let i = 0; i < n; i++) diff = Math.max(diff, Math.abs(next[i] - bg[i]));
    bg = next;
    if (diff / scale < 1e-7) break;
  }
  return bg.every(Number.isFinite) ? bg : linear;
}

export interface FitResult {
  model: Model;
  /** 標準誤差（只反映擬合，不含背景與模型選擇）；固定或算不出來時為 null */
  errors: Record<string, { center: number | null; fwhm: number | null; area: number | null }>;
  r2: number;
  iterations: number;
  freeParameters: number;
  atLimit: string[];
}

interface Slot { get: () => number; lo: number; hi: number; scale: number; key: string }

/** 解對稱正定系統；奇異時回傳 null。同時可回傳反矩陣供誤差估計。 */
function solve(a: number[][], b: number[]): number[] | null {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r;
    if (!(Math.abs(m[p][i]) > 1e-300)) return null;
    [m[i], m[p]] = [m[p], m[i]];
    for (let r = i + 1; r < n; r++) { const f = m[r][i] / m[i][i]; if (f) for (let c = i; c <= n; c++) m[r][c] -= f * m[i][c]; }
  }
  const out = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = m[i][n]; for (let c = i + 1; c < n; c++) s -= m[i][c] * out[c]; out[i] = s / m[i][i]; }
  return out.every(Number.isFinite) ? out : null;
}

/** 對扣除背景後的訊號做最小平方。固定的參數不動，其餘都有上下限。 */
export function fitModel(x: number[], net: number[], start: Model, maxIter = 200): FitResult {
  const model: Model = structuredClone(start);
  const comps = model.components;
  const n = x.length;
  const span = Math.max(...net) - Math.min(...net) || 1;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  for (const c of comps) if (!c.fixFwhm) c.fwhm = clamp(c.fwhm, model.fwhmMin, model.fwhmMax);

  const slots: Slot[] = [];
  const setters: ((v: number) => void)[] = [];
  const add = (key: string, get: () => number, set: (v: number) => void, lo: number, hi: number, scale: number) => { slots.push({ key, get, lo, hi, scale }); setters.push(set); };
  // 共用峰寬：沒被固定的峰一起變動
  const free = comps.filter((c) => !c.fixFwhm);
  if (model.sameFwhm && free.length) {
    const w = clamp(free.reduce((s, c) => s + c.fwhm, 0) / free.length, model.fwhmMin, model.fwhmMax);
    free.forEach((c) => { c.fwhm = w; });
    add('*:fwhm', () => free[0].fwhm, (v) => free.forEach((c) => { c.fwhm = v; }), model.fwhmMin, model.fwhmMax, 1);
  }
  for (const c of comps) {
    if (!c.fixCenter) add(`${c.id}:center`, () => c.center, (v) => { c.center = v; }, Math.max(x[0], c.center - model.maxShift), Math.min(x[n - 1], c.center + model.maxShift), 1);
    if (!c.fixFwhm && !model.sameFwhm) add(`${c.id}:fwhm`, () => c.fwhm, (v) => { c.fwhm = v; }, model.fwhmMin, model.fwhmMax, 1);
    c.area = Math.max(c.area, span * 1e-3);
    add(`${c.id}:area`, () => c.area, (v) => { c.area = v; }, 0, Infinity, span);
  }
  if (model.fitMix) add('*:mix', () => model.mix, (v) => { model.mix = v; }, 0, 100, 50);

  const residual = () => {
    const r = net.slice();
    for (const c of comps) { const y = componentCurve(x, c, model.mix, model.shape); for (let i = 0; i < n; i++) r[i] -= y[i]; }
    return r;
  };
  const sumSq = (r: number[]) => r.reduce((s, v) => s + v * v, 0);
  const k = slots.length;
  const jacobian = (r0: number[]) => slots.map((s, j) => {
    const v = s.get();
    let h = 1e-5 * s.scale;
    if (v + h > s.hi) h = -h;
    setters[j](v + h);
    const r = residual();
    setters[j](v);
    return r.map((q, i) => ((r0[i] - q) / h) * s.scale);   // d(model)/dp，已乘上尺度
  });
  const normal = (J: number[][]) => J.map((a) => J.map((b) => a.reduce((s, v, i) => s + v * b[i], 0)));

  let r = residual(), ss = sumSq(r), lambda = 1e-3, iter = 0;
  for (; iter < maxIter && k > 0; iter++) {
    const J = jacobian(r);
    const A = normal(J), g = J.map((a) => a.reduce((s, v, i) => s + v * r[i], 0));
    const maxDiag = Math.max(...A.map((row, i) => row[i])) || 1;
    // 已貼在邊界且還想往外走的參數，這一步先不動，其他參數才走得到最佳解
    const active = slots.map((s, j) => { const v = s.get(); return !((v <= s.lo && g[j] < 0) || (v >= s.hi && g[j] > 0)); });
    const idx = active.map((a, j) => (a ? j : -1)).filter((j) => j >= 0);
    if (!idx.length) break;
    let improved = false, done = false;
    for (let tries = 0; tries < 14; tries++) {
      const step = solve(idx.map((i) => idx.map((j) => A[i][j] + (i === j ? lambda * Math.max(A[i][i], maxDiag * 1e-12) : 0))), idx.map((i) => g[i]));
      if (!step) { lambda *= 10; continue; }
      const old = slots.map((s) => s.get());
      idx.forEach((j, q) => setters[j](clamp(old[j] + step[q] * slots[j].scale, slots[j].lo, slots[j].hi)));
      const r1 = residual(), s1 = sumSq(r1);
      if (s1 < ss) {
        done = (ss - s1) / (ss || 1) < 1e-10;
        r = r1; ss = s1; lambda = Math.max(lambda / 8, 1e-12); improved = true;
        break;
      }
      old.forEach((v, j) => setters[j](v));
      lambda *= 8;
    }
    if (!improved || done) break;
  }

  // 誤差：殘差變異數 × (JᵀJ)⁻¹，只算沒有貼在邊界的參數
  const errors: FitResult['errors'] = Object.fromEntries(comps.map((c) => [c.id, { center: null, fwhm: null, area: null }]));
  const atLimit = slots.filter((s) => { const v = s.get(); const tol = 1e-6 * s.scale; return v <= s.lo + tol || v >= s.hi - tol; }).map((s) => s.key);
  const inner = slots.map((s, j) => (atLimit.includes(s.key) ? -1 : j)).filter((j) => j >= 0);
  if (inner.length && n > k) {
    const J = jacobian(r);
    const A = normal(J), s2 = ss / (n - k);
    inner.forEach((j, q) => {
      const col = solve(inner.map((i) => inner.map((l) => A[i][l])), inner.map((_, i) => (i === q ? 1 : 0)));
      if (!col || !(col[q] > 0)) return;
      const err = Math.sqrt(col[q] * s2) * slots[j].scale;
      const [id, field] = slots[j].key.split(':') as [string, 'center' | 'fwhm' | 'area'];
      if (id === '*') { if (field === 'fwhm') free.forEach((c) => { errors[c.id].fwhm = err; }); }
      else errors[id][field] = err;
    });
  }
  const mean = net.reduce((s, v) => s + v, 0) / n;
  const tot = net.reduce((s, v) => s + (v - mean) ** 2, 0);
  return { model, errors, r2: tot ? 1 - ss / tot : 0, iterations: iter, freeParameters: k, atLimit };
}

/** 在殘差最大的位置加一個峰，當作新的起始值。 */
export function suggestPeak(x: number[], net: number[], model: Model): { center: number; area: number; fwhm: number } {
  const r = net.slice();
  for (const c of model.components) componentCurve(x, c, model.mix, model.shape).forEach((v, i) => { r[i] -= v; });
  const n = r.length, half = Math.max(1, Math.round(n / 80));
  let best = Math.floor(n / 2), top = -Infinity;
  for (let i = half; i < n - half; i++) { let s = 0; for (let j = i - half; j <= i + half; j++) s += r[j]; if (s > top) { top = s; best = i; } }
  const fwhm = Math.min(model.fwhmMax, Math.max(model.fwhmMin, model.components.length ? model.components[0].fwhm : 1.4));
  return { center: x[best], fwhm, area: Math.max(top / (2 * half + 1), 0) * fwhm * unitArea(model.mix, model.shape) };
}

export type CheckId = 'limit-center' | 'limit-fwhm' | 'close' | 'tiny' | 'many' | 'wide' | 'narrow-range' | 'coarse' | 'poor' | 'doublet-out';
export interface Check { id: CheckId; names: string[] }
/** 投稿前自查：列出審稿人常會追問的情況。只提示，不擋。 */
export function reviewFit(x: number[], net: number[], fit: FitResult): Check[] {
  const { model } = fit, out: Check[] = [];
  const comps = model.components;
  const push = (id: CheckId, names: string[] = []) => { if (names.length) out.push({ id, names }); };
  push('limit-center', comps.filter((c) => fit.atLimit.includes(`${c.id}:center`)).map((c) => c.name));
  push('limit-fwhm', comps.filter((c) => !c.fixFwhm && (fit.atLimit.includes(`${c.id}:fwhm`) || (model.sameFwhm && fit.atLimit.includes('*:fwhm')))).map((c) => c.name));
  const sorted = [...comps].sort((a, b) => a.center - b.center);
  sorted.forEach((c, i) => { const b = sorted[i + 1]; if (b && b.center - c.center < 0.35 * Math.min(c.fwhm, b.fwhm)) out.push({ id: 'close', names: [c.name, b.name] }); });
  const total = comps.reduce((s, c) => s + c.area, 0) || 1;
  push('tiny', comps.filter((c) => c.area / total < 0.02).map((c) => c.name));
  const widths = comps.map((c) => c.fwhm);
  if (comps.length > 1 && Math.max(...widths) > 1.6 * Math.min(...widths)) out.push({ id: 'wide', names: [sorted.reduce((a, b) => (b.fwhm > a.fwhm ? b : a)).name, sorted.reduce((a, b) => (b.fwhm < a.fwhm ? b : a)).name] });
  if (comps.length > 6) out.push({ id: 'many', names: [String(comps.length)] });
  const step = (x[x.length - 1] - x[0]) / (x.length - 1);
  if (step > Math.min(...widths) / 6) out.push({ id: 'coarse', names: [step.toFixed(2)] });
  push('narrow-range', comps.filter((c) => c.center - x[0] < c.fwhm || x[x.length - 1] - c.center < c.fwhm).map((c) => c.name));
  push('doublet-out', comps.filter((c) => c.doublet && c.center + c.doublet.split > x[x.length - 1]).map((c) => c.name));
  if (fit.r2 < 0.98) out.push({ id: 'poor', names: [fit.r2.toFixed(3)] });
  return out;
}

// ── 起始值 ───────────────────────────────────────────────────
// 間距為常見參考值，化學態不同會略有差異，介面上都能改。
// 面積比由電子數決定：p 1:2、d 2:3、f 3:4。
export interface Preset { id: string; label: string; range: [number, number]; peaks: { name: string; center: number; fwhm?: number }[]; doublet?: Doublet; note?: 'satellite' | 'oxide-shape' }
const d = (split: number, ratio: number): Doublet => ({ split, ratio, widthFactor: 1 });
const P = 1 / 2, D = 2 / 3, F = 3 / 4;
export const PRESETS: Preset[] = [
  { id: 'c1s', label: 'C 1s', range: [280, 294], peaks: [{ name: 'C–C / C–H', center: 284.8 }, { name: 'C–O', center: 286.3 }, { name: 'O–C=O', center: 288.6 }] },
  { id: 'o1s', label: 'O 1s', range: [525, 540], peaks: [{ name: 'Metal oxide', center: 530.0 }, { name: 'C–O / C=O / OH', center: 531.7 }] },
  { id: 'n1s', label: 'N 1s', range: [394, 410], peaks: [{ name: 'Pyridinic N', center: 398.5 }, { name: 'Pyrrolic N', center: 400.2 }, { name: 'Graphitic N', center: 401.3 }] },
  { id: 'si2p', label: 'Si 2p', range: [96, 108], peaks: [{ name: 'Si⁰', center: 99.4 }, { name: 'SiO₂', center: 103.4 }], doublet: d(0.6, P) },
  { id: 'p2p', label: 'P 2p', range: [126, 140], peaks: [{ name: 'Phosphate', center: 133.5 }], doublet: d(0.87, P) },
  { id: 's2p', label: 'S 2p', range: [158, 174], peaks: [{ name: 'Sulfide', center: 162.0 }, { name: 'Sulfate', center: 168.8 }], doublet: d(1.16, P) },
  { id: 'cl2p', label: 'Cl 2p', range: [194, 206], peaks: [{ name: 'Chloride', center: 198.5 }], doublet: d(1.6, P) },
  { id: 'ti2p', label: 'Ti 2p', range: [452, 470], peaks: [{ name: 'Ti⁴⁺ (TiO₂)', center: 458.5 }], doublet: d(5.7, P), note: 'oxide-shape' },
  { id: 'fe2p', label: 'Fe 2p', range: [702, 740], peaks: [{ name: 'Fe oxide', center: 710.8, fwhm: 3 }], doublet: d(13.6, P), note: 'satellite' },
  { id: 'co2p', label: 'Co 2p', range: [772, 812], peaks: [{ name: 'Co oxide', center: 780.0, fwhm: 2.5 }], doublet: d(15.0, P), note: 'satellite' },
  { id: 'ni2p', label: 'Ni 2p', range: [848, 890], peaks: [{ name: 'Ni²⁺', center: 855.0, fwhm: 2.5 }], doublet: d(17.3, P), note: 'satellite' },
  { id: 'cu2p', label: 'Cu 2p', range: [926, 968], peaks: [{ name: 'Cu⁰ / Cu⁺', center: 932.6 }], doublet: d(19.75, P), note: 'satellite' },
  { id: 'zn2p', label: 'Zn 2p', range: [1015, 1052], peaks: [{ name: 'Zn²⁺', center: 1021.8 }], doublet: d(23.0, P) },
  { id: 'zr3d', label: 'Zr 3d', range: [176, 190], peaks: [{ name: 'Zr⁴⁺', center: 182.2 }], doublet: d(2.4, D) },
  { id: 'mo3d', label: 'Mo 3d', range: [224, 240], peaks: [{ name: 'Mo⁴⁺', center: 229.3 }, { name: 'Mo⁶⁺', center: 232.6 }], doublet: d(3.13, D) },
  { id: 'ag3d', label: 'Ag 3d', range: [362, 380], peaks: [{ name: 'Ag⁰', center: 368.2 }], doublet: d(6.0, D) },
  { id: 'in3d', label: 'In 3d', range: [438, 458], peaks: [{ name: 'In³⁺', center: 444.6 }], doublet: d(7.5, D) },
  { id: 'sn3d', label: 'Sn 3d', range: [480, 500], peaks: [{ name: 'Sn⁴⁺ / Sn²⁺', center: 486.6 }], doublet: d(8.4, D) },
  { id: 'w4f', label: 'W 4f', range: [28, 42], peaks: [{ name: 'W⁶⁺', center: 35.7 }], doublet: d(2.18, F) },
  { id: 'au4f', label: 'Au 4f', range: [80, 92], peaks: [{ name: 'Au⁰', center: 84.0 }], doublet: d(3.67, F) },
  { id: 'pb4f', label: 'Pb 4f', range: [132, 148], peaks: [{ name: 'Pb²⁺', center: 138.5 }], doublet: d(4.87, F) },
  { id: 'bi4f', label: 'Bi 4f', range: [154, 170], peaks: [{ name: 'Bi³⁺', center: 159.0 }], doublet: d(5.31, F) },
];

/** 依橫軸範圍猜是哪個能階：預設峰位都落在資料範圍內，且範圍中心最接近。 */
export function guessPreset(x: number[]): Preset | null {
  const lo = Math.min(...x), hi = Math.max(...x);
  if (hi - lo > 80) return null;                    // 全譜不猜
  const inside = PRESETS.filter((p) => p.peaks.some((q) => q.center > lo + 0.5 && q.center < hi - 0.5));
  const mid = (lo + hi) / 2;
  return inside.sort((a, b) => Math.abs((a.range[0] + a.range[1]) / 2 - mid) - Math.abs((b.range[0] + b.range[1]) / 2 - mid))[0] ?? null;
}

/** 示範數據：固定種子的模擬 C 1s，頁面上會標明是模擬。 */
export function demoC1s(): { x: number[]; y: number[] } {
  let s = 20261226;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const x = Array.from({ length: 281 }, (_, i) => Number((280 + i * 0.05).toFixed(2)));
  const parts = ([[284.8, 9000, 1.25], [286.3, 3100, 1.35], [288.65, 1700, 1.35]] as const).map(([center, area, fwhm], i) => componentCurve(x, { id: String(i), name: '', center, area, fwhm, fixCenter: false, fixFwhm: false, doublet: null }, 30, 'product'));
  const net = x.map((_, i) => parts.reduce((t, p) => t + p[i], 0));
  let cum = 0;
  const y = net.map((v, i) => { if (i) cum += (v + net[i - 1]) * 0.025; const clean = 1450 + v + cum * 0.045; return Math.round(clean + gauss() * Math.sqrt(clean)); });
  return { x, y };
}
