// 讀取光譜檔：雙欄／多欄文字、Excel（.xlsx）與 VAMAS（.vms）。
// 全部在瀏覽器內處理，不依賴任何套件；Node 測試也直接用這支。

export interface SpectrumTable {
  /** 第一欄（能量或波長） */
  x: number[];
  /** 其餘每一欄是一條光譜；缺值為 NaN */
  columns: { name: string; y: number[] }[];
}
export interface SpectrumRegion extends SpectrumTable {
  name: string;
  /** VAMAS 會標明橫軸；文字檔無法判斷時是 unknown */
  axis: 'binding' | 'kinetic' | 'unknown';
  photonEnergy?: number;
}
export type ReadIssue = 'empty' | 'columns' | 'xlsx' | 'vamas' | 'vamas-mode' | 'old-excel' | 'binary';
export class SpectrumReadError extends Error {
  issue: ReadIssue;
  constructor(issue: ReadIssue) { super(issue); this.issue = issue; }
}

const NUM = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
const NUM_COMMA = /^[+-]?\d+,\d+(?:[eE][+-]?\d+)?$/;

/** 歐洲語系匯出會用逗號當小數點（10,05;3,2）；只要有欄位用句點就不是。 */
function usesDecimalComma(lines: string[]): boolean {
  let commas = 0;
  for (const line of lines.slice(0, 2000)) {
    const sep = line.includes(';') ? ';' : line.includes('\t') ? '\t' : /\s/.test(line.trim()) ? /\s+/ : null;
    if (!sep) continue;
    const parts = line.trim().split(sep).map((p) => p.trim()).filter(Boolean).slice(0, 2);
    if (parts.length < 2) continue;
    if (parts.some((p) => NUM.test(p) && p.includes('.'))) return false;
    if (parts.some((p) => NUM_COMMA.test(p))) commas++;
  }
  return commas > 0;
}

function split(line: string, decimalComma: boolean): string[] {
  let parts: string[];
  if (line.includes(';')) parts = line.split(';');
  else if (line.includes('\t')) parts = line.split('\t');
  else if (line.includes(',') && !decimalComma) parts = line.split(',');
  else parts = line.trim().split(/\s+/);
  return parts.map((p) => {
    const v = p.trim().replace(/^"(.*)"$/, '$1').trim();
    return decimalComma && NUM_COMMA.test(v) ? v.replace(',', '.') : v;
  });
}

/** 解析欄位文字。標題、註解與單位行會自動略過；取「數字列最多」的那一段。 */
export function parseTable(text: string): SpectrumTable {
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/);
  const decimalComma = usesDecimalComma(lines);
  type Block = { header: string[] | null; rows: { x: number; ys: number[] }[]; offset: number };
  const blocks: Block[] = [];
  let current: Block | null = null;
  let lastText: string[] | null = null;
  let gap = 0;
  for (const line of lines) {
    if (!line.trim()) continue;
    const cells = split(line, decimalComma);
    // 有些 Excel 匯出前面有空白欄，因此從第一個非空欄位開始
    const offset = cells.findIndex((c) => c !== '');
    const first = cells[offset];
    const rest = cells.slice(offset + 1);
    const numeric = NUM.test(first) && rest.some((c) => NUM.test(c)) && rest.every((c) => c === '' || NUM.test(c) || /^(nan|n\/a|-+|#.*)$/i.test(c));
    if (!numeric) { lastText = cells; gap++; continue; }
    if (!current || gap > 0 && current.rows.length >= 3 || current.offset !== offset) {
      current = { header: lastText, rows: [], offset };
      blocks.push(current);
    } else if (gap > 0) { current.rows = []; current.header = lastText; }
    gap = 0;
    current.rows.push({ x: Number(first), ys: rest.map((c) => (NUM.test(c) ? Number(c) : NaN)) });
  }
  const best = blocks.reduce<Block | null>((a, b) => (!a || b.rows.length > a.rows.length ? b : a), null);
  if (!best || best.rows.length < 5) throw new SpectrumReadError(best ? 'columns' : 'empty');

  const width = Math.max(...best.rows.map((r) => r.ys.length));
  const columns: SpectrumTable['columns'] = [];
  for (let j = 0; j < width; j++) {
    const y = best.rows.map((r) => r.ys[j] ?? NaN);
    if (y.filter(Number.isFinite).length < Math.max(5, best.rows.length * 0.3)) continue;
    const raw = best.header?.[best.offset + 1 + j]?.trim() ?? '';
    columns.push({ name: raw && !NUM.test(raw) ? raw : '', y });
  }
  if (!columns.length) throw new SpectrumReadError('columns');
  return { x: best.rows.map((r) => r.x), columns };
}

/** 依橫軸由小到大排序，去掉無效值，重複的橫軸取平均。 */
export function cleanSeries(x: number[], y: number[]): { x: number[]; y: number[] } {
  const pairs = x.map((v, i) => [v, y[i]] as const).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b)).sort((a, b) => a[0] - b[0]);
  const ox: number[] = [], oy: number[] = [];
  let n = 1;
  for (const [a, b] of pairs) {
    if (ox.length && a === ox[ox.length - 1]) { n++; oy[oy.length - 1] += (b - oy[oy.length - 1]) / n; }
    else { ox.push(a); oy.push(b); n = 1; }
  }
  return { x: ox, y: oy };
}

