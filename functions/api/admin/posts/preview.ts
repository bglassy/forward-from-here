import { cookieValue, json, sameOrigin, verifySession } from '../../../../src/lib/security';
import { normalizeReflection, renderReflection } from '../../../../src/lib/reflection';
export const onRequestPost: PagesFunction<Env> = async ({request,env}) => {
  if (!sameOrigin(request) || !(await verifySession(env.SESSION_SECRET,cookieValue(request,'ffh_session')))) return json({error:'Unauthorized.'},401);
  const p = await request.json().catch(()=>null) as Record<string,unknown>|null;
  if(!p || typeof p.body!=='string' || p.body.length>100000) return json({error:'Invalid reflection.'},400);
  return json({html:renderReflection(p.body.split(/\r?\n\s*\r?\n/).map(x=>x.trim()).filter(Boolean),normalizeReflection(p))});
};
