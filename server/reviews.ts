// 評價 API 共用的小工具（Pages Functions 打包時會一起帶入）。

export interface Env {
  REVIEWS_DB: D1Database;
  ADMIN_PASSWORD?: string;
  /** Resend 的 API 金鑰與收件信箱（都是 secret，沒設定就不寄通知）。 */
  RESEND_API_KEY?: string;
  NOTIFY_EMAIL?: string;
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

/** 有新評價時寄通知信給站長（Resend；收件人必須是 Resend 帳號的信箱）。
 *  失敗只記錄，不影響評價本身的儲存。 */
export async function notifyNewReview(env: Env, siteOrigin: string, review: {
  rating: number; comment: string; name: string; field: string; locale: string;
}): Promise<void> {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return;
  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
  const text = [
    `Spectra Studio 有一則新評價等待審核。`,
    ``,
    `星等：${stars}（${review.rating}/5）`,
    `名稱：${review.name || '匿名'}`,
    `研究領域：${review.field || '（未填）'}`,
    `語言：${review.locale}`,
    ``,
    review.comment,
    ``,
    `審核：${siteOrigin}/admin/reviews/`,
  ].join('\n');
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Hu Lab Reviews <onboarding@resend.dev>',
        to: [env.NOTIFY_EMAIL],
        subject: `新評價待審核 ${stars} Spectra Studio`,
        text,
      }),
    });
    if (!res.ok) console.error('review notify failed', res.status, await res.text());
  } catch (err) {
    console.error('review notify error', err);
  }
}