// ── VAMAS（ISO 14976）────────────────────────────────────────
/** 讀 REGULAR 掃描的 VAMAS。格式不符或點數對不上就丟錯，不猜測。 */
export function parseVamas(text: string): SpectrumRegion[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/);
  let p = 0;
  const next = () => { if (p >= lines.length) throw new SpectrumReadError('vamas'); return lines[p++].trim(); };
  const num = () => { const v = Number(next()); if (!Number.isFinite(v)) throw new SpectrumReadError('vamas'); return v; };
  const count = () => { const v = num(); if (!Number.isInteger(v) || v < 0 || v > 1e7) throw new SpectrumReadError('vamas'); return v; };
  const skip = (n: number) => { p += n; if (p > lines.length) throw new SpectrumReadError('vamas'); };

  if (!/^VAMAS Surface Chemical Analysis/i.test(next())) throw new SpectrumReadError('vamas');
  skip(4);
  skip(count());
  const mode = next().toUpperCase();
  const scan = next().toUpperCase();
  if (scan !== 'REGULAR' || !['NORM', 'SDP', 'MAP', 'MAPDP', 'SDPSV', 'NOEXP'].includes(mode)) throw new SpectrumReadError('vamas-mode');
  if (['MAP', 'MAPDP', 'NORM', 'SDP'].includes(mode)) count();
  if (['MAP', 'MAPDP'].includes(mode)) skip(3);
  const nVariables = count();
  skip(nVariables * 2);
  if (count() !== 0) throw new SpectrumReadError('vamas-mode');   // 參數排除清單很少見，不支援就明說
  skip(count());
  const futureExperiment = count();
  const futureBlock = count();
  skip(futureExperiment);
  const nBlocks = count();

  const regions: SpectrumRegion[] = [];
  for (let b = 0; b < nBlocks; b++) {
    const blockId = next();
    const sampleId = next();
    skip(7);
    skip(count());
    const technique = next().toUpperCase();
    if (mode === 'MAP' || mode === 'MAPDP') skip(2);
    skip(nVariables);
    next();                                        // 分析源名稱
    if (['MAPDP', 'SDP', 'SDPSV'].includes(mode) || /^(FABMS|SIMS|SNMS|ISS)/.test(technique)) skip(3);
    const photon = num();
    skip(3);
    if (mode === 'MAP' || mode === 'MAPDP') skip(2);
    skip(2);
    next();                                        // 分析器模式
    skip(1);
    if (technique === 'AES DIFF') skip(1);
    skip(3);                                       // 放大率、功函數、樣品偏壓
    skip(4);
    const species = next();
    const transition = next();
    next();                                        // 偵測粒子電荷
    const label = next();
    next();
    const start = num();
    const step = num();
    const nCorr = count();
    const corr: string[] = [];
    for (let i = 0; i < nCorr; i++) { corr.push(next()); next(); }
    if (!nCorr) throw new SpectrumReadError('vamas');
    skip(4);                                       // 訊號模式、收集時間、掃描數、時間修正
    if (['MAPDP', 'SDP', 'SDPSV'].includes(mode) && /^(AES|EDX|ELS|UPS|XPS|XRF)/.test(technique)) skip(7);
    skip(3);
    skip(count() * 3);
    skip(futureBlock);
    const total = count();
    skip(nCorr * 2);
    if (total % nCorr || !total) throw new SpectrumReadError('vamas');
    const n = total / nCorr;
    const y: number[] = [];
    for (let i = 0; i < n; i++) { y.push(num()); skip(nCorr - 1); }
    if (!/^XPS|^UPS/.test(technique)) continue;
    const kinetic = !/binding/i.test(label);
    const x = Array.from({ length: n }, (_, i) => { const e = start + i * step; return kinetic ? photon - e : e; });
    const name = [species, transition].filter((s) => s && !/^(none|not specified|-|1e\+?37)$/i.test(s)).join(' ') || blockId;
    regions.push({ name: `${name}${sampleId && !/not specified/i.test(sampleId) ? ` · ${sampleId}` : ''}`, axis: 'binding', photonEnergy: photon, x, columns: [{ name: corr[0], y }] });
  }
  if (!regions.length) throw new SpectrumReadError('vamas');
  return regions;
}

// ── Excel（.xlsx）────────────────────────────────────────────
async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
const unescapeXml = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&#x([0-9a-f]+);/gi, (_, d) => String.fromCodePoint(parseInt(d, 16))).replace(/&amp;/g, '&');
const columnIndex = (ref: string) => { let n = 0; for (const c of ref) { const k = c.charCodeAt(0) - 64; if (k < 1 || k > 26) break; n = n * 26 + k; } return n - 1; };

