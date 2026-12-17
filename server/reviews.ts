// 評價 API 共用的小工具（Pages Functions 打包時會一起帶入）。

export interface Env {
  REVIEWS_DB: D1Database;
  ADMIN_PASSWORD?: string;
}

export const PRODUCTS = new Set(['spectra-studio']);

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** 當天加鹽的 IP 雜湊：只用來限制送出次數，隔天就對不上，也無法還原。 */
export function dailyIpHash(ip: string): Promise<string> {
  const day = new Date().toISOString().slice(0, 10);
  return sha256Hex(`hulab-reviews:${day}:${ip}`);
}

/** 比對密碼時先各自雜湊再逐位元比較，避免時間差洩漏密碼內容。 */
export async function passwordMatches(given: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256Hex(given), sha256Hex(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** 只接受從本站送出的請求（瀏覽器會帶 Origin），擋掉別的網站代送。 */
export function allowedOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname;
    const self = new URL(request.url).hostname;
    return host === self || host === 'hulab.pages.dev' || host.endsWith('.hulab.pages.dev') || host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}

export function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max) : '';
}
