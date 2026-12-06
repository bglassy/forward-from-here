import { decodeReflection, renderReflection } from '../../../src/lib/reflection';
import { json } from '../../../src/lib/security';

export const onRequestGet: PagesFunction<Env> = async ({ env, params }) => {
  const [row, author] = await Promise.all([
    env.DB.prepare("SELECT id,slug,title,excerpt,body,cover_image,status,published_at,created_at,featured,reflection_json FROM posts WHERE slug=? AND status='published'").bind(params.slug).first<Record<string, unknown>>(),
    env.DB.prepare("SELECT value FROM settings WHERE key='author'").first<{ value: string }>(),
  ]);
  if (!row) return json({ error: 'Post not found.' }, 404);
  let content: string[] = [];
  try {
    const parsed: unknown = JSON.parse(String(row.body));
    if (Array.isArray(parsed)) content = parsed.filter((item): item is string => typeof item === 'string');
  } catch { content = String(row.body ?? '').split(/\r?\n\r?\n/).map((p) => p.trim()).filter(Boolean); }
  const date = String(row.published_at ?? row.created_at ?? '').slice(0, 10);
  const reflection = decodeReflection(row.reflection_json);
  return json({ ...row, content, html: renderReflection(content, reflection), date, author: author?.value ?? '', read_time: Math.max(1, Math.ceil(content.join(' ').split(/\s+/).filter(Boolean).length / 220)) });
};
