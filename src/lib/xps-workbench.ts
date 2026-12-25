// XPS 分峰擬合頁面的互動。計算在 xps.ts，讀檔在 spectrum-io.ts，這裡只管畫面與狀態。
import { background, componentCurve, demoC1s, fitModel, guessPreset, PRESETS, reviewFit, suggestPeak, unitArea, type BackgroundType, type Component, type FitResult, type Model, type Preset } from './xps';
import { cleanSeries, parseTable, readSpectrumFile, SpectrumReadError, type SpectrumRegion } from './spectrum-io';
import { INK, JOURNAL, lineChart, type Chart, type Series } from './line-chart';
import { chartPng, copyText, csvBlob, download, HandleLayer, safeName, track, type Handle } from './tool-client';

const root = document.getElementById('xps')!;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;
const input = (id: string) => $<HTMLInputElement>(id);
const select = (id: string) => $<HTMLSelectElement>(id);
const T = JSON.parse($('xps-copy').textContent!);

interface State {
  name: string; rawX: number[]; rawY: number[]; axis: 'binding' | 'kinetic'; hv: number; demo: boolean;
  shift: number; lo: number; hi: number; bg: BackgroundType; edge: number; preset: string; widthFactor: number;
  model: Model; fit: FitResult | null; history: string[];
}
const states: State[] = [];
let s: State;
let nextId = 1;
let chart: Chart;
let adding = false;
let frozenView: [number, number] | null = null, frozenY: [number, number] | null = null; // 拖曳中固定座標軸，圖才不會跟著跑
const layer = new HandleLayer($('plot'));
const fmt = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '');
const color = (i: number) => JOURNAL[i % JOURNAL.length];

const say = (text: string, error = false) => { $('msg').textContent = text; $('msg').classList.toggle('is-error', error); };

function newModel(): Model { return { components: [], shape: 'product', mix: 30, fitMix: false, sameFwhm: true, fwhmMin: 0.5, fwhmMax: 3.5, maxShift: 0.8 }; }

/** 校正後的束縛能（由小到大）與強度 */
let cache: { key: string; x: number[]; y: number[] } | null = null;
function data() {
  const key = `${states.indexOf(s)}|${s.shift}|${s.axis}|${s.hv}`;
  if (cache?.key !== key) {
    const x = s.rawX.map((v) => (s.axis === 'kinetic' ? s.hv - v : v) + s.shift);
    cache = { key, ...cleanSeries(x, s.rawY) };
  }
  return cache;
}
function windowed() {
  const { x, y } = data(), idx = x.map((v, i) => (v >= s.lo - 1e-9 && v <= s.hi + 1e-9 ? i : -1)).filter((i) => i >= 0);
  const wx = idx.map((i) => x[i]), wy = idx.map((i) => y[i]);
  const bg = background(wx, wy, s.bg, s.edge);
  return { x: wx, y: wy, bg, net: wy.map((v, i) => v - bg[i]) };
}
const lerp = (xs: number[], ys: number[], v: number) => {
  let a = 0, b = xs.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (xs[m] <= v) a = m; else b = m; }
  return xs[b] === xs[a] ? ys[a] : ys[a] + ((ys[b] - ys[a]) * (v - xs[a])) / (xs[b] - xs[a]);
};
const makeComponent = (name: string, center: number, fwhm: number, area: number, doublet: Component['doublet'] = null): Component =>
  ({ id: `p${nextId++}`, name, center, fwhm, area, fixCenter: false, fixFwhm: false, doublet });

function remember() { s.history.push(JSON.stringify(s.model)); if (s.history.length > 60) s.history.shift(); }
function changed(rebuild = false) {
  if (s.fit) say(T.stale);
  s.fit = null;
  if (rebuild) buildRows();
  render();
}

