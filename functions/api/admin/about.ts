import { cookieValue, json, sameOrigin, verifySession } from '../../../src/lib/security';
export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request) || !(await verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session')))) return json({ error: 'Unauthorized.' }, 401);
  const data = await request.json().catch(() => null) as { paragraphs?: unknown } | null;
  if (!data || !Array.isArray(data.paragraphs) || data.paragraphs.length > 100 || data.paragraphs.some((p) => typeof p !== 'string' || p.length > 5000)) return json({ error: 'About page must be a list of up to 100 text paragraphs.' }, 400);
  await env.DB.prepare("INSERT INTO settings(key,value) VALUES ('about_json',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(data.paragraphs)).run();
  return json({ ok: true });
};
