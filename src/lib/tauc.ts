// Tauc 能隙分析。換算與自動線性區和 Spectra Studio 桌面版（analysis.py）一致，
// 另外多了基線交點法與「選區敏感度」。
export const HC = 1239.841984;
export type UvUnit = 'abs' | 'T' | 'R';
export type Transition = 'direct' | 'indirect' | 'direct-forbidden' | 'indirect-forbidden';
export const EXPONENT: Record<Transition, number> = { direct: 2, indirect: 0.5, 'direct-forbidden': 2 / 3, 'indirect-forbidden': 1 / 3 };

/** 吸收度直接用；%T → −log10(T)；%R → Kubelka–Munk F(R)。飽和（T ≤ 0.05%）為 NaN。 */
export function toAbsorption(y: number[], unit: UvUnit, fraction = false): number[] {
  const k = fraction ? 1 : 100;
  if (unit === 'T') return y.map((v) => (v / k > 5e-4 ? -Math.log10(Math.min(v / k, 1)) : NaN));
  if (unit === 'R') return y.map((v) => { const r = Math.min(Math.max(v / k, 1e-4), 1); return (1 - r) ** 2 / (2 * r); });
  return y.slice();
}

export interface Line { slope: number; intercept: number; slopeErr: number; interceptErr: number; r2: number; n: number; cov: number }
export function linearFit(x: number[], y: number[]): Line {
  const n = x.length;
  const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { const dx = x[i] - mx, dy = y[i] - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
  const slope = sxx ? sxy / sxx : 0;
  const intercept = my - slope * mx;
  const rss = Math.max(0, syy - slope * sxy);
  const s2 = n > 2 ? rss / (n - 2) : 0;
  const varSlope = sxx ? s2 / sxx : 0;
  return { slope, intercept, slopeErr: Math.sqrt(varSlope), interceptErr: Math.sqrt(s2 / n + mx * mx * varSlope), r2: syy ? 1 - rss / syy : 0, n, cov: -mx * varSlope };
}

export interface TaucCurve { e: number[]; y: number[]; alpha: number[] }
/** 波長（nm）→ 光子能量由小到大的 (αhν)^n。thicknessUm 為 null 時用相對吸收，不影響能隙。 */
export function taucCurve(wavelength: number[], absorption: number[], transition: Transition, thicknessUm: number | null = null): TaucCurve {
  const n = EXPONENT[transition];
  const scale = thicknessUm ? 2.302585 / (thicknessUm * 1e-4) : 1;
  const rows = wavelength.map((w, i) => [HC / w, absorption[i] * scale] as const)
    .filter(([e, a]) => Number.isFinite(e) && e > 0 && Number.isFinite(a)).sort((a, b) => a[0] - b[0]);
  return { e: rows.map((r) => r[0]), alpha: rows.map((r) => r[1]), y: rows.map(([e, a]) => Math.max(a * e, 0) ** n) };
}

/**
 * 自動找線性區：取吸收邊上最陡的一段（切線法），而不是整條曲線裡 R² 最高的一段。
 * 吸收接近飽和後曲線會變緩，那裡也可能很直，但外插出來的能隙會偏低。
 * 斜率到頂後明顯下降就停，不再往高能量找。兩個吸收邊連在一起、後者更強時會選到後者，頁面有說明。
 */
export function autoRange(c: TaucCurve, widths: number[] = [0.4, 0.3, 0.2, 0.14], minPoints = 8): [number, number] | null {
  const max = Math.max(...c.y);
  if (!(max > 0) || c.y.length < minPoints + 2) return null;
  const x = c.e, y = c.y;
  const from = y.findIndex((v) => v >= 0.02 * max), to = y.length - 1 - [...y].reverse().findIndex((v) => v <= 0.97 * max);
  if (from < 0 || to - from + 1 < minPoints) return null;
  let best: { a: number; b: number; r2: number } | null = null;
  for (const width of widths) {
    const found: { a: number; b: number; r2: number; slope: number }[] = [];
    let b = from;
    for (let a = from; a <= to; a++) {
      while (b < to && x[b] < x[a] + width) b++;
      if (x[b] < x[a] + width * 0.95 && found.length) break;
      if (b - a + 1 < minPoints) continue;
      const f = linearFit(x.slice(a, b + 1), y.slice(a, b + 1));
      if (f.slope > 0 && -f.intercept / f.slope > Math.max(0, x[a] - 1)) found.push({ a, b, r2: f.r2, slope: f.slope });
    }
    if (!found.length) continue;
    const steepest = Math.max(...found.map((f) => f.slope));
    let edge = found[0];
    for (const f of found) {
      if (f.slope > edge.slope) edge = f;
      else if (edge.slope > 0.4 * steepest && f.slope < 0.8 * edge.slope) break;
    }
    // 最陡處附近斜率幾乎相同時，取其中最直的一段
    for (const f of found) if (f.slope >= 0.97 * edge.slope && Math.abs(x[f.a] - x[edge.a]) <= width && f.r2 > edge.r2) edge = { ...f, slope: Math.max(f.slope, edge.slope) };
    // 窄視窗要明顯更直才採用，否則寬的比較不受雜訊影響
    if (!best || 1 - edge.r2 < 0.5 * (1 - best.r2)) best = edge;
  }
  return best ? [x[best.a], x[best.b]] : null;
}

export interface TaucResult { eg: number; egErr: number; line: Line; baseline: Line | null; range: [number, number]; spread: [number, number] | null }
const slice = (c: TaucCurve, [a, b]: [number, number]) => {
  const idx = c.e.map((v, i) => (v >= a - 1e-9 && v <= b + 1e-9 ? i : -1)).filter((i) => i >= 0);
  return [idx.map((i) => c.e[i]), idx.map((i) => c.y[i])] as const;
};

/** 線性區外插到 y = 0；給了 baselineRange 時改用兩條直線的交點。 */
export function fitTauc(c: TaucCurve, range: [number, number], baselineRange: [number, number] | null = null): TaucResult | null {
  const [x, y] = slice(c, range);
  if (x.length < 4) return null;
  const line = linearFit(x, y);
  if (!(line.slope > 0)) return null;
  let baseline: Line | null = null;
  if (baselineRange) {
    const [bx, by] = slice(c, baselineRange);
    if (bx.length < 4) return null;
    baseline = linearFit(bx, by);
    if (!(line.slope > baseline.slope)) return null;
  }
  const cross = (l: Line) => (baseline ? (baseline.intercept - l.intercept) / (l.slope - baseline.slope) : -l.intercept / l.slope);
  const eg = cross(line);
  // Eg = −b/m；截距與斜率高度相關，誤差要帶共變異數，否則會高估
  const part = (l: Line, slope: number) => (l.interceptErr ** 2 + eg * eg * l.slopeErr ** 2 + 2 * eg * l.cov) / slope ** 2;
  const slope = line.slope - (baseline?.slope ?? 0);
  const egErr = Math.sqrt(Math.max(0, part(line, slope) + (baseline ? part(baseline, slope) : 0)));

  // 敏感度：線性區兩端各自移動 ±20% 寬度，看能隙會變多少。這通常比擬合誤差大得多
  const w = range[1] - range[0];
  const all: number[] = [];
  for (const a of [-0.2, 0, 0.2]) for (const b of [-0.2, 0, 0.2]) {
    const [sx, sy] = slice(c, [range[0] + a * w, range[1] + b * w]);
    if (sx.length < 4) continue;
    const l = linearFit(sx, sy);
    if (l.slope > (baseline?.slope ?? 0)) all.push(cross(l));
  }
  return { eg, egErr, line, baseline, range, spread: all.length > 1 ? [Math.min(...all), Math.max(...all)] : null };
}

/** 吸收峰位置（λmax）：以突出度過濾雜訊。 */
export function findMaxima(x: number[], y: number[], minProminence = 0.03): { x: number; y: number }[] {
  const n = y.length;
  if (n < 7) return [];
  const s = y.map((_, i) => { let t = 0, k = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { t += y[j]; k++; } return t / k; });
  const span = Math.max(...s) - Math.min(...s);
  const out: { x: number; y: number }[] = [];
  for (let i = 3; i < n - 3; i++) {
    if (!(s[i] > s[i - 1] && s[i] >= s[i + 1])) continue;
    let l = s[i], r = s[i];
    for (let j = i - 1; j >= 0 && s[j] <= s[i]; j--) l = Math.min(l, s[j]);
    for (let j = i + 1; j < n && s[j] <= s[i]; j++) r = Math.min(r, s[j]);
    if (s[i] - Math.max(l, r) >= minProminence * span) out.push({ x: x[i], y: y[i] });
  }
  return out;
}