// ── 載入 ─────────────────────────────────────────────────────
function addSpectra(regions: SpectrumRegion[], demo = false): string {
  const first = states.length;
  for (const r of regions) {
    // Excel 匯出常在強度後面附上背景與各峰；第一欄才是原始強度
    const col = r.columns[0];
    const { x } = cleanSeries(r.x, col.y);
    if (x.length < 5) continue;
    states.push({ name: r.name, rawX: r.x, rawY: col.y, axis: r.axis === 'kinetic' ? 'kinetic' : 'binding', hv: r.photonEnergy ?? 1486.6, demo, shift: 0, lo: x[0], hi: x[x.length - 1], bg: 'shirley', edge: 5, preset: '', widthFactor: 1, model: newModel(), fit: null, history: [] });
  }
  if (states.length === first) throw new SpectrumReadError('columns');
  select('spectrum').replaceChildren(...states.map((q, i) => new Option(q.name, String(i))));
  $('spectrum-wrap').hidden = states.length < 2;
  states.slice(first).forEach((q) => { s = q; cache = null; const d = data(); s.lo = d.x[0]; s.hi = d.x[d.x.length - 1]; });
  return show(first, true);
}
function show(i: number, fresh = false): string {
  s = states[i]; cache = null; select('spectrum').value = String(i);
  let note = '';
  if (fresh || (!s.preset && !s.model.components.length)) note = start(guessPreset(data().x));
  syncControls(); buildRows(); render();
  return note;
}
/** 套用能階的起始峰，位置依實際數據平移，再先擬合一次。回傳要顯示的提醒。 */
function start(p: Preset | null): string {
  const { x } = data();
  if (!p) { s.preset = ''; return x[x.length - 1] - x[0] > 80 ? T.survey : T.noPreset; }
  s.preset = p.id; s.fit = null; s.widthFactor = p.id === 'ti2p' ? 1.8 : 1;
  s.lo = Math.max(x[0], p.range[0] - 3); s.hi = Math.min(x[x.length - 1], p.range[1] + 3);
  if (x[x.length - 1] - x[0] <= 40 || s.hi - s.lo < 3) { s.lo = x[0]; s.hi = x[x.length - 1]; }
  const w = windowed(); if (w.x.length < 8) return T.few;
  let top = 0; const half = Math.max(1, Math.round(w.x.length / 100));
  const smooth = w.net.map((_, i) => { let t = 0, n = 0; for (let j = Math.max(0, i - half); j <= Math.min(w.net.length - 1, i + half); j++) { t += w.net[j]; n++; } return t / n; });
  smooth.forEach((v, i) => { if (v > smooth[top]) top = i; });
  const nearest = p.peaks.reduce((a, b) => (Math.abs(b.center - w.x[top]) < Math.abs(a.center - w.x[top]) ? b : a));
  const offset = w.x[top] - nearest.center;
  const move = Math.abs(offset) > 1 && Math.abs(offset) < 12 ? offset : 0;
  s.model.fwhmMax = Math.max(3.5, ...p.peaks.map((q) => (q.fwhm ?? 1.4) * 1.8));
  s.model.components = p.peaks.map((q) => {
    const center = q.center + move, fwhm = q.fwhm ?? 1.4;
    const height = Math.max(lerp(w.x, smooth, center), smooth[top] * 0.02);
    const doublet = p.doublet ? { ...p.doublet, widthFactor: s.widthFactor } : null;
    return makeComponent(q.name, center, fwhm, height * fwhm * unitArea(s.model.mix, s.model.shape) * (doublet ? 1 + doublet.ratio : 1), doublet);
  }).filter((q) => q.center > s.lo && q.center < s.hi);
  runFit(true);
  return [move ? T.shifted.replace('{d}', fmt(offset, 1)) : '', p.note ? T.notes[p.note] : ''].filter(Boolean).join(' ');
}

function runFit(quiet = false) {
  const w = windowed();
  if (!s.model.components.length) { if (!quiet) say(T.noPeaks, true); return; }
  if (w.x.length < s.model.components.length * 3 + 4) { say(T.few, true); return; }
  s.fit = fitModel(w.x, w.net, s.model);
  s.model = structuredClone(s.fit.model);
  if (!quiet) say(T.fitted);
}

