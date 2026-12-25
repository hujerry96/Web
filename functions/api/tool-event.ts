// POST /api/tool-event → 線上工具的匿名計數（載入檔案、匯出、想要的付費功能）。
// 和購買點擊共用 buy_clicks 表，src 以「工具:動作」表示。只存每日累計，不存 IP、Cookie、檔名或數據。
import { type Env, allowedOrigin, json } from '../../server/reviews';
import { TOOL_EVENTS } from '../../src/lib/tool-events';

const BOT = /bot|crawl|spider|slurp|preview|headless|curl|wget|python-requests|monitor/i;

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!allowedOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (Number(request.headers.get('Content-Length') ?? 0) > 500) return json({ error: 'too_large' }, 413);
  let body: { tool?: unknown; event?: unknown; lang?: unknown };
  try { body = await request.json(); } catch { return json({ error: 'bad_request' }, 400); }
  const events = typeof body?.tool === 'string' && Object.hasOwn(TOOL_EVENTS, body.tool) ? TOOL_EVENTS[body.tool as keyof typeof TOOL_EVENTS] : null;
  if (!events || typeof body.event !== 'string' || !(events as readonly string[]).includes(body.event)) return json({ error: 'unknown_event' }, 400);
  const ua = request.headers.get('User-Agent') ?? '';
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
  try {
    await env.REVIEWS_DB.prepare(
      `INSERT INTO buy_clicks (day, src, locale, n) VALUES (?, ?, ?, 1)
       ON CONFLICT (day, src, locale) DO UPDATE SET n = n + 1`,
    ).bind(new Date().toISOString().slice(0, 10), `${body.tool}:${body.event}`, body.lang === 'zh' ? 'zh' : 'en').run();
  } catch (err) {
    console.error('tool event not counted', err);
    return json({ error: 'not_counted' }, 503);
  }
  return new Response(null, { status: 204 });
};
