import { json } from '../../../src/lib/security';

function readContent(body: unknown): string[] {
  if (typeof body !== 'string') return [];
  try {
    const value: unknown = JSON.parse(body);
    if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  } catch { /* older posts may store paragraphs as plain text */ }
  return body.split(/\r?\n\r?\n/).map((part) => part.trim()).filter(Boolean);
}

function postView(row: Record<string, unknown>, author: string) {
  const content = readContent(row.body);
  return {
    id: row.id, slug: row.slug, title: row.title, excerpt: row.excerpt,
    content, date: String(row.published_at ?? row.created_at ?? '').slice(0, 10),
    published: row.status === 'published', featured: Boolean(row.featured),
    cover_image: row.cover_image, author,
    read_time: Math.max(1, Math.ceil(content.join(' ').split(/\s+/).filter(Boolean).length / 220)),
    newsletter_sent_at: row.newsletter_sent_at ?? null,
    newsletter_recipient_count: row.newsletter_recipient_count ?? 0,
  };
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const [{ results }, authorRow] = await Promise.all([
    env.DB.prepare("SELECT id,slug,title,excerpt,body,cover_image,status,published_at,created_at,featured,newsletter_sent_at,newsletter_recipient_count FROM posts WHERE status='published' ORDER BY COALESCE(published_at,created_at) DESC").all<Record<string, unknown>>(),
    env.DB.prepare("SELECT value FROM settings WHERE key='author'").first<{ value: string }>(),
  ]);
  return json({ posts: results.map((row: Record<string, unknown>) => postView(row, authorRow?.value ?? '')) });
};
