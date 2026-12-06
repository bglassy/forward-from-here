import { decodeReflection, renderReflection, reflectionText } from '../../../src/lib/reflection';
import { cookieValue, json, sameOrigin, signEmailToken, verifySession } from '../../../src/lib/security';

type PostRow = { id: string; title: string; slug: string; excerpt: string; body: string; reflection_json: string; published_at: string | null; newsletter_sent_at: string | null };
function paragraphs(value: string): string[] { try { const v: unknown = JSON.parse(value); if (Array.isArray(v)) return v.filter((x): x is string => typeof x === 'string'); } catch { /* plain text */ } return value.split(/\r?\n\r?\n/).filter(Boolean); }
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]!)); }

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request) || !(await verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session')))) return json({ error: 'Unauthorized.' }, 401);
  return json({ configured: Boolean(env.RESEND_API_KEY) });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request) || !(await verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session')))) return json({ error: 'Unauthorized.' }, 401);
  if (!env.RESEND_API_KEY) return json({ error: 'Add RESEND_API_KEY in Cloudflare Pages settings before sending.' }, 503);
  const input = await request.json().catch(() => null) as { postId?: string; testEmail?: string } | null;
  if (!input) return json({ error: 'Invalid JSON.' }, 400);
  const settingsRows = await env.DB.prepare('SELECT key,value FROM settings WHERE key IN (\'newsletter_from_name\',\'newsletter_from_email\',\'newsletter_reply_to\',\'author\')').all<{key:string;value:string}>();
  const settings = Object.fromEntries(settingsRows.results.map((row: { key: string; value: string }) => [row.key, row.value]));
  const fromEmail = settings.newsletter_from_email || env.EMAIL_FROM.match(/<([^>]+)>/)?.[1] || 'hello@forwardfromhere.space';
  const fromName = settings.newsletter_from_name || 'Forward From Here';
  const from = fromName + ' <' + fromEmail + '>';
  const site = env.SITE_URL.replace(/\/$/, '');
  const post = input.postId ? await env.DB.prepare('SELECT id,title,slug,excerpt,body,reflection_json,published_at,newsletter_sent_at FROM posts WHERE id=?').bind(input.postId).first<PostRow>() : null;
  if (!input.testEmail && (!post || !post.published_at)) return json({ error: 'Choose a published reflection.' }, 400);
  if (post?.newsletter_sent_at) return json({ error: 'This reflection has already been sent to subscribers.' }, 409);
  const recipients = input.testEmail ? [input.testEmail.trim().toLowerCase()] : (await env.DB.prepare('SELECT id,email FROM subscribers WHERE active=1 ORDER BY subscribed_at').all<{id:string;email:string}>()).results;
  if (!recipients.length) return json({ error: 'There are no active subscribers.' }, 400);
  let sent = 0;
  for (const item of recipients) {
    const email = typeof item === 'string' ? item : item.email;
    const token = await signEmailToken(env.SESSION_SECRET, email);
    const unsubscribe = site + '/unsubscribe.php?token=' + encodeURIComponent(token);
    const content = post ? paragraphs(post.body) : [];
    const reflection = decodeReflection(post?.reflection_json);
    const subject = post ? post.title + ' · Forward From Here' : 'A test from Forward From Here';
    const bodyHtml = post ? '<h1>' + escapeHtml(post.title) + '</h1><p>' + escapeHtml(post.excerpt) + '</p>' + renderReflection(content, reflection) + '<p><a href="' + site + '/post.php?slug=' + encodeURIComponent(post.slug) + '">Read on the site</a></p>' : '<h1>Newsletter test</h1><p>Email delivery is connected.</p>';
    const result = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ from, to: [email], subject, html: bodyHtml + '<hr><p><a href="' + unsubscribe + '">Unsubscribe</a></p>', text: (post ? post.title + '\n\n' + reflectionText(content, reflection) + '\n\n' + site + '/post.php?slug=' + encodeURIComponent(post.slug) : 'Newsletter test') + '\n\nUnsubscribe: ' + unsubscribe, reply_to: settings.newsletter_reply_to || undefined, headers: { 'List-Unsubscribe': '<' + unsubscribe + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }) });
    if (!result.ok) {
      await env.DB.prepare('INSERT INTO newsletter_log(id,type,title,recipient,attempted_at,ok,sent,message) VALUES (?,?,?,?,?,0,?,?)').bind(crypto.randomUUID(), input.testEmail ? 'test' : 'post', subject, email, new Date().toISOString(), sent, 'Email provider returned HTTP ' + result.status).run();
      return json({ error: 'Email provider rejected the send (HTTP ' + result.status + ').', sent }, 502);
    }
    sent++;
  }
  const now = new Date().toISOString();
  if (post && !input.testEmail) await env.DB.prepare('UPDATE posts SET newsletter_sent_at=?,newsletter_recipient_count=? WHERE id=?').bind(now, sent, post.id).run();
  await env.DB.prepare('INSERT INTO newsletter_log(id,type,title,recipient,attempted_at,ok,sent,message) VALUES (?,?,?,?,?,1,?,?)').bind(crypto.randomUUID(), input.testEmail ? 'test' : 'post', post?.title ?? 'Test', input.testEmail ?? 'active subscribers', now, sent, 'Sent').run();
  return json({ ok: true, sent });
};
