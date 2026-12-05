import { cookieValue, verifySession } from '../src/lib/security';

const openPaths = new Set(['/unlock.php', '/api/site', '/api/subscribe', '/subscribe.php', '/unsubscribe.php']);

export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  const url = new URL(request.url);
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/_astro/') ||
      url.pathname === '/favicon.svg' || openPaths.has(url.pathname) ||
      url.pathname.startsWith('/api/admin/') || url.pathname === '/admin' ||
      url.pathname === '/admin/' || url.pathname === '/admin.html' ||
      url.pathname === '/admin/index.html') return next();

  let isPrivate = true;
  try {
    const setting = await env.DB.prepare("SELECT value FROM settings WHERE key='site_private'").first<{ value: string }>();
    isPrivate = setting?.value !== 'false' && setting?.value !== '0';
  } catch { return new Response('Site storage is not connected.', { status: 503 }); }
  if (!isPrivate || await verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_site'), Date.now(), 'site')) return next();

  if (request.method !== 'GET' && request.method !== 'HEAD') return Response.redirect(new URL('/unlock.php', request.url), 303);
  const target = url.pathname + url.search;
  return Response.redirect(new URL('/unlock.php?return=' + encodeURIComponent(target), request.url), 302);
};
