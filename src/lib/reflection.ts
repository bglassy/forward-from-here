// A deliberately limited Markdown dialect: no raw HTML, images or arbitrary URI schemes.
export type Reflection = { format: 'legacy' | 'markdown' | 'structured'; source: string; reading: string; reading_date: string; source_url: string; closing: string };
export function safeUrl(value: string): string {
  try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : ''; } catch { return ''; }
}
export function escapeHtml(value: string): string { return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!)); }
export function normalizeReflection(input: Record<string, unknown>): Reflection {
  const str = (key: string, max: number) => typeof input[key] === 'string' ? (input[key] as string).trim().slice(0,max) : '';
  const date = str('reading_date',10);
  return {format: input.format === 'structured' ? 'structured' : input.format === 'markdown' ? 'markdown' : 'legacy', source:str('source',120), reading:str('reading',180), reading_date:/^\d{4}-\d{2}-\d{2}$/.test(date)?date:'', source_url:safeUrl(str('source_url',2000)), closing:str('closing',10000)};
}
export function decodeReflection(value: unknown): Reflection {
  try { const p = JSON.parse(String(value)); return normalizeReflection(p && typeof p === 'object' ? p : {}); } catch { return normalizeReflection({}); }
}
// Escape every literal span before inserting only fixed, trusted HTML tags.
function inline(text: string): string {
  const pattern = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`/g;
  let out = '', last = 0;
  for (const m of text.matchAll(pattern)) {
    out += escapeHtml(text.slice(last,m.index));
    if (m[1] !== undefined) { const url=safeUrl(m[2]); out += url ? '<a href="'+escapeHtml(url)+'">'+escapeHtml(m[1])+'</a>' : escapeHtml(m[0]); }
    else if (m[3] !== undefined) out += '<strong>'+escapeHtml(m[3])+'</strong>';
    else if (m[4] !== undefined) out += '<em>'+escapeHtml(m[4])+'</em>';
    else out += '<code>'+escapeHtml(m[5])+'</code>';
    last=m.index!+m[0].length;
  }
  return out+escapeHtml(text.slice(last));
}
export function markdown(text: string): string {
  const output: string[] = []; let paragraph: string[] = []; let list: string[] = []; let listType = '';
  const flush = () => { if(paragraph.length) output.push('<p>'+paragraph.map(inline).join('<br>')+'</p>'); paragraph=[]; if(list.length) output.push('<'+listType+'>'+list.map(x=>'<li>'+inline(x)+'</li>').join('')+'</'+listType+'>'); list=[]; listType=''; };
  for(const line of text.replace(/\r\n?/g,'\n').split('\n')) {
    const h=line.match(/^(#{1,6})\s+(.+)$/), li=line.match(/^\s*([-*]|\d+\.)\s+(.+)$/), quote=line.match(/^>\s?(.*)$/);
    if(!line.trim()){flush();continue;}
    if(h){flush();const level=Math.min(6,Math.max(2,h[1].length));output.push('<h'+level+'>'+inline(h[2])+'</h'+level+'>');}
    else if(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)){flush();output.push('<hr>');}
    else if(quote){flush();output.push('<blockquote>'+inline(quote[1])+'</blockquote>');}
    else if(li){const type=/^\d/.test(li[1])?'ol':'ul';if(paragraph.length||listType&&listType!==type)flush();listType=type;list.push(li[2]);}
    else {if(list.length)flush();paragraph.push(line);}
  }
  flush();return output.join('');
}
export function renderReflection(content: string[], r: Reflection): string {
  if(r.format==='legacy') return content.map(p=>'<p>'+escapeHtml(p).replace(/\n/g,'<br>')+'</p>').join('');
  const body=markdown(content.join('\n\n'));
  if(r.format==='markdown') return body;
  const source = r.source || r.reading || r.reading_date || r.source_url;
  const attribution = [r.source ? escapeHtml(r.source) : '', r.reading ? '<span class="reflection-reading" style="font-weight:600">'+escapeHtml(r.reading)+'</span>' : '', r.reading_date ? escapeHtml(r.reading_date) : ''].filter(Boolean).join(' — ');
  const inspiration = source ? '<section class="reflection-inspiration"><h2>The Inspiration</h2><p>Inspired by '+(r.source_url?'<a href="'+escapeHtml(r.source_url)+'">'+(attribution||'the original reading')+'</a>':attribution)+'</p></section>' : '';
  return inspiration+'<section class="reflection-main"><h2>The Reflection</h2>'+body+'</section>'+(r.closing?'<section class="reflection-closing"><h2>Forward From Here</h2>'+markdown(r.closing)+'</section>':'')+'<p class="reflection-signature"><em>One day, one reflection, one step forward.</em></p>';
}
export function reflectionText(content: string[], r: Reflection): string {
  if(r.format!=='structured') return content.join('\n\n');
  return [r.source||r.reading||r.source_url||r.reading_date ? ['THE INSPIRATION',r.source,r.reading,r.reading_date,r.source_url].filter(Boolean).join('\n'):'','THE REFLECTION\n\n'+content.join('\n\n'),r.closing?'FORWARD FROM HERE\n\n'+r.closing:'','One day, one reflection, one step forward.'].filter(Boolean).join('\n\n');
}
