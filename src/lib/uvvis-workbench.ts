// UV-Vis 能隙頁面的互動。計算在 tauc.ts，讀檔在 spectrum-io.ts。
import { autoRange, findMaxima, fitTauc, HC, taucCurve, toAbsorption, type TaucCurve, type TaucResult, type Transition, type UvUnit } from './tauc';
import { cleanSeries, parseTable, readSpectrumFile, SpectrumReadError, type SpectrumRegion } from './spectrum-io';
import { INK, JOURNAL, lineChart, type Chart, type Series } from './line-chart';
import { chartPng, copyText, csvBlob, download, HandleLayer, safeName, track, type Handle } from './tool-client';

const root = document.getElementById('uv')!;
const $ = <E extends HTMLElement = HTMLElement>(id: string) => root.querySelector<E>(`#${id}`)!;
const input = (id: string) => $<HTMLInputElement>(id);
const select = (id: string) => $<HTMLSelectElement>(id);
const T = JSON.parse($('uv-copy').textContent!);

type Range = [number, number];
interface Sample { name: string; x: number[]; y: number[]; demo: boolean; unit: UvUnit; fraction: boolean; transition: Transition; thickness: number | null; range: Range | null; manual: boolean; baseline: Range | null }
const samples: Sample[] = [];
let s: Sample;
let taucChart: Chart, spectraChart: Chart;
let frozen: { x: Range; y: Range } | null = null;
const layer = new HandleLayer($('plot'));
const color = (i: number) => JOURNAL[i % JOURNAL.length];
const say = (text: string, error = false) => { $('msg').textContent = text; $('msg').classList.toggle('is-error', error); };

const curve = (q: Sample, transition = q.transition): TaucCurve => taucCurve(q.x, toAbsorption(q.y, q.unit, q.fraction), transition, q.unit === 'R' ? null : q.thickness);
const fit = (q: Sample): TaucResult | null => (q.range ? fitTauc(curve(q), q.range, q.baseline) : null);
const quick = (q: Sample, tr: Transition) => { const k = curve(q, tr), r = autoRange(k); return r ? fitTauc(k, r) : null; };
function setAuto(q: Sample) { q.range = autoRange(curve(q)); q.manual = false; if (q.baseline) q.baseline = defaultBaseline(q); }
/** 基線預設放在吸收邊下方較平的一段 */
function defaultBaseline(q: Sample): Range {
  const k = curve(q), lo = k.e[0], start = q.range?.[0] ?? (lo + k.e[k.e.length - 1]) / 2, plain = q.range ? fitTauc(k, q.range)?.eg ?? start : start;
  const end = Math.max(lo + 0.15, plain - 0.12), from = Math.max(lo, end - 0.6);
  return [from, end];
}

function guessUnit(y: number[]): { unit: UvUnit; fraction: boolean; note: boolean } {
  const v = y.filter(Number.isFinite), max = Math.max(...v);
  return max > 12 ? { unit: 'T', fraction: false, note: true } : { unit: 'abs', fraction: false, note: false };
}
function add(regions: SpectrumRegion[], demo = false): string {
  const first = samples.length; let note = '';
  for (const r of regions) r.columns.forEach((col, j) => {
    const d = cleanSeries(r.x, col.y); if (d.x.length < 10) return;
    const g = guessUnit(d.y); if (g.note) note = T.guessT;
    if (d.x[0] < 100 || d.x[d.x.length - 1] > 5000) note = T.notNm;
    const name = col.name && !/^(abs(orbance)?|a\.?u\.?|%?\s*[tr]|intensity|y)\b.*$/i.test(col.name) ? (regions.length > 1 ? `${r.name} · ${col.name}` : col.name) : r.columns.length > 1 ? `${r.name} ${j + 1}` : r.name;
    samples.push({ name: name.slice(0, 40), ...d, demo, unit: g.unit, fraction: g.fraction, transition: 'direct', thickness: null, range: null, manual: false, baseline: null });
  });
  if (samples.length === first) throw new SpectrumReadError('columns');
  samples.slice(first).forEach(setAuto);
  select('sample').replaceChildren(...samples.map((q, i) => new Option(q.name, String(i))));
  $('sample-wrap').hidden = samples.length < 2;
  show(first);
  return note;
}
function show(i: number) { s = samples[i]; select('sample').value = String(i); sync(); render(); }
function sync() {
  select('unit').value = s.unit; select('transition').value = s.transition; input('thickness').value = s.thickness ? String(s.thickness) : ''; input('thickness').disabled = s.unit === 'R';
  input('lo').value = s.range ? s.range[0].toFixed(2) : ''; input('hi').value = s.range ? s.range[1].toFixed(2) : ''; input('baseline').checked = !!s.baseline;
}

