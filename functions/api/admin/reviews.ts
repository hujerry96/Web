// 審核 API（需要 Authorization: Bearer <ADMIN_PASSWORD>）
// GET  /api/admin/reviews?status=pending|approved|rejected|all
// POST /api/admin/reviews  { id, action: 'approve' | 'reject' | 'delete' }
import { type Env, authorized, json } from '../../../server/reviews';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await authorized(request, env);
  if (denied) return denied;
  const status = new URL(request.url).searchParams.get('status') ?? 'pending';
  const where = ['pending', 'approved', 'rejected'].includes(status) ? 'WHERE status = ?' : '';
  const stmt = env.REVIEWS_DB.prepare(
    `SELECT id, product, rating, comment, name, field, locale, status, created_at, reviewed_at
     FROM reviews ${where} ORDER BY created_at DESC LIMIT 200`,
  );
  const { results } = await (where ? stmt.bind(status) : stmt).all();
  return json({ reviews: results });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await authorized(request, env);
  if (denied) return denied;
  let body: { id?: unknown; action?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const id = Number(body.id);
  if (!Number.isInteger(id) || id < 1) return json({ error: 'bad_id' }, 400);
  const now = new Date().toISOString();
  if (body.action === 'delete') {
    await env.REVIEWS_DB.prepare('DELETE FROM reviews WHERE id = ?').bind(id).run();
  } else if (body.action === 'approve' || body.action === 'reject') {
    await env.REVIEWS_DB.prepare('UPDATE reviews SET status = ?, reviewed_at = ? WHERE id = ?')
      .bind(body.action === 'approve' ? 'approved' : 'rejected', now, id).run();
  } else {
    return json({ error: 'bad_action' }, 400);
  }
  return json({ ok: true });
};
