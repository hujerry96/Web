// GET  /api/reviews?product=spectra-studio  → 已通過的評價與統計
// POST /api/reviews                         → 送出評價（一般評價直接公開，可疑的留待審核）
import { type Env, PRODUCTS, json, dailyIpHash, allowedOrigin, clean, notifyNewReview, looksSuspicious } from '../../server/reviews';

const MAX_PER_DAY = 3;

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const product = new URL(request.url).searchParams.get('product') ?? 'spectra-studio';
  if (!PRODUCTS.has(product)) return json({ error: 'unknown_product' }, 400);
  const [list, stats] = await Promise.all([
    env.REVIEWS_DB.prepare(
      `SELECT id, rating, comment, name, field, locale, created_at FROM reviews
       WHERE product = ? AND status = 'approved' ORDER BY created_at DESC LIMIT 60`,
    ).bind(product).all(),
    env.REVIEWS_DB.prepare(
      `SELECT COUNT(*) AS count, ROUND(AVG(rating), 2) AS average FROM reviews
       WHERE product = ? AND status = 'approved'`,
    ).bind(product).first<{ count: number; average: number | null }>(),
  ]);
  return json(
    { count: stats?.count ?? 0, average: stats?.average ?? null, reviews: list.results },
    200,
    { 'Cache-Control': 'no-cache' },
  );
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!allowedOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!(request.headers.get('Content-Type') ?? '').includes('application/json')) return json({ error: 'bad_request' }, 415);
  if (Number(request.headers.get('Content-Length') ?? 0) > 8000) return json({ error: 'too_large' }, 413);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  // 隱藏欄位：真人看不到也不會填，機器人常會填；假裝成功，不存。
  if (clean(body.website, 200)) return json({ ok: true });

  const product = clean(body.product, 40) || 'spectra-studio';
  const rating = Number(body.rating);
  const comment = clean(body.comment, 1000);
  const name = clean(body.name, 40);
  const field = clean(body.field, 80);
  const locale = body.locale === 'zh' ? 'zh' : 'en';

  if (!PRODUCTS.has(product)) return json({ error: 'unknown_product' }, 400);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: 'rating' }, 400);
  if ([...comment].length < 10) return json({ error: 'comment' }, 400);

  const ipHash = await dailyIpHash(request.headers.get('CF-Connecting-IP') ?? 'unknown');
  const sent = await env.REVIEWS_DB.prepare(
    `SELECT COUNT(*) AS n FROM reviews WHERE ip_hash = ? AND created_at >= ?`,
  ).bind(ipHash, new Date(Date.now() - 86_400_000).toISOString()).first<{ n: number }>();
  if ((sent?.n ?? 0) >= MAX_PER_DAY) return json({ error: 'rate_limited' }, 429);

  const status = looksSuspicious(comment, name, field) ? 'pending' : 'approved';
  const createdAt = new Date().toISOString().slice(0, 19) + 'Z';
  const inserted = await env.REVIEWS_DB.prepare(
    `INSERT INTO reviews (product, rating, comment, name, field, locale, ip_hash, status, created_at, reviewed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
  ).bind(product, rating, comment, name, field, locale, ipHash, status, createdAt, status === 'approved' ? createdAt : null)
    .first<{ id: number }>();
  // 寄通知信在回應之後背景進行，不讓訪客等。
  context.waitUntil(notifyNewReview(env, new URL(request.url).origin, { rating, comment, name, field, locale, status }));
  return json({
    ok: true,
    status,
    review: status === 'approved' ? { id: inserted?.id, rating, comment, name, field, locale, created_at: createdAt } : undefined,
  }, 201);
};