// ── 峰的表格 ─────────────────────────────────────────────────
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...kids: (Node | string)[]): HTMLElementTagNameMap[K] { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }
function cell(cls: string, label: string, ...kids: Node[]) { const td = el('td', { className: cls }, ...kids); if (label) td.dataset.label = label; return td; }
function numberBox(value: number, digits: number, step: number, label: string, set: (v: number) => void) {
  const i = el('input', { type: 'number', value: fmt(value, digits) }); i.step = String(step); i.setAttribute('aria-label', label);
  i.addEventListener('change', () => { const v = Number(i.value); if (i.value.trim() === '' || !Number.isFinite(v)) { i.value = fmt(value, digits); return; } remember(); set(v); changed(true); });
  return i;
}
function buildRows() {
  const body = root.querySelector('#peaks tbody')!;
  const total = s.model.components.reduce((t, c) => t + c.area, 0) || 1;
  body.replaceChildren(...s.model.components.map((c, i) => {
    const err = s.fit?.errors[c.id], pm = (v: number | null | undefined, d = 2) => el('small', { textContent: v == null ? '' : `± ${v < 10 ** -d / 2 ? `<${(10 ** -d).toFixed(d)}` : fmt(v, d)}` });
    const name = el('input', { type: 'text', value: c.name, maxLength: 40 }); name.setAttribute('aria-label', T.cols.name);
    name.addEventListener('input', () => { c.name = name.value; const twin = s.fit?.model.components.find((q) => q.id === c.id); if (twin) twin.name = name.value; render(); });
    const lock = (key: 'fixCenter' | 'fixFwhm') => { const b = el('input', { type: 'checkbox', checked: c[key] }); b.addEventListener('change', () => { remember(); c[key] = b.checked; changed(true); }); return el('label', {}, b, T.fix); };
    const dbl = el('input', { type: 'checkbox', checked: !!c.doublet });
    dbl.addEventListener('change', () => { remember(); const p = PRESETS.find((q) => q.id === s.preset)?.doublet; c.doublet = dbl.checked ? { split: p?.split ?? 1, ratio: p?.ratio ?? 0.5, widthFactor: s.widthFactor } : null; changed(true); });
    const dcell = el('div', { className: 'doublet' }, el('label', { className: 'check' }, dbl));
    if (c.doublet) {
      const ratio = el('select', {}, new Option('2 : 1', '0.5'), new Option('3 : 2', String(2 / 3)), new Option('4 : 3', '0.75')); ratio.setAttribute('aria-label', T.ratio); ratio.value = String([0.5, 2 / 3, 0.75].reduce((a, b) => (Math.abs(b - c.doublet!.ratio) < Math.abs(a - c.doublet!.ratio) ? b : a)));
      ratio.addEventListener('change', () => { remember(); c.doublet!.ratio = Number(ratio.value); changed(); });
      dcell.append(numberBox(c.doublet.split, 2, 0.01, T.split, (v) => { c.doublet!.split = Math.max(0.05, v); }), ratio);
    }
    const gone = el('button', { type: 'button', className: 'remove', textContent: '×', title: T.remove }); gone.setAttribute('aria-label', `${T.remove} ${c.name}`);
    gone.addEventListener('click', () => { remember(); s.model.components.splice(i, 1); changed(true); });
    const sw = el('span', { className: 'swatch' }); sw.style.background = color(i);
    const tr = el('tr', {}, cell('', '', sw), cell('name', T.cols.name, name),
      cell('be', T.cols.be, el('div', { className: 'with-lock' }, numberBox(c.center, 2, 0.05, T.cols.be, (v) => { c.center = v; }), lock('fixCenter')), pm(err?.center)),
      cell('fw', T.cols.fwhm, el('div', { className: 'with-lock' }, numberBox(c.fwhm, 2, 0.05, T.cols.fwhm, (v) => { c.fwhm = Math.max(0.05, v); if (s.model.sameFwhm && !c.fixFwhm) s.model.components.forEach((q) => { if (!q.fixFwhm) q.fwhm = c.fwhm; }); }), lock('fixFwhm')), pm(err?.fwhm)),
      cell('num area', T.cols.area, document.createTextNode(Math.round(c.area).toLocaleString('en-US')), pm(err?.area, 0)), cell('num share', T.cols.share, document.createTextNode(`${fmt((c.area / total) * 100, 1)}%`)),
      cell('wide', T.cols.doublet, dcell), cell('gone', '', gone));
    return tr;
  }));
  input('undo').disabled = !s.history.length;
}
function syncControls() {
  const m = s.model;
  select('preset').value = s.preset; input('shift').value = String(Number(s.shift.toFixed(3))); select('bg').value = s.bg;
  input('lo').value = fmt(s.lo); input('hi').value = fmt(s.hi); select('shape').value = m.shape; input('mix').value = String(Number(m.mix.toFixed(1)));
  input('same').checked = m.sameFwhm; input('fitmix').checked = m.fitMix; input('wmin').value = String(m.fwhmMin); input('wmax').value = String(Number(m.fwhmMax.toFixed(2)));
  input('drift').value = String(m.maxShift); input('edge').value = String(s.edge); input('wf').value = String(s.widthFactor); select('axis').value = s.axis; input('hv').value = String(s.hv); $('hv-wrap').hidden = s.axis !== 'kinetic';
}

