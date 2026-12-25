// 線上工具共用的瀏覽器端功能：下載、PNG（寫入 dpi）、複製、匿名計數、圖上拖曳。
import type { Chart } from './line-chart';

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export const safeName = (s: string) => s.replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'figure';
export const csvBlob = (rows: (string | number)[][]) =>
  new Blob(['\uFEFF' + rows.map((r) => r.map((v) => { const s = typeof v === 'number' ? (Number.isFinite(v) ? String(v) : '') : /^[=+\-@]/.test(v) && !Number.isFinite(Number(v)) ? `'${v}` : v; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });

function crc32(b: Uint8Array) { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; }
/** 在 PNG 寫入 pHYs，Word 與投稿系統才會讀到正確的實體尺寸。 */
export function withDpi(png: Uint8Array, dpi: number): Uint8Array {
  const chunk = new Uint8Array(21), v = new DataView(chunk.buffer), ppm = Math.round(dpi / 0.0254);
  v.setUint32(0, 9); chunk.set([0x70, 0x48, 0x59, 0x73], 4); v.setUint32(8, ppm); v.setUint32(12, ppm); chunk[16] = 1;
  v.setUint32(17, crc32(chunk.subarray(4, 17)));
  const out = new Uint8Array(png.length + 21);
  out.set(png.subarray(0, 33)); out.set(chunk, 33); out.set(png.subarray(33), 54);     // 簽章 8 + IHDR 25
  return out;
}
export async function chartPng(chart: Chart, dpi: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([chart.svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = Math.round((chart.width / 72) * dpi); canvas.height = Math.round((chart.height / 72) * dpi);
    const g = canvas.getContext('2d'); if (!g) throw new Error('canvas');
    g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/png')); if (!blob) throw new Error('png');
    return new Blob([withDpi(new Uint8Array(await blob.arrayBuffer()), dpi) as BlobPart], { type: 'image/png' });
  } finally { URL.revokeObjectURL(url); }
}
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 沒有剪貼簿權限時改用選取複製 */ }
  const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
  const ok = document.execCommand('copy'); t.remove(); return ok;
}

const sent = new Set<string>();
/** 只送出「哪個工具、哪個動作、語言」，同一次開頁每種最多一次。不含檔名、數據或任何識別碼。 */
export function track(tool: string, event: string) {
  const key = `${tool}:${event}`;
  if (sent.has(key)) return;
  sent.add(key);
  const lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
  fetch('/api/tool-event', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool, event, lang }) }).catch(() => {});
}

export interface Handle { x: number; y?: number; kind: 'edge' | 'peak' | 'zone'; color: string; label: string; move: (x: number, y: number) => void; done?: () => void }
/** 把可拖曳的把手疊在圖上（不會進到匯出檔）。拖曳時圖會重畫，所以事件掛在外層容器。 */
export class HandleLayer {
  private active: { index: number; pointer: number } | null = null;
  private chart: Chart | null = null;
  private handles: Handle[] = [];
  private host: HTMLElement;
  constructor(host: HTMLElement) {
    this.host = host;
    host.addEventListener('pointerdown', (e) => {
      const el = (e.target as Element).closest<SVGElement>('[data-handle]'); if (!el) return;
      this.active = { index: Number(el.dataset.handle), pointer: e.pointerId }; host.setPointerCapture(e.pointerId); e.preventDefault();
    });
    host.addEventListener('pointermove', (e) => {
      if (!this.active || e.pointerId !== this.active.pointer) return;
      const p = this.point(e); if (p) this.handles[this.active.index]?.move(...p);
    });
    const stop = () => { const a = this.active; this.active = null; if (a) this.handles[a.index]?.done?.(); };
    host.addEventListener('pointerup', stop); host.addEventListener('pointercancel', stop);
  }
  get dragging() { return this.active !== null; }
  point(e: MouseEvent): [number, number] | null {
    const svg = this.host.querySelector('svg'), c = this.chart; if (!svg || !c) return null;
    const b = svg.getBoundingClientRect(), { left, right, top, bottom } = c.box;
    const x = ((e.clientX - b.left) / b.width) * c.width, y = ((e.clientY - b.top) / b.height) * c.height;
    return [c.dataX(Math.min(right, Math.max(left, x))), c.dataY(Math.min(bottom, Math.max(top, y)))];
  }
  render(chart: Chart, handles: Handle[]) {
    this.chart = chart; this.handles = handles;
    this.host.innerHTML = chart.svg;                       // 內容由 lineChart 產生，文字都已跳脫
    const svg = this.host.querySelector('svg')!; svg.removeAttribute('width'); svg.removeAttribute('height');
    const { top, bottom } = chart.box;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'handles');
    handles.forEach((h, i) => {
      const x = chart.px(h.x);
      const add = (tag: string, attrs: Record<string, string | number>) => { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v)); el.dataset.handle = String(i); g.append(el); return el; };
      if (h.kind === 'peak') {
        const y = Math.max(top + 5, chart.py(h.y ?? 0));
        add('circle', { cx: x, cy: y, r: 11, fill: 'transparent' });
        const el = add('circle', { cx: x, cy: y, r: 3.6, fill: '#fff', stroke: h.color, 'stroke-width': 1.6 });
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = h.label; el.append(t);
      } else {
        add('rect', { x: x - 8, y: top, width: 16, height: bottom - top, fill: 'transparent' });
        add('line', { x1: x, x2: x, y1: top, y2: bottom, stroke: h.color, 'stroke-width': 1, 'stroke-dasharray': '3 2' });
        const el = add('rect', { x: x - 2.5, y: h.kind === 'zone' ? top + 3 : (top + bottom) / 2 - 8, width: 5, height: 16, rx: 2.5, fill: h.color });
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = h.label; el.append(t);
      }
    });
    svg.append(g);
  }
}
