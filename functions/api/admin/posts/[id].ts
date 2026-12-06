import { normalizeReflection } from '../../../../src/lib/reflection';
import { cookieValue, json, sameOrigin, slugify, verifySession } from '../../../../src/lib/security';

async function permitted(request: Request, env: Env) {
  return sameOrigin(request) && verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session'));
}

export const onRequestPut: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!(await permitted(request, env))) return json({ error: 'Unauthorized.' }, 401);
  let p: Record<string, unknown>;
  try { p = await request.json() as Record<string, unknown>; } catch { return json({ error: 'Invalid JSON.' }, 400); }
  const title = typeof p.title === 'string' ? p.title.trim().slice(0, 180) : '';
  const slug = slugify(typeof p.slug === 'string' && p.slug.trim() ? p.slug : title);
  const excerpt = typeof p.excerpt === 'string' ? p.excerpt.trim().slice(0, 500) : '';
  const paragraphs = Array.isArray(p.content) ? p.content.filter((v): v is string => typeof v === 'string') : typeof p.body === 'string' ? p.body.split(/\r?\n\r?\n/).filter(Boolean) : [];
  const body = JSON.stringify(paragraphs.slice(0, 300).map((v) => v.slice(0, 10000)));
  const reflection = JSON.stringify(normalizeReflection(p));
  const status = p.status === 'published' ? 'published' : 'draft';
  const featured = p.featured === true || p.featured === 'true' || p.featured === '1' ? 1 : 0;
  const cover = typeof p.cover_image === 'string' && p.cover_image.startsWith('/') ? p.cover_image.slice(0, 500) : null;
  if (!title || !slug || !paragraphs.length || body.length > 100000) return json({ error: 'Title, slug, and post content are required.' }, 400);
  const old = await env.DB.prepare('SELECT published_at FROM posts WHERE id=?').bind(params.id).first<{ published_at: string | null }>();
  if (!old) return json({ error: 'Post not found.' }, 404);
  const date = typeof p.date === 'string' && /^\d{4}-\d\d-\d\d$/.test(p.date) ? p.date + 'T12:00:00.000Z' : old.published_at ?? new Date().toISOString();
  try {
    await env.DB.prepare('UPDATE posts SET slug=?,title=?,excerpt=?,body=?,cover_image=?,status=?,published_at=?,updated_at=?,featured=?,reflection_json=? WHERE id=?')
      .bind(slug, title, excerpt, body, cover, status, status === 'published' ? date : null, new Date().toISOString(), featured, reflection, params.id).run();
  } catch { return json({ error: 'That slug is already in use.' }, 409); }
  return json({ ok: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!(await permitted(request, env))) return json({ error: 'Unauthorized.' }, 401);
  const result = await env.DB.prepare('DELETE FROM posts WHERE id=?').bind(params.id).run();
  return result.meta.changes ? json({ ok: true }) : json({ error: 'Post not found.' }, 404);
};
