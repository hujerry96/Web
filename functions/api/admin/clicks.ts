// GET /api/admin/clicks → 近 90 天的購買點擊，依來源與語言加總（需要 ADMIN_PASSWORD）
import { type Env, authorized, json } from '../../../server/reviews';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await authorized(request, env);
  if (denied) return denied;
  const since = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
  const { results } = await env.REVIEWS_DB.prepare(
    `SELECT src, locale, SUM(n) AS d90, SUM(CASE WHEN day > ? THEN n ELSE 0 END) AS d30
     FROM buy_clicks WHERE day > ? GROUP BY src, locale ORDER BY d90 DESC`,
  ).bind(since(30), since(90)).all();
  return json({ clicks: results });
};
