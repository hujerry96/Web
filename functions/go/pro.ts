// GET /go/pro?src=<來源>&lang=zh|en → 記一次購買點擊，再轉到 Polar 結帳。
// 爬蟲不送去 Polar（每次開啟結帳連結都會產生一筆結帳紀錄），改導向產品頁價格區。
import type { Env } from '../../server/reviews';
import { SPECTRA } from '../../src/lib/spectra';

const SOURCES = new Set(['product-page', 'download-page', 'tools', 'app', 'uvvis-tool']);
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|curl|wget|python-requests|monitor/i;

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const raw = url.searchParams.get('src') ?? '';
  const src = SOURCES.has(raw) ? raw : 'other';
  const locale = url.searchParams.get('lang') === 'zh' ? 'zh' : 'en';
  const ua = request.headers.get('User-Agent') ?? '';

  const go = (to: string) => new Response(null, {
    status: 302,
    headers: { Location: to, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  });
  if (!ua || BOT.test(ua)) return go(`${url.origin}/${locale}/spectra-studio/#pricing`);

  // 統計失敗不能擋住購買。
  context.waitUntil(
    env.REVIEWS_DB.prepare(
      `INSERT INTO buy_clicks (day, src, locale, n) VALUES (?, ?, ?, 1)
       ON CONFLICT (day, src, locale) DO UPDATE SET n = n + 1`,
    ).bind(new Date().toISOString().slice(0, 10), src, locale).run()
      .catch((err: unknown) => console.error('buy click not counted', err)),
  );
  return go(`${SPECTRA.buyUrl}?utm_source=${src === 'app' ? 'app' : 'hulab'}&utm_medium=${src === 'app' ? 'desktop' : 'site'}&utm_campaign=${src}`);
};