/** 每張工作表轉成 tab 分隔文字，再交給 parseTable。 */
export async function xlsxToSheets(buffer: ArrayBuffer): Promise<{ name: string; text: string }[]> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 66000); i--) if (view.getUint32(i, true) === 0x06054b50) { end = i; break; }
  if (end < 0) throw new SpectrumReadError('xlsx');
  const files = new Map<string, { method: number; size: number; at: number }>();
  let at = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  for (let i = 0; i < view.getUint16(end + 10, true); i++) {
    if (view.getUint32(at, true) !== 0x02014b50) throw new SpectrumReadError('xlsx');
    const nameLength = view.getUint16(at + 28, true);
    files.set(decoder.decode(bytes.subarray(at + 46, at + 46 + nameLength)), { method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), at: view.getUint32(at + 42, true) });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  const read = async (name: string) => {
    const f = files.get(name);
    if (!f) return '';
    const from = f.at + 30 + view.getUint16(f.at + 26, true) + view.getUint16(f.at + 28, true);
    const raw = bytes.subarray(from, from + f.size);
    if (f.method !== 0 && f.method !== 8) throw new SpectrumReadError('xlsx');
    return decoder.decode(f.method === 8 ? await inflateRaw(raw) : raw);
  };
  const workbook = await read('xl/workbook.xml');
  if (!workbook) throw new SpectrumReadError('xlsx');
  const rels = new Map([...(await read('xl/_rels/workbook.xml.rels')).matchAll(/<Relationship\b[^>]*>/g)].map(([tag]) => [/\bId="([^"]*)"/.exec(tag)?.[1] ?? '', /\bTarget="([^"]*)"/.exec(tag)?.[1] ?? '']));
  const textOf = (xml: string) => [...xml.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((m) => unescapeXml(m[1])).join('');
  const shared = [...(await read('xl/sharedStrings.xml')).matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]));
  const out: { name: string; text: string }[] = [];
  for (const [tag] of workbook.matchAll(/<sheet\b[^>]*>/g)) {
    const target = rels.get(/r:id="([^"]*)"/.exec(tag)?.[1] ?? '') ?? '';
    const xml = await read(target.startsWith('/') ? target.slice(1) : `xl/${target}`);
    const rows: string[] = [];
    for (const [, row] of xml.matchAll(/<row\b[^>]*?>([\s\S]*?)<\/row>/g)) {
      const cells: string[] = [];
      let i = 0;
      for (const m of row.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = /\br="([A-Z]+)\d+"/.exec(m[1])?.[1];
        i = ref ? columnIndex(ref) : i;
        const type = /\bt="([^"]*)"/.exec(m[1])?.[1];
        const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(m[2] ?? '')?.[1] ?? '';
        while (cells.length < i) cells.push('');
        cells[i] = (type === 's' ? shared[Number(v)] ?? '' : type === 'inlineStr' ? textOf(m[2] ?? '') : unescapeXml(v)).replace(/[\t\r\n;]+/g, ' ').trim();
        i++;
      }
      rows.push(cells.join('\t'));
    }
    if (rows.length) out.push({ name: unescapeXml(/\bname="([^"]*)"/.exec(tag)?.[1] ?? 'Sheet'), text: rows.join('\n') });
  }
  if (!out.length) throw new SpectrumReadError('xlsx');
  return out;
}

export function decodeText(buffer: ArrayBuffer): string {
  const b = new Uint8Array(buffer);
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(buffer);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(buffer);
  if (b.subarray(0, 4000).includes(0)) throw new SpectrumReadError('binary');
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buffer); }
  catch { return new TextDecoder('windows-1252').decode(buffer); }
}

const axisOf = (text: string): SpectrumRegion['axis'] => (/binding/i.test(text) ? 'binding' : /kinetic/i.test(text) ? 'kinetic' : 'unknown');

/** 讀一個檔案，回傳裡面所有可用的光譜。 */
export async function readSpectrumFile(name: string, buffer: ArrayBuffer): Promise<SpectrumRegion[]> {
  const head = new Uint8Array(buffer.slice(0, 4));
  const base = name.replace(/\.[^.]+$/, '');
  if (head[0] === 0x50 && head[1] === 0x4b) {
    const regions: SpectrumRegion[] = [];
    for (const sheet of await xlsxToSheets(buffer)) {
      try { regions.push({ ...parseTable(sheet.text), name: sheet.name, axis: axisOf(sheet.text.slice(0, 5000)) }); } catch { /* 沒有光譜的工作表（封面、報告）直接略過 */ }
    }
    if (!regions.length) throw new SpectrumReadError('columns');
    return regions;
  }
  if (head[0] === 0xd0 && head[1] === 0xcf) throw new SpectrumReadError('old-excel');
  const text = decodeText(buffer);
  if (/^\uFEFF?VAMAS/i.test(text)) return parseVamas(text);
  return [{ ...parseTable(text), name: base, axis: axisOf(text.slice(0, 5000)) }];
}
