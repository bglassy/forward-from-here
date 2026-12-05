import { json, verifySession } from '../../../src/lib/security';
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const token=request.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith('ffh_session='))?.slice(12);
  if (!(await verifySession(env.SESSION_SECRET,token))) return json({error:'Unauthorized.'},401);
  const origin=request.headers.get('origin'); if(origin && origin!==new URL(request.url).origin)return json({error:'Request not allowed.'},403);
  const response=json({ok:true});response.headers.append('set-cookie','ffh_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0');return response;
};