// ── 畫圖 ─────────────────────────────────────────────────────
function curves() {
  const w = windowed(), n = Math.max(400, Math.min(1200, w.x.length));
  const gx = Array.from({ length: n }, (_, i) => w.x[0] + ((w.x[w.x.length - 1] - w.x[0]) * i) / (n - 1));
  const gbg = gx.map((v) => lerp(w.x, w.bg, v));
  const parts = s.model.components.map((c) => componentCurve(gx, c, s.model.mix, s.model.shape));
  const atData = s.model.components.map((c) => componentCurve(w.x, c, s.model.mix, s.model.shape));
  const sum = (list: number[][], len: number) => Array.from({ length: len }, (_, i) => list.reduce((t, p) => t + p[i], 0));
  return { w, gx, gbg, parts, env: sum(parts, n).map((v, i) => v + gbg[i]), atData, envData: sum(atData, w.x.length).map((v, i) => v + w.bg[i]) };
}
function render() {
  const all = data(); if (all.x.length < 5) return;
  const full = [all.x[0], all.x[all.x.length - 1]], pad = (s.hi - s.lo) * 0.12;
  const view: [number, number] = frozenView ?? (input('crop').checked ? [Math.max(full[0], s.lo), Math.min(full[1], s.hi)] : [Math.max(full[0], s.lo - pad), Math.min(full[1], s.hi + pad)]);
  const vis = all.x.map((_, i) => i).filter((i) => all.x[i] >= view[0] - 1e-9 && all.x[i] <= view[1] + 1e-9);
  const k = curves(), ok = k.w.x.length > 3, has = ok && s.model.components.length > 0;
  const series: Series[] = [];
  if (has) k.parts.forEach((p, i) => series.push({ x: k.gx, y: p.map((v, j) => v + k.gbg[j]), fillTo: k.gbg, color: color(i), width: 0.9, name: s.model.components[i].name || `${T.newPeak} ${i + 1}` }));
  if (ok && s.bg !== 'none') series.push({ x: k.gx, y: k.gbg, color: '#6b6b6b', width: 0.8, dash: '3 2', name: 'Background' });
  series.unshift({ x: vis.map((i) => all.x[i]), y: vis.map((i) => all.y[i]), color: '#7a7a7a', points: true, name: 'Data' });
  if (has) series.push({ x: k.gx, y: k.env, color: INK, width: 1.1, name: 'Fit' });
  const [wmm, hmm] = select('size').value.split('x').map(Number);
  const size = Math.min(14, Math.max(6, Number(input('font').value) || 8));
  chart = lineChart({
    title: `XPS ${s.name}`, series, xLabel: 'Binding energy (eV)', yLabel: 'Intensity (a.u.)', widthMm: wmm, heightMm: hmm, fontSize: size, xRange: view, yRange: frozenY ?? undefined, reverseX: true, hideYNumbers: !input('numbers').checked,
    residual: has && input('residual').checked ? { x: k.w.x, y: k.w.y.map((v, i) => v - k.envData[i]), label: 'Residual' } : undefined, footnote: s.demo ? T.demoNote : undefined,
  });
  const handles: Handle[] = [
    { kind: 'edge', x: s.lo, color: '#5b6b86', label: T.edges.lo, move: (x) => { frozenView ??= view; frozenY ??= chart.yRange; s.lo = Math.min(x, s.hi - 1); input('lo').value = fmt(s.lo); changed(); }, done: () => { frozenView = null; frozenY = null; render(); } },
    { kind: 'edge', x: s.hi, color: '#5b6b86', label: T.edges.hi, move: (x) => { frozenView ??= view; frozenY ??= chart.yRange; s.hi = Math.max(x, s.lo + 1); input('hi').value = fmt(s.hi); changed(); }, done: () => { frozenView = null; frozenY = null; render(); } },
  ];
  if (has) s.model.components.forEach((c, i) => {
    const u = unitArea(s.model.mix, s.model.shape), main = c.area / (1 + (c.doublet?.ratio ?? 0)), base = lerp(k.w.x, k.w.bg, Math.min(s.hi, Math.max(s.lo, c.center)));
    handles.push({ kind: 'peak', x: c.center, y: base + main / (c.fwhm * u), color: color(i), label: c.name,
      move: (x, y) => { if (!layerStarted) { remember(); layerStarted = true; } frozenView ??= view; frozenY ??= chart.yRange; c.center = Math.min(s.hi, Math.max(s.lo, x)); c.area = Math.max(0, y - base) * c.fwhm * u * (1 + (c.doublet?.ratio ?? 0)); changed(true); },
      done: () => { frozenView = null; frozenY = null; layerStarted = false; render(); } });
  });
  layer.render(chart, handles);
  showResults(k.w);
}
let layerStarted = false;

