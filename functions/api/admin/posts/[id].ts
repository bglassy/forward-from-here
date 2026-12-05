import { json, slugify, verifySession } from '../../../../src/lib/security';
async function permitted(request:Request,env:Env){const origin=request.headers.get('origin');const token=request.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith('ffh_session='))?.slice(12);return (!origin||origin===new URL(request.url).origin)&&verifySession(env.SESSION_SECRET,token)}
export const onRequestPut: PagesFunction<Env> = async ({request,env,params}) => {
  if(!(await permitted(request,env)))return json({error:'Unauthorized.'},401);let p:any;try{p=await request.json()}catch{return json({error:'Invalid JSON.'},400)}
  const title=typeof p.title==='string'?p.title.trim().slice(0,180):'',body=typeof p.body==='string'?p.body.slice(0,100000):'',slug=slugify(typeof p.slug==='string'?p.slug:title),excerpt=typeof p.excerpt==='string'?p.excerpt.trim().slice(0,500):'',status=p.status==='published'?'published':'draft',cover=typeof p.cover_image==='string'&&p.cover_image.startsWith('/')?p.cover_image.slice(0,500):null;
  if(!title||!body||!slug)return json({error:'Title, slug, and body are required.'},400);
  const old=await env.DB.prepare('SELECT published_at FROM posts WHERE id=?').bind(params.id).first();if(!old)return json({error:'Post not found.'},404);
  try{await env.DB.prepare('UPDATE posts SET slug=?,title=?,excerpt=?,body=?,cover_image=?,status=?,published_at=?,updated_at=? WHERE id=?').bind(slug,title,excerpt,body,cover,status,status==='published'?(old.published_at??new Date().toISOString()):null,new Date().toISOString(),params.id).run()}catch{return json({error:'That slug is already in use.'},409)}
  return json({ok:true});
};
export const onRequestDelete: PagesFunction<Env> = async ({request,env,params}) => {if(!(await permitted(request,env)))return json({error:'Unauthorized.'},401);const r=await env.DB.prepare('DELETE FROM posts WHERE id=?').bind(params.id).run();return r.meta.changes?json({ok:true}):json({error:'Post not found.'},404)};
