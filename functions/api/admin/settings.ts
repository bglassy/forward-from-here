import { cookieValue, json, sameOrigin, verifySession } from '../../../src/lib/security';

const allowed = ['site_title','hero_heading','hero_subheading','author','site_private','show_subscribe','accent','navy','footer_line','x_url','facebook_url'];
export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request) || !(await verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session')))) return json({ error: 'Unauthorized.' }, 401);
  const data = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!data) return json({ error: 'Invalid JSON.' }, 400);
  const statements = allowed.filter((key) => typeof data[key] === 'string').map((key) =>
    env.DB.prepare('INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(key, String(data[key]).slice(0, 1000)));
  await env.DB.batch(statements);
  return json({ ok: true });
};