function showResults(w: { x: number[]; net: number[] }) {
  const box = $('results'), f = s.fit; box.replaceChildren();
  $('checks').hidden = !f;
  if (!f) return;
  const item = (label: string, value: string) => { const d = el('span', { textContent: `${label} ` }); d.append(el('strong', { textContent: value })); box.append(d); };
  item(T.r2, f.r2.toFixed(4)); item(T.params, String(f.freeParameters)); if (s.model.fitMix) item('Lorentzian', `${fmt(s.model.mix, 0)}%`);
  const list = reviewFit(w.x, w.net, { ...f, model: s.model }), host = $('checks').lastElementChild!;
  const note = PRESETS.find((p) => p.id === s.preset)?.note;
  const lines = [...list.map((c) => T.checks[c.id].replace('{names}', c.names.join(T.fix === '固定' ? '、' : ', '))), ...(note ? [T.notes[note]] : [])];
  host.replaceChildren(lines.length ? el('ul', {}, ...lines.map((t) => el('li', { textContent: t }))) : el('p', { textContent: T.ok }));
}

// ── 匯出 ─────────────────────────────────────────────────────
const fileBase = () => safeName(`XPS-${s.name}`);
const names = () => s.model.components.map((c, i) => c.name || `Peak ${i + 1}`);
function resultRows() {
  const total = s.model.components.reduce((t, c) => t + c.area, 0) || 1;
  const p = (v: number | null | undefined, d: number) => (v == null ? '' : v.toFixed(d));
  return [['Component', 'Binding energy (eV)', '± (eV)', 'FWHM (eV)', '± (eV)', 'Area (counts·eV)', 'Area share (%)', 'Doublet split (eV)', 'Doublet area ratio'],
    ...s.model.components.map((c, i) => { const e = s.fit?.errors[c.id]; return [names()[i], c.center.toFixed(2), p(e?.center, 3), c.fwhm.toFixed(2), p(e?.fwhm, 3), c.area.toFixed(0), ((c.area / total) * 100).toFixed(1), c.doublet ? c.doublet.split.toFixed(2) : '', c.doublet ? `1:${c.doublet.ratio.toFixed(3)}` : '']; })];
}
function methodsText() {
  const m = s.model, level = PRESETS.find((p) => p.id === s.preset)?.label;
  const bg = { shirley: 'An iterative Shirley background', linear: 'A linear background', none: 'No background' }[s.bg];
  const doublets = [...new Set(m.components.filter((c) => c.doublet).map((c) => `${c.doublet!.split.toFixed(2)} eV with an area ratio of ${({ '0.500': '2:1', '0.667': '3:2', '0.750': '4:3' } as Record<string, string>)[c.doublet!.ratio.toFixed(3)] ?? `1:${c.doublet!.ratio.toFixed(3)}`}${c.doublet!.widthFactor !== 1 ? ` and a width factor of ${c.doublet!.widthFactor}` : ''}`))];
  const fixed = m.components.filter((c) => c.fixCenter || c.fixFwhm).map((c) => `${c.name} (${[c.fixCenter && 'position', c.fixFwhm && 'FWHM'].filter(Boolean).join(' and ')})`);
  const free = m.components.filter((c) => !c.fixFwhm).length;
  return [
    `${s.demo ? '[SIMULATED EXAMPLE DATA] ' : ''}${level ? `The ${level} spectrum was` : 'The XPS spectrum was'} fitted between ${s.lo.toFixed(1)} and ${s.hi.toFixed(1)} eV with the Hu Lab XPS peak fitting tool (https://hulab.pages.dev/en/tools/xps-peak-fitting/).`,
    `${bg} was subtracted${s.bg === 'none' ? '' : `, with end points averaged over ${s.edge} data points`}.`,
    `Components were described by Gaussian–Lorentzian ${m.shape === 'product' ? 'product' : 'sum'} functions with ${m.mix.toFixed(0)}% Lorentzian character${m.fitMix ? ' (refined)' : ''} and refined by unweighted nonlinear least squares.`,
    m.sameFwhm && free > 1 ? 'All components without a fixed width shared one FWHM.' : '', doublets.length ? `Spin–orbit doublets were constrained to a separation of ${doublets.join('; ')}.` : '', fixed.length ? `Fixed parameters: ${fixed.join(', ')}.` : '',
    s.shift ? `The binding-energy scale was shifted by ${s.shift > 0 ? '+' : '−'}${Math.abs(s.shift).toFixed(2)} eV [state the charge reference used].` : '[State the charge reference used.]',
    `Components: ${m.components.map((c, i) => `${names()[i]} at ${c.center.toFixed(2)} eV (FWHM ${c.fwhm.toFixed(2)} eV)`).join(', ')}${s.fit ? `; R² = ${s.fit.r2.toFixed(4)}` : ''}.`,
  ].filter(Boolean).join(' ');
}
const exported = () => { if (!s.demo) track('xps', 'export'); };

