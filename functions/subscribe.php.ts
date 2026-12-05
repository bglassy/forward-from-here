import { emailIsValid, json } from '../src/lib/security';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let email = '';
  try {
    const type = request.headers.get('content-type') ?? '';
    if (type.includes('application/json')) email = String((await request.json() as { email?: unknown }).email ?? '');
    else email = String((await request.formData()).get('email') ?? '');
  } catch { /* invalid submission */ }
  email = email.trim().toLowerCase();
  if (!emailIsValid(email)) return json({ ok: false, message: 'Please enter a valid email address.' }, 400);
  const now = new Date().toISOString();
  await env.DB.prepare("INSERT INTO subscribers (id,email,created_at,subscribed_at,active,source) VALUES (?,?,?, ?,1,'website') ON CONFLICT(email) DO UPDATE SET active=1,subscribed_at=excluded.subscribed_at,unsubscribed_at=NULL,unsubscribed_by=NULL")
    .bind(crypto.randomUUID(), email, now, now).run();
  // Single opt-in: subscription becomes active immediately; welcome email is best effort.
  return json({ ok: true, message: 'Thanks — you’re on the list.' }, 201);
};
