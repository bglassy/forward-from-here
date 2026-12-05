import { json } from '../../src/lib/security';

const defaults: Record<string, string> = {
  site_title: 'Forward From Here', hero_heading: 'Still Becoming',
  hero_subheading: 'Reflections on growth, recovery, and what comes next.',
  author: 'Braden Glasgow', site_private: 'true', show_subscribe: 'true',
  accent: '#f58220', navy: '#062d50',
  footer_line: 'Reflections • Growth • A Better Direction', x_url: '', facebook_url: '',
};

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare('SELECT key,value FROM settings').all<{ key: string; value: string }>();
  const settings = { ...defaults };
  for (const row of results) if (row.key in defaults) settings[row.key] = row.value;
  const aboutRow = results.find((row: { key: string; value: string }) => row.key === 'about_json');
  let about: string[] = [];
  try { const parsed: unknown = JSON.parse(aboutRow?.value ?? '[]'); if (Array.isArray(parsed)) about = parsed.filter((p): p is string => typeof p === 'string'); } catch { /* use an empty About section until data is repaired */ }
  return json({ settings, about });
};
