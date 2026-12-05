import { cookieHeader, json, safeEqual, sameOrigin, signSession } from '../../../src/lib/security';
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request)) return json({ error:'Request not allowed.' },403);
  let password = '';
  try { const data = await request.json() as { password?: unknown }; if (typeof data.password === 'string') password = data.password; } catch { /* malformed input */ }
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET || !safeEqual(password, env.ADMIN_PASSWORD)) return json({ error:'Invalid credentials.' },401);
  const token=await signSession(env.SESSION_SECRET, Date.now()+8*60*60*1000,'admin');
  const response=json({ok:true});response.headers.append('set-cookie',cookieHeader('ffh_session',token,28800));
  return response;
};
