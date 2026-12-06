import { normalizeReflection, decodeReflection } from '../../../../src/lib/reflection';
import { cookieValue, json, sameOrigin, slugify, verifySession } from '../../../../src/lib/security';

async function permitted(request: Request, env: Env) {
  return sameOrigin(request) && verifySession(env.SESSION_SECRET, cookieValue(request, 'ffh_session'));
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await permitted(request, env))) return json({ error: 'Unauthorized.' }, 401);
  const { results } = await env.DB.prepare('SELECT id,slug,title,excerpt,body,cover_image,status,published_at,created_at,updated_at,featured,newsletter_sent_at,newsletter_recipient_count,reflection_json FROM posts ORDER BY COALESCE(published_at,created_at) DESC').all();
  const posts = results.map((row: Record<string, unknown>) => {
    let content: string[] = [];
    try { const data: unknown = JSON.parse(String(row.body)); if (Array.isArray(data)) content = data.filter((p): p is string => typeof p === 'string'); } catch { content = String(row.body ?? '').split(/\r?\n\r?\n/).filter(Boolean); }
    return { ...row, ...decodeReflection(row.reflection_json), content, date: String(row.published_at ?? row.created_at ?? '').slice(0, 10) };
  });
  return json({ posts });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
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
  const id = crypto.randomUUID(), now = new Date().toISOString(), publishedAt = status === 'published' ? (typeof p.date === 'string' && /^\d{4}-\d\d-\d\d$/.test(p.date) ? p.date + 'T12:00:00.000Z' : now) : null;
  try {
    await env.DB.prepare('INSERT INTO posts (id,slug,title,excerpt,body,cover_image,status,published_at,updated_at,created_at,featured,reflection_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, slug, title, excerpt, body, cover, status, publishedAt, now, now, featured, reflection).run();
  } catch { return json({ error: 'That slug is already in use.' }, 409); }
  return json({ id, slug }, 201);
};
