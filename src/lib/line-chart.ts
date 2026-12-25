// 期刊樣式的線圖：預覽與匯出用同一份 SVG，座標單位就是 pt，字級與線寬即印刷尺寸。
export const JOURNAL = ['#1c4ea0', '#c15431', '#1d9c72', '#85609f', '#b6812c', '#0089c3', '#9a4161', '#5b761e'];
export const INK = '#111111';

export interface Series {
  x: number[]; y: number[]; color: string; name?: string;
  width?: number; dash?: string; points?: boolean;
  /** 填滿到這條線（通常是背景） */
  fillTo?: number[];
}
export interface ChartSpec {
  title: string; series: Series[]; xLabel: string; yLabel: string;
  widthMm: number; heightMm: number; fontSize: number;
  xRange: [number, number]; yRange?: [number, number];
  reverseX?: boolean; hideYNumbers?: boolean; legend?: boolean;
  residual?: { x: number[]; y: number[]; label: string };
  /** 圖內文字（例如 Eg = 3.20 eV） */
  callout?: { x: number; y: number; text: string; color?: string };
  footnote?: string;
}
export interface Chart {
  svg: string; width: number; height: number;
  box: { left: number; right: number; top: number; bottom: number };
  yRange: [number, number];
  px: (x: number) => number; py: (y: number) => number; dataX: (px: number) => number; dataY: (py: number) => number;
}

