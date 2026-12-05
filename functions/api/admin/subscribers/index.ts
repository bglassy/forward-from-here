import { cookieValue, json, sameOrigin, verifySession } from '../../../../src/lib/security';
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request) || !(await verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session')))) return json({ error: 'Unauthorized.' }, 401);
  const { results } = await env.DB.prepare('SELECT id,email,created_at,subscribed_at,unsubscribed_at,active,source FROM subscribers ORDER BY COALESCE(subscribed_at,created_at) DESC').all();
  return json({ subscribers: results });
};
