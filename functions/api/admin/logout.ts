import { cookieHeader, cookieValue, json, sameOrigin, verifySession } from '../../../src/lib/security';
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const token=cookieValue(request,'ffh_session');
  if (!(await verifySession(env.SESSION_SECRET,token))) return json({error:'Unauthorized.'},401);
  if(!sameOrigin(request))return json({error:'Request not allowed.'},403);
  const response=json({ok:true});response.headers.append('set-cookie',cookieHeader('ffh_session','',0));return response;
};
