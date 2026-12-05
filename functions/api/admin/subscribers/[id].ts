import { cookieValue, json, sameOrigin, verifySession } from '../../../../src/lib/security';
export const onRequestPut: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!sameOrigin(request) || !(await verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session')))) return json({ error: 'Unauthorized.' }, 401);
  const action = await request.json().catch(() => ({})) as { action?: string };
  if (action.action !== 'unsubscribe') return json({ error: 'Unsupported action.' }, 400);
  const result = await env.DB.prepare("UPDATE subscribers SET active=0,unsubscribed_at=?,unsubscribed_by='admin' WHERE id=? AND active=1").bind(new Date().toISOString(), params.id).run();
  return result.meta.changes ? json({ ok: true }) : json({ error: 'Active subscriber not found.' }, 404);
};
export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!sameOrigin(request) || !(await verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session')))) return json({ error: 'Unauthorized.' }, 401);
  const result = await env.DB.prepare('DELETE FROM subscribers WHERE id=?').bind(params.id).run();
  return result.meta.changes ? json({ ok: true }) : json({ error: 'Subscriber not found.' }, 404);
};
