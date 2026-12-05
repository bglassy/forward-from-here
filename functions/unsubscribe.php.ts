import { verifyEmailToken } from '../src/lib/security';

function response(html: string, status = 200) {
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

function page(message: string, token: string) {
  const safeToken = token.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Email preferences · Forward From Here</title><link rel="stylesheet" href="/assets/css/site.css"></head><body><main class="gate-page"><section class="gate-card"><img src="/assets/img/logo.webp" alt="Forward From Here"><h1>Email preferences</h1><p>' + message + '</p><form class="gate-form" method="post"><input type="hidden" name="token" value="' + safeToken + '"><button class="button button-orange" type="submit">Unsubscribe</button></form></section></main></body></html>';
  return response(html);
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const token = new URL(request.url).searchParams.get('token') ?? '';
  if (!(await verifyEmailToken(env.SESSION_SECRET, token))) return response('<h1>This unsubscribe link is invalid or expired.</h1>', 400);
  return page('Confirm that you want to stop receiving reflections by email.', token);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const form = await request.formData();
  const token = String(form.get('token') ?? '');
  const email = await verifyEmailToken(env.SESSION_SECRET, token);
  if (!email) return response('<h1>This unsubscribe link is invalid or expired.</h1>', 400);
  await env.DB.prepare("UPDATE subscribers SET active=0,unsubscribed_at=?,unsubscribed_by='subscriber' WHERE email=? COLLATE NOCASE").bind(new Date().toISOString(), email).run();
  return response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribed · Forward From Here</title><link rel="stylesheet" href="/assets/css/site.css"></head><body><main class="gate-page"><section class="gate-card"><h1>You’re unsubscribed</h1><p>You will no longer receive email reflections from Forward From Here.</p></section></main></body></html>');
};