export const escapeXml = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const r2 = (v: number) => Math.round(v * 100) / 100;
export function niceStep(span: number, target = 6): number {
  const raw = span / target, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
}
const tickLabel = (v: number, step: number) => {
  const a = Math.abs(v);
  if (a >= 1e5 || (a > 0 && step < 1e-4)) return v.toExponential(1).replace('e+', 'e').replace('.0e', 'e');
  return v.toFixed(Math.max(0, Math.min(6, -Math.floor(Math.log10(step) + 1e-9) + (/^2\.5/.test((step / 10 ** Math.floor(Math.log10(step))).toFixed(1)) ? 1 : 0)))).replace(/^-0(\.0+)?$/, '0');
};
/** 支援 ^{…} 與 _{…} 的簡單上下標。 */
function rich(text: string, size: number): string {
  let shift = 0;
  return text.split(/(\^\{[^}]*\}|_\{[^}]*\})/).filter(Boolean).map((part) => {
    const m = /^([\^_])\{([^}]*)\}$/.exec(part);
    const target = m ? (m[1] === '^' ? -0.36 : 0.2) * size : 0;
    const dy = r2(target - shift); shift = target;
    return `<tspan dy="${dy}"${m ? ` font-size="${r2(size * 0.7)}"` : ''}>${escapeXml(m ? m[2] : part)}</tspan>`;
  }).join('');
}
const plain = (t: string) => t.replace(/[\^_]\{([^}]*)\}/g, '$1');
const textWidth = (t: string, size: number) => Array.from(plain(t)).reduce((s, c) => s + (c.codePointAt(0)! > 0x2e80 ? 1 : /[ilI.,:;'|()\s]/.test(c) ? 0.31 : /[A-Zmw%@⁰-₉]/.test(c) ? 0.7 : 0.55), 0) * size;

export function lineChart(s: ChartSpec): Chart {
  const W = (s.widthMm * 72) / 25.4, H = (s.heightMm * 72) / 25.4, fs = s.fontSize, lw = 0.75;
  const [x0, x1] = s.xRange;
  const visible = (v: number) => v >= Math.min(x0, x1) && v <= Math.max(x0, x1);
  let lo = Infinity, hi = -Infinity;
  for (const q of s.series) q.y.forEach((v, i) => { if (Number.isFinite(v) && visible(q.x[i])) { lo = Math.min(lo, v); hi = Math.max(hi, v); } });
  if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
  if (hi === lo) hi = lo + 1;
  let [yMin, yMax] = s.yRange ?? [lo - 0.04 * (hi - lo), hi + 0.08 * (hi - lo)];

  const named = s.legend === false ? [] : s.series.filter((q) => q.name);
  const yStep0 = niceStep(yMax - yMin, 5);
  const numberWidth = s.hideYNumbers ? 0 : Math.max(...[yMin, yMax].map((v) => textWidth(tickLabel(Math.round(v / yStep0) * yStep0, yStep0), fs)));
  const left = fs * 2.3 + numberWidth + (s.hideYNumbers ? 0 : fs * 0.6), right = W - fs * 1.1;
  const residualHeight = s.residual ? Math.min(H * 0.15, fs * 5) : 0;
  const top = fs * 0.8 + residualHeight + (s.residual ? fs * 0.5 : 0);
  const bottom = H - fs * 3.5 - (s.footnote ? fs * 1.3 : 0);
  const px = (v: number) => (s.reverseX ? right - ((v - x0) / (x1 - x0)) * (right - left) : left + ((v - x0) / (x1 - x0)) * (right - left));

  // 圖例放在資料比較矮的那一側；放不下就把 y 軸上緣拉高，不蓋住曲線
  let legendX = 0;
  const rowH = fs * 1.32;
  if (named.length) {
    const lwid = Math.max(...named.map((q) => textWidth(q.name!, fs))) + fs * 2.6;
    const lh = named.length * rowH + fs * 0.7;
    const need = (a: number, b: number) => {
      let m = -Infinity;
      for (const q of s.series) q.x.forEach((v, i) => { const p = px(v); if (visible(v) && p >= a && p <= b && Number.isFinite(q.y[i])) m = Math.max(m, q.y[i]); });
      if (!Number.isFinite(m)) return yMax;
      const room = (bottom - top - lh) / (bottom - top);
      return room > 0.15 ? yMin + (m - yMin) / room : yMax;
    };
    const L = need(left, left + lwid + fs), R = need(right - lwid - fs, right);
    legendX = L <= R ? left + fs * 0.7 : right - lwid - fs * 0.2;
    if (!s.yRange) yMax = Math.max(yMax, Math.min(L, R));
  }
  const py = (v: number) => bottom - ((v - yMin) / (yMax - yMin)) * (bottom - top);
  const out: string[] = [];
  const line = (a: number, b: number, c: number, e: number) => out.push(`<line x1="${r2(a)}" y1="${r2(b)}" x2="${r2(c)}" y2="${r2(e)}"/>`);
  const path = (xs: number[], ys: number[], fy: (v: number) => number) => {
    let d = '', pen = false;
    xs.forEach((v, i) => { if (!Number.isFinite(ys[i])) { pen = false; return; } d += `${pen ? 'L' : 'M'}${r2(px(v))} ${r2(fy(ys[i]))}`; pen = true; });
    return d;
  };
  const id = `c${Math.abs(Array.from(s.title + W).reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7))}`;
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${s.widthMm}mm" height="${s.heightMm}mm" viewBox="0 0 ${r2(W)} ${r2(H)}" role="img" aria-label="${escapeXml(s.title)}"><title>${escapeXml(s.title)}</title>`);
  out.push(`<defs><clipPath id="${id}"><rect x="${r2(left)}" y="${r2(top)}" width="${r2(right - left)}" height="${r2(bottom - top)}"/></clipPath></defs><rect width="100%" height="100%" fill="#ffffff"/>`);
  out.push(`<g clip-path="url(#${id})">`);
  for (const q of s.series) if (q.fillTo) {
    const idx = q.x.map((_, i) => i).filter((i) => Number.isFinite(q.y[i]) && Number.isFinite(q.fillTo![i]));
    if (idx.length > 1) out.push(`<path d="M${idx.map((i) => `${r2(px(q.x[i]))} ${r2(py(q.y[i]))}`).join('L')}L${idx.reverse().map((i) => `${r2(px(q.x[i]))} ${r2(py(q.fillTo![i]))}`).join('L')}Z" fill="${q.color}" fill-opacity="0.2"/>`);
  }
  for (const q of s.series) {
    if (q.points) {
      const stride = Math.max(1, Math.ceil(q.x.length / ((right - left) / 1.3)));
      out.push(`<g fill="none" stroke="${q.color}" stroke-width="0.5">${q.x.map((v, i) => (i % stride || !visible(v) || !Number.isFinite(q.y[i]) ? '' : `<circle cx="${r2(px(v))}" cy="${r2(py(q.y[i]))}" r="1.25"/>`)).join('')}</g>`);
    } else out.push(`<path d="${path(q.x, q.y, py)}" fill="none" stroke="${q.color}" stroke-width="${q.width ?? 1}" stroke-linejoin="round"${q.dash ? ` stroke-dasharray="${q.dash}"` : ''}/>`);
  }
  out.push('</g>');
  if (s.residual) {
    const rt = fs * 0.8, rb = top - fs * 0.5, m = Math.max(...s.residual.y.map(Math.abs), 1e-12) * 1.1;
    const ry = (v: number) => (rt + rb) / 2 - (v / m) * ((rb - rt) / 2);
    out.push(`<rect x="${r2(left)}" y="${r2(rt)}" width="${r2(right - left)}" height="${r2(rb - rt)}" fill="none" stroke="${INK}" stroke-width="${lw}"/><line x1="${r2(left)}" y1="${r2(ry(0))}" x2="${r2(right)}" y2="${r2(ry(0))}" stroke="#8a8a8a" stroke-width="0.5"/>`);
    out.push(`<path d="${path(s.residual.x, s.residual.y, ry)}" fill="none" stroke="#5a5a5a" stroke-width="0.7"/>`);
    out.push(`<text x="${r2(left + fs * 0.4)}" y="${r2(rt + fs * 0.95)}" font-family="Arial, Helvetica, 'Noto Sans TC', sans-serif" font-size="${r2(fs * 0.85)}" fill="${INK}">${escapeXml(s.residual.label)}</text>`);
  }
  // 座標軸
  out.push(`<g stroke="${INK}" stroke-width="${lw}" fill="none"><rect x="${r2(left)}" y="${r2(top)}" width="${r2(right - left)}" height="${r2(bottom - top)}"/>`);
  const labels: string[] = [];
  const xs = niceStep(Math.abs(x1 - x0), Math.max(3, Math.floor((right - left) / (fs * 5)))), t = fs * 0.42;
  for (let i = Math.ceil(Math.min(x0, x1) / xs - 1e-9); i * xs <= Math.max(x0, x1) + xs * 1e-9; i++) {
    const p = px(i * xs); line(p, bottom, p, bottom - t);
    labels.push(`<text x="${r2(p)}" y="${r2(bottom + fs * 1.2)}" text-anchor="middle">${tickLabel(i * xs, xs)}</text>`);
  }
  for (let i = Math.ceil((Math.min(x0, x1) / xs) * 2 - 1e-9); (i * xs) / 2 <= Math.max(x0, x1) + 1e-9; i++) if (i % 2) { const p = px((i * xs) / 2); line(p, bottom, p, bottom - t * 0.55); }
  if (!s.hideYNumbers) {
    const ys = niceStep(yMax - yMin, Math.max(3, Math.min(6, Math.floor((bottom - top) / (fs * 2.6)))));
    for (let i = Math.ceil(yMin / ys - 1e-9); i * ys <= yMax + ys * 1e-9; i++) {
      const p = py(i * ys); line(left, p, left + t, p);
      labels.push(`<text x="${r2(left - fs * 0.45)}" y="${r2(p + fs * 0.35)}" text-anchor="end">${tickLabel(i * ys, ys)}</text>`);
    }
  }
  out.push('</g>', `<g font-family="Arial, Helvetica, 'Noto Sans TC', sans-serif" font-size="${fs}" fill="${INK}">`, ...labels);
  out.push(`<text x="${r2((left + right) / 2)}" y="${r2(bottom + fs * 2.75)}" text-anchor="middle" font-size="${r2(fs * 1.1)}">${rich(s.xLabel, fs * 1.1)}</text>`);
  out.push(`<text transform="translate(${r2(fs * 1.35)} ${r2((top + bottom) / 2)}) rotate(-90)" text-anchor="middle" font-size="${r2(fs * 1.1)}">${rich(s.yLabel, fs * 1.1)}</text>`);
  named.forEach((q, i) => {
    const y = top + fs * 0.95 + i * rowH, mid = y + fs * 0.05;
    if (q.points) out.push(`<circle cx="${r2(legendX + fs * 0.8)}" cy="${r2(mid)}" r="1.5" fill="none" stroke="${q.color}" stroke-width="0.6"/>`);
    else if (q.fillTo) out.push(`<rect x="${r2(legendX)}" y="${r2(mid - fs * 0.32)}" width="${r2(fs * 1.6)}" height="${r2(fs * 0.64)}" fill="${q.color}" fill-opacity="0.25" stroke="${q.color}" stroke-width="0.8"/>`);
    else out.push(`<line x1="${r2(legendX)}" y1="${r2(mid)}" x2="${r2(legendX + fs * 1.6)}" y2="${r2(mid)}" stroke="${q.color}" stroke-width="${Math.max(q.width ?? 1, 1)}"${q.dash ? ` stroke-dasharray="${q.dash}"` : ''}/>`);
    out.push(`<text x="${r2(legendX + fs * 2.1)}" y="${r2(y + fs * 0.38)}">${rich(q.name!, fs)}</text>`);
  });
  if (s.callout) {
    const w = textWidth(s.callout.text, fs * 1.1), cx = Math.min(Math.max(px(s.callout.x), left + w / 2 + fs), right - w / 2 - fs);
    out.push(`<text x="${r2(cx)}" y="${r2(Math.max(top + fs * 1.5, Math.min(bottom - fs, py(s.callout.y))))}" text-anchor="middle" font-size="${r2(fs * 1.1)}" fill="${s.callout.color ?? INK}">${rich(s.callout.text, fs * 1.1)}</text>`);
  }
  if (s.footnote) out.push(`<text x="${r2(right)}" y="${r2(H - fs * 0.45)}" text-anchor="end" font-size="${r2(fs * 0.8)}" fill="#5a5a5a">${escapeXml(s.footnote)}</text>`);
  out.push('</g></svg>');
  return {
    svg: out.join(''), width: W, height: H, box: { left, right, top, bottom }, yRange: [yMin, yMax], px, py,
    dataX: (p) => (s.reverseX ? x0 + ((right - p) / (right - left)) * (x1 - x0) : x0 + ((p - left) / (right - left)) * (x1 - x0)),
    dataY: (p) => yMin + ((bottom - p) / (bottom - top)) * (yMax - yMin),
  };
}