// ── 事件 ─────────────────────────────────────────────────────
async function openFiles(files: File[]) {
  const regions: SpectrumRegion[] = [], failed: string[] = [];
  for (const f of files) {
    try { const got = await readSpectrumFile(f.name, await f.arrayBuffer()); regions.push(...got.map((r) => ({ ...r, name: got.length > 1 && files.length > 1 ? `${f.name.replace(/\.[^.]+$/, '')} · ${r.name}` : r.name }))); }
    catch (e) { failed.push(`${f.name}：${T.errors[e instanceof SpectrumReadError ? e.issue : 'other']}`); }
  }
  if (regions.length) accept(regions, failed.join(' ')); else if (failed.length) say(failed.join(' '), true);
}
function accept(regions: SpectrumRegion[], extra = '') {
  if (states.length === 1 && states[0].demo) states.length = 0;
  const first = states.length;
  let note = '';
  try { note = addSpectra(regions); } catch (e) { say(T.errors[e instanceof SpectrumReadError ? e.issue : 'other'], true); if (!states.length) demo(); return; }
  say([T.loaded.replace('{n}', String(states.length - first)), note, extra].filter(Boolean).join(' '), !!extra);
  track('xps', 'load');
}
function demo() { const d = demoC1s(); states.length = 0; addSpectra([{ name: T.demoName, axis: 'binding', x: d.x, columns: [{ name: '', y: d.y }] }], true); say(T.demoMsg); }