const powers: Record<Transition, string> = { direct: '2', indirect: '1/2', 'direct-forbidden': '2/3', 'indirect-forbidden': '1/3' };
function figureSize() { const [w, h] = select('size').value.split('x').map(Number); return { widthMm: w, heightMm: h, fontSize: Math.min(14, Math.max(6, Number(input('font').value) || 8)) }; }

function render() {
  const k = curve(s), f = fit(s), i = samples.indexOf(s);
  const finite = k.y.filter(Number.isFinite); if (finite.length < 5) { say(T.noFit, true); return; }
  // 視野：從吸收邊下方到線性區上方，避免高能量的強吸收把重點壓扁
  let view: Range = [k.e[0], k.e[k.e.length - 1]];
  if (f) view = [Math.max(k.e[0], Math.min(f.eg, f.range[0], s.baseline?.[0] ?? Infinity) - Math.max(0.5, 0.6 * (f.range[1] - f.range[0]))), Math.min(k.e[k.e.length - 1], f.range[1] + Math.max(0.4, 0.8 * (f.range[1] - f.range[0])))];
  if (frozen) view = frozen.x;
  const inside = k.y.filter((_, j) => k.e[j] >= view[0] && k.e[j] <= view[1]), top = Math.max(...inside);
  const yRange: Range = frozen?.y ?? [Math.min(0, ...inside) - 0.03 * top, top * 1.08];
  const series: Series[] = [{ x: k.e, y: k.y, color: color(i), width: 1.2, name: s.name }];
  if (f) {
    const end = Math.min(view[1], (yRange[1] - f.line.intercept) / f.line.slope), y0 = f.baseline ? f.eg : f.eg, xs = [y0, end];
    series.push({ x: xs, y: xs.map((v) => f.line.slope * v + f.line.intercept), color: '#c15431', width: 1, dash: '4 2.5' });
    if (f.baseline) { const bx = [Math.max(view[0], s.baseline![0] - 0.2), f.eg + 0.1]; series.push({ x: bx, y: bx.map((v) => f.baseline!.slope * v + f.baseline!.intercept), color: '#6b6b6b', width: 1, dash: '4 2.5' }); }
  }
  const p = powers[s.transition], sym = s.unit === 'R' ? 'F(R)' : 'α';
  const unit = s.unit !== 'R' && s.thickness ? `((cm^{−1} eV)^{${p}})` : '(a.u.)';
  taucChart = lineChart({
    title: `Tauc plot ${s.name}`, series, xLabel: 'Photon energy, hν (eV)', yLabel: `(${sym}hν)^{${p}} ${unit}`, ...figureSize(), xRange: view, yRange, hideYNumbers: unit === '(a.u.)',
    callout: f ? { x: view[0] + (f.eg - view[0]) * 0.52, y: yRange[0] + (yRange[1] - yRange[0]) * 0.3, text: `E_{g} = ${f.eg.toFixed(2)} eV` } : undefined, footnote: s.demo ? T.demoNote : undefined,
  });
  const freeze = () => { frozen ??= { x: view, y: yRange }; };
  const done = () => { frozen = null; render(); };
  const r = s.range ?? [view[0] + (view[1] - view[0]) * 0.6, view[0] + (view[1] - view[0]) * 0.8] as Range;
  const handles: Handle[] = [
    { kind: 'edge', x: r[0], color: '#1f4fd1', label: T.from, done, move: (x) => { freeze(); s.range = [Math.min(x, r[1] - 0.03), r[1]]; s.manual = true; sync(); render(); } },
    { kind: 'edge', x: r[1], color: '#1f4fd1', label: T.to, done, move: (x) => { freeze(); s.range = [r[0], Math.max(x, r[0] + 0.03)]; s.manual = true; sync(); render(); } },
  ];
  if (s.baseline) { const b = s.baseline; handles.push(
    { kind: 'zone', x: b[0], color: '#6b6b6b', label: T.bfrom, done, move: (x) => { freeze(); s.baseline = [Math.min(x, b[1] - 0.03), b[1]]; render(); } },
    { kind: 'zone', x: b[1], color: '#6b6b6b', label: T.bto, done, move: (x) => { freeze(); s.baseline = [b[0], Math.max(x, b[0] + 0.03)]; render(); } }); }
  layer.render(taucChart, handles);

  $('eg').textContent = f ? `${f.eg.toFixed(2)} eV` : '–';
  const spread = f?.spread ? f.spread[1] - f.spread[0] : 0;
  $('eg-note').textContent = f ? [`${(HC / f.eg).toFixed(0)} nm, R² = ${f.line.r2.toFixed(4)}`, f.spread ? (f.spread[0].toFixed(2) === f.spread[1].toFixed(2) ? T.steady : T.spread.replace('{a}', f.spread[0].toFixed(2)).replace('{b}', f.spread[1].toFixed(2))) : '', spread > 0.06 ? T.wide : ''].filter(Boolean).join(T.zh ? '。' : '. ').replace(/。。/g, '。').replace(/\.\. /g, '. ') : T.noFit;
  renderTable(); renderSpectra();
}
const rowsOf = () => samples.map((q) => { const f = fit(q), d = quick(q, 'direct'), n = quick(q, 'indirect'), peaks = q.unit === 'abs' ? findMaxima(q.x, q.y) : []; return [q.name, f ? f.eg.toFixed(2) : '–', f ? (HC / f.eg).toFixed(0) : '–', d ? d.eg.toFixed(2) : '–', n ? n.eg.toFixed(2) : '–', peaks.slice(0, 4).map((p) => p.x.toFixed(0)).join(', ') || '–']; });
function renderTable() {
  root.querySelector('#table tbody')!.replaceChildren(...rowsOf().map((r) => { const tr = document.createElement('tr'); r.forEach((v, j) => { const td = document.createElement('td'); td.textContent = v; if (j) td.className = 'num'; tr.append(td); }); return tr; }));
}
function renderSpectra() {
  const shown = samples.filter((q) => q.unit === s.unit).slice(0, 8);
  const lo = Math.min(...shown.map((q) => q.x[0])), hi = Math.max(...shown.map((q) => q.x[q.x.length - 1]));
  spectraChart = lineChart({ title: 'UV-Vis spectra', series: shown.map((q) => ({ x: q.x, y: q.y, color: color(samples.indexOf(q)), width: 1.2, name: q.name })), xLabel: 'Wavelength (nm)', yLabel: { abs: 'Absorbance (a.u.)', T: 'Transmittance (%)', R: 'Reflectance (%)' }[s.unit], ...figureSize(), xRange: [lo, hi], footnote: shown.some((q) => q.demo) ? T.demoNote : undefined });
  $('spectra').innerHTML = spectraChart.svg.replace(/(<svg[^>]*?) width="[^"]*" height="[^"]*"/, '$1');
}

