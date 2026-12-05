import { cookieHeader, safeEqual, signSession } from '../src/lib/security';

function safeReturn(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/unlock.php')) return '/';
  return value;
}

function page(message = '', returnTo = '/') {
  const warning = message ? '<p class="gate-error">' + message + '</p>' : '';
  const safeTarget = returnTo.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Private site · Forward From Here</title><link rel="stylesheet" href="/assets/css/site.css"></head><body><main class="gate-page"><section class="gate-card"><img src="/assets/img/logo.webp" alt="Forward From Here"><p class="eyebrow">A personal space</p><h1>Forward From Here</h1><p>This site is private while it’s being prepared. Enter the access code to continue.</p>' + warning + '<form class="gate-form" method="post"><input type="hidden" name="return" value="' + safeTarget + '"><label for="code">Access code</label><input id="code" type="password" name="code" required autocomplete="current-password"><button class="button button-orange" type="submit">Continue</button></form></section></main></body></html>';
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

export const onRequestGet: PagesFunction<Env> = async ({ request }) => {
  const url = new URL(request.url);
  return page('', safeReturn(url.searchParams.get('return')));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.SITE_ACCESS_CODE || !env.SESSION_SECRET) return page('Site access is not configured yet.', '/');
  const form = await request.formData();
  const returnTo = safeReturn(String(form.get('return') ?? '/'));
  if (!safeEqual(String(form.get('code') ?? ''), env.SITE_ACCESS_CODE)) return page('That access code is not correct.', returnTo);
  const token = await signSession(env.SESSION_SECRET, Date.now() + 30 * 24 * 60 * 60 * 1000, 'site');
  return new Response(null, { status: 303, headers: { location: returnTo, 'set-cookie': cookieHeader('ffh_site', token, 30 * 24 * 60 * 60) } });
};