input('files').addEventListener('change', () => { const f = [...(input('files').files ?? [])]; input('files').value = ''; if (f.length) openFiles(f); });
root.addEventListener('dragover', (e) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); root.classList.add('is-drop'); } });
root.addEventListener('dragleave', (e) => { if (!root.contains(e.relatedTarget as Node)) root.classList.remove('is-drop'); });
root.addEventListener('drop', (e) => { root.classList.remove('is-drop'); const f = [...(e.dataTransfer?.files ?? [])]; if (f.length) { e.preventDefault(); openFiles(f); } });
$('paste-open').addEventListener('click', () => { const b = $('paste-box'); b.hidden = !b.hidden; $('paste-open').setAttribute('aria-expanded', String(!b.hidden)); if (!b.hidden) $('paste').focus(); });
$('paste-use').addEventListener('click', () => {
  const text = $<HTMLTextAreaElement>('paste').value;
  try { accept([{ ...parseTable(text), name: `Pasted ${states.filter((q) => !q.demo).length + 1}`, axis: /kinetic/i.test(text) ? 'kinetic' : 'unknown' }]); $('paste-box').hidden = true; $('paste-open').setAttribute('aria-expanded', 'false'); }
  catch (e) { say(T.errors[e instanceof SpectrumReadError ? e.issue : 'other'], true); }
});
$('demo').addEventListener('click', demo);
select('spectrum').addEventListener('change', () => { const note = show(Number(select('spectrum').value)); say(note); });
select('preset').addEventListener('change', () => { remember(); const p = PRESETS.find((q) => q.id === select('preset').value) ?? null; if (p) { const note = start(p); say(note); } else s.preset = ''; syncControls(); buildRows(); render(); });
$('fit').addEventListener('click', () => { remember(); runFit(); syncControls(); buildRows(); render(); if (!s.demo) track('xps', 'fit'); });
$('undo').addEventListener('click', () => { const h = s.history.pop(); if (!h) return; s.model = JSON.parse(h); s.fit = null; syncControls(); buildRows(); render(); say(T.stale); });
function setShift(v: number) { const d = v - s.shift; s.shift = v; s.lo += d; s.hi += d; s.model.components.forEach((c) => { c.center += d; }); s.fit?.model.components.forEach((c) => { c.center += d; }); syncControls(); buildRows(); render(); }
input('shift').addEventListener('change', () => { const v = Number(input('shift').value); if (Number.isFinite(v)) setShift(v); });
$('calibrate').addEventListener('click', () => { if (!s.fit || !s.model.components.length) { say(T.calibNone, true); return; } setShift(s.shift + 284.8 - Math.min(...s.model.components.map((c) => c.center))); });
select('bg').addEventListener('change', () => { s.bg = select('bg').value as BackgroundType; changed(); });
for (const id of ['lo', 'hi'] as const) input(id).addEventListener('change', () => { const v = Number(input(id).value); if (Number.isFinite(v)) s[id] = v; if (s.lo > s.hi) [s.lo, s.hi] = [s.hi, s.lo]; const d = data(); s.lo = Math.max(s.lo, d.x[0]); s.hi = Math.min(s.hi, d.x[d.x.length - 1]); if (s.hi - s.lo < 1) { s.lo = d.x[0]; s.hi = d.x[d.x.length - 1]; } syncControls(); changed(); });
const modelInput = (id: string, set: (m: Model) => void) => $(id).addEventListener('change', () => { remember(); set(s.model); syncControls(); changed(true); });
const num = (id: string, lo: number, hi: number, fallback: number) => { const v = Number(input(id).value); return input(id).value.trim() !== '' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback; };
modelInput('shape', (m) => { m.shape = select('shape').value as Model['shape']; });
modelInput('mix', (m) => { m.mix = num('mix', 0, 100, m.mix); });
modelInput('same', (m) => { m.sameFwhm = input('same').checked; });
modelInput('fitmix', (m) => { m.fitMix = input('fitmix').checked; });
modelInput('wmin', (m) => { m.fwhmMin = num('wmin', 0.05, m.fwhmMax, m.fwhmMin); });
modelInput('wmax', (m) => { m.fwhmMax = num('wmax', m.fwhmMin, 30, m.fwhmMax); });
modelInput('drift', (m) => { m.maxShift = num('drift', 0, 20, m.maxShift); });
modelInput('wf', (m) => { s.widthFactor = num('wf', 0.5, 4, 1); m.components.forEach((c) => { if (c.doublet) c.doublet.widthFactor = s.widthFactor; }); });
input('edge').addEventListener('change', () => { s.edge = Math.round(num('edge', 1, 50, s.edge)); syncControls(); changed(); });
const axisChanged = () => { s.axis = select('axis').value as State['axis']; s.hv = num('hv', 10, 20000, s.hv); cache = null; const d = data(); s.lo = d.x[0]; s.hi = d.x[d.x.length - 1]; s.model.components = []; s.fit = null; s.preset = ''; const note = start(guessPreset(d.x)); syncControls(); buildRows(); render(); say(note); };
select('axis').addEventListener('change', axisChanged); input('hv').addEventListener('change', axisChanged);
$('add').addEventListener('click', () => { const w = windowed(); if (w.x.length < 5) return; remember(); const p = suggestPeak(w.x, w.net, s.model); const d = PRESETS.find((q) => q.id === s.preset)?.doublet; s.model.components.push(makeComponent(`${T.newPeak} ${s.model.components.length + 1}`, p.center, p.fwhm, p.area * (d ? 1 + d.ratio : 1), d ? { ...d, widthFactor: s.widthFactor } : null)); changed(true); });
const setAdding = (on: boolean) => { adding = on; $('add-click').setAttribute('aria-pressed', String(on)); $('plot').classList.toggle('is-adding', on); if (on) say(T.adding); };
$('add-click').addEventListener('click', () => setAdding(!adding));
$('plot').addEventListener('click', (e) => {
  if (!adding) return; const p = layer.point(e); if (!p) return; const w = windowed(); setAdding(false); remember();
  const x = Math.min(s.hi, Math.max(s.lo, p[0])), fwhm = s.model.components[0]?.fwhm ?? 1.4, d = PRESETS.find((q) => q.id === s.preset)?.doublet;
  const h = Math.max(p[1] - lerp(w.x, w.bg, x), Math.max(...w.net) * 0.02);
  s.model.components.push(makeComponent(`${T.newPeak} ${s.model.components.length + 1}`, x, fwhm, h * fwhm * unitArea(s.model.mix, s.model.shape) * (d ? 1 + d.ratio : 1), d ? { ...d, widthFactor: s.widthFactor } : null)); say(''); changed(true);
});
for (const id of ['size', 'font', 'residual', 'numbers', 'crop']) $(id).addEventListener('change', render);
$('png').addEventListener('click', async () => { try { download(await chartPng(chart, 600), `${fileBase()}.png`); exported(); } catch { say(T.exportFail, true); } });
$('svg').addEventListener('click', () => { download(new Blob([chart.svg], { type: 'image/svg+xml;charset=utf-8' }), `${fileBase()}.svg`); exported(); });
$('csv').addEventListener('click', () => {
  const k = curves(); const rows: (string | number)[][] = [['Binding energy (eV)', 'Data', 'Background', 'Fit', 'Residual', ...names().map((n) => `${n} (+ background)`)]];
  k.w.x.forEach((x, i) => rows.push([Number(x.toFixed(4)), k.w.y[i], ...[k.w.bg[i], k.envData[i], k.w.y[i] - k.envData[i], ...k.atData.map((p) => p[i] + k.w.bg[i])].map((v) => Number(v.toPrecision(8)))]));
  download(csvBlob(rows), `${fileBase()}.csv`); exported();
});
$('copy').addEventListener('click', async () => { say((await copyText(resultRows().map((r) => r.join('\t')).join('\n'))) ? T.copied : T.copyFail); exported(); });
$('methods').addEventListener('click', async () => { say((await copyText(methodsText())) ? T.copied : T.copyFail); });

// 手機上預設用單欄尺寸，圖上的字才看得清楚
if (window.innerWidth < 600) select('size').value = '84x72';
demo();