function demo() {
  samples.length = 0;
  const x = Array.from({ length: 551 }, (_, i) => 250 + i); let q = 97; const rnd = () => (q = (q * 1664525 + 1013904223) % 4294967296) / 4294967296 - 0.5;
  // 直接能隙的吸收邊（帶一小段尾巴），高吸收端略為飽和，加上雜訊
  const make = (eg: number, tail: number) => x.map((w) => { const e = HC / w, d = (e - eg) / tail, a = Math.sqrt(tail * (d > 50 ? d : Math.log1p(Math.exp(d)))) / e; return Number((2.6 * (1 - Math.exp(-1.6 * a)) + rnd() * 0.004 + 0.004).toFixed(4)); });
  add([{ name: 'Example', axis: 'unknown', x, columns: [{ name: 'Sample A', y: make(3.2, 0.03) }, { name: 'Sample B', y: make(2.95, 0.04) }, { name: 'Sample C', y: make(2.6, 0.05) }] }], true);
  say(T.demoMsg);
}
const message = (e: unknown) => T.errors[e instanceof SpectrumReadError ? e.issue : 'other'] ?? T.errors.other;
function accept(regions: SpectrumRegion[], extra = '') {
  if (samples.length && samples.every((q) => q.demo)) samples.length = 0;
  const before = samples.length;
  try { const note = add(regions); say([T.loaded.replace('{n}', String(samples.length - before)), note, extra].filter(Boolean).join(' '), !!extra); track('uvvis', 'load'); }
  catch (e) { say(message(e), true); if (!samples.length) { demo(); say(message(e), true); } }
}
async function openFiles(files: File[]) {
  const regions: SpectrumRegion[] = [], failed: string[] = [];
  for (const f of files) { try { regions.push(...await readSpectrumFile(f.name, await f.arrayBuffer())); } catch (e) { failed.push(`${f.name}：${message(e)}`); } }
  if (regions.length) accept(regions, failed.join(' ')); else if (failed.length) say(failed.join(' '), true);
}
input('files').addEventListener('change', () => { const f = [...(input('files').files ?? [])]; input('files').value = ''; if (f.length) openFiles(f); });
root.addEventListener('dragover', (e) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); root.classList.add('is-drop'); } });
root.addEventListener('dragleave', (e) => { if (!root.contains(e.relatedTarget as Node)) root.classList.remove('is-drop'); });
root.addEventListener('drop', (e) => { root.classList.remove('is-drop'); const f = [...(e.dataTransfer?.files ?? [])]; if (f.length) { e.preventDefault(); openFiles(f); } });
$('paste-open').addEventListener('click', () => { const b = $('paste-box'); b.hidden = !b.hidden; $('paste-open').setAttribute('aria-expanded', String(!b.hidden)); if (!b.hidden) $('paste').focus(); });
$('paste-use').addEventListener('click', () => { try { accept([{ ...parseTable($<HTMLTextAreaElement>('paste').value), name: 'Pasted', axis: 'unknown' }]); $('paste-box').hidden = true; $('paste-open').setAttribute('aria-expanded', 'false'); } catch (e) { say(message(e), true); } });
$('demo').addEventListener('click', demo);
const used = () => { if (!s.demo) track('uvvis', 'fit'); };
select('sample').addEventListener('change', () => show(Number(select('sample').value)));
// 數據類型與躍遷套用到所有樣品：同一批通常一樣，表格才能互相比較
select('unit').addEventListener('change', () => { const u = select('unit').value as UvUnit; samples.forEach((q) => { q.unit = u; q.fraction = u !== 'abs' && Math.max(...q.y.filter(Number.isFinite)) <= 1.5; setAuto(q); }); say(''); sync(); render(); used(); });
select('transition').addEventListener('change', () => { const v = select('transition').value as Transition; samples.forEach((q) => { q.transition = v; setAuto(q); }); sync(); render(); used(); });
input('thickness').addEventListener('change', () => { const v = Number(input('thickness').value); s.thickness = v > 0 ? v : null; sync(); render(); });
for (const id of ['lo', 'hi']) input(id).addEventListener('change', () => { const a = Number(input('lo').value), b = Number(input('hi').value); if (a > 0 && b > 0 && a !== b) { s.range = [Math.min(a, b), Math.max(a, b)]; s.manual = true; } sync(); render(); used(); });
$('auto').addEventListener('click', () => { setAuto(s); sync(); render(); });
input('baseline').addEventListener('change', () => { s.baseline = input('baseline').checked ? defaultBaseline(s) : null; render(); used(); });
for (const id of ['size', 'font']) $(id).addEventListener('change', render);
const exported = () => { if (!s.demo) track('uvvis', 'export'); };
const chosen = () => (select('which').value === 'tauc' ? { chart: taucChart, name: safeName(`Tauc-${s.name}`) } : { chart: spectraChart, name: 'UV-Vis-spectra' });
$('png').addEventListener('click', async () => { const q = chosen(); try { download(await chartPng(q.chart, 600), `${q.name}.png`); exported(); } catch { say(T.exportFail, true); } });
$('svg').addEventListener('click', () => { const q = chosen(); download(new Blob([q.chart.svg], { type: 'image/svg+xml;charset=utf-8' }), `${q.name}.svg`); exported(); });
$('csv').addEventListener('click', () => { const k = curve(s), f = fit(s); const rows: (string | number)[][] = [['Photon energy (eV)', 'Wavelength (nm)', s.unit === 'R' ? 'F(R)' : s.thickness ? 'alpha (cm^-1)' : 'Absorbance', `(alpha*hv)^${powers[s.transition]}`, 'Linear fit']]; k.e.forEach((e, i) => rows.push([Number(e.toFixed(5)), Number((HC / e).toFixed(2)), Number(k.alpha[i].toPrecision(7)), Number(k.y[i].toPrecision(7)), f && e >= f.range[0] && e <= f.range[1] ? Number((f.line.slope * e + f.line.intercept).toPrecision(7)) : ''])); download(csvBlob(rows), `${safeName(`Tauc-${s.name}`)}.csv`); exported(); });
$('copy').addEventListener('click', async () => { const head = ['Sample', `Band gap, ${s.transition} (eV)`, 'Wavelength (nm)', 'Direct, auto range (eV)', 'Indirect, auto range (eV)', 'Absorption maxima (nm)']; say((await copyText([head, ...rowsOf()].map((r) => r.join('\t')).join('\n'))) ? T.copied : T.copyFail); exported(); });
$('methods').addEventListener('click', async () => {
  const f = fit(s); if (!f) { say(T.noFit, true); return; }
  const source = { abs: 'the absorbance', T: 'the absorbance calculated from transmittance, A = −log10(T)', R: 'the Kubelka–Munk function F(R) = (1 − R)²/2R calculated from diffuse reflectance' }[s.unit];
  const kind = { direct: 'direct allowed', indirect: 'indirect allowed', 'direct-forbidden': 'direct forbidden', 'indirect-forbidden': 'indirect forbidden' }[s.transition];
  const text = `${s.demo ? '[SIMULATED EXAMPLE DATA] ' : ''}The optical band gap was estimated from Tauc plots with the Hu Lab band gap calculator (https://hulab.pages.dev/en/tools/uv-vis-band-gap/), using ${source}. A ${kind} transition was assumed (exponent n = ${powers[s.transition]}) [state why this transition applies]. The linear region between ${f.range[0].toFixed(2)} and ${f.range[1].toFixed(2)} eV was ${s.manual ? 'selected manually' : 'selected automatically'} and fitted by linear regression (R² = ${f.line.r2.toFixed(4)}). ${f.baseline ? `The band gap was taken as the intersection of this line with a linear baseline fitted between ${s.baseline![0].toFixed(2)} and ${s.baseline![1].toFixed(2)} eV` : 'The line was extrapolated to zero'}, giving Eg = ${f.eg.toFixed(2)} eV for ${s.name}.${f.spread ? ` Moving each end of the fitting range by 20% of its width changed Eg between ${f.spread[0].toFixed(2)} and ${f.spread[1].toFixed(2)} eV.` : ''}`;
  say((await copyText(text)) ? T.copied : T.copyFail);
});
// 手機上預設用單欄尺寸，圖上的字才看得清楚
if (window.innerWidth < 600) select('size').value = '84x72';
demo();
