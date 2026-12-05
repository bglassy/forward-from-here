import { emailIsValid, json, signEmailToken } from '../../src/lib/security';
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const origin=request.headers.get('origin');
  if(origin&&origin!==new URL(request.url).origin)return json({ok:false,message:'Request not allowed.'},403);
  let email='';
  try { const contentType=request.headers.get('content-type')??''; email=contentType.includes('application/json')?String((await request.json() as {email?:unknown}).email??''):String((await request.formData()).get('email')??''); }
  catch { return json({ok:false,message:'Please enter a valid email address.'},400); }
  email=email.trim().toLowerCase();
  if(!emailIsValid(email))return json({ok:false,message:'Please enter a valid email address.'},400);
  const now=new Date().toISOString();
  await env.DB.prepare("INSERT INTO subscribers (id,email,created_at,subscribed_at,active,source) VALUES (?,?,?, ?,1,'website') ON CONFLICT(email) DO UPDATE SET active=1,subscribed_at=excluded.subscribed_at,unsubscribed_at=NULL,unsubscribed_by=NULL").bind(crypto.randomUUID(),email,now,now).run();
  if(env.RESEND_API_KEY) {
    try {
      const token=await signEmailToken(env.SESSION_SECRET,email), site=env.SITE_URL.replace(/\/$/,'');
      const unsubscribe=site+'/unsubscribe.php?token='+encodeURIComponent(token);
      const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:'Bearer '+env.RESEND_API_KEY,'content-type':'application/json'},body:JSON.stringify({from:env.EMAIL_FROM,to:[email],subject:'You are on the list · Forward From Here',html:'<p>Thanks for joining the Forward From Here letter list. You are subscribed and will receive an occasional note when there is something to share.</p><p><a href="'+unsubscribe+'">Unsubscribe</a></p>',text:'Thanks for joining the Forward From Here letter list. You can unsubscribe here: '+unsubscribe,headers:{'List-Unsubscribe':'<'+unsubscribe+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}})});
      await env.DB.prepare('UPDATE subscribers SET welcome_email_sent_at=?,welcome_email_failed_at=? WHERE email=? COLLATE NOCASE').bind(result.ok?new Date().toISOString():null,result.ok?null:new Date().toISOString(),email).run();
    } catch { await env.DB.prepare('UPDATE subscribers SET welcome_email_failed_at=? WHERE email=? COLLATE NOCASE').bind(new Date().toISOString(),email).run(); }
  }
  return json({ok:true,message:'Thanks — you’re on the list.'},201);
};
