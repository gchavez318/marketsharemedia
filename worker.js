const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(message,status)=>json({ok:false,message},status);

const allowedHost=h=>h==='www.marketsharemediaagency.com'||h==='marketsharemediaagency.com'||h==='marketsharemedia.gchavez318.workers.dev'||/^version-3-[45]-marketsharemedia\.gchavez318\.workers\.dev$/.test(h)||/^[a-f0-9]{8}-marketsharemedia\.gchavez318\.workers\.dev$/.test(h);

export default {async fetch(req,env){
 const url=new URL(req.url); if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 if(url.pathname==='/api/config'&&req.method==='GET')return json({siteKey:env.TURNSTILE_SITE_KEY||'',ready:!!(env.RESEND_API_KEY&&env.TURNSTILE_SECRET_KEY&&env.TURNSTILE_SITE_KEY)});
 if(url.pathname!=='/api/lead')return fail('Not found.',404);
 if(req.method!=='POST')return fail('Method not allowed.',405);
 if(!allowedHost(url.hostname)||req.headers.get('Origin')!==url.origin)return fail('Invalid origin.',403);
 if(!env.RESEND_API_KEY||!env.TURNSTILE_SECRET_KEY||!env.TURNSTILE_SITE_KEY)return fail('Online submission is not available yet. Please call us.',503);
 if(!req.headers.get('Content-Type')?.startsWith('application/json'))return fail('Invalid request.',415);
 try {
 const reader=req.body?.getReader(); if(!reader)return fail('Invalid request.',400); let size=0; const chunks=[]; while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>16000){await reader.cancel();return fail('Request too large.',413)}chunks.push(value)} const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length} let d;try{d=JSON.parse(new TextDecoder().decode(bytes))}catch{return fail('Invalid request.',400)}
 if(!d||typeof d!=='object'||Array.isArray(d))return fail('Invalid request.',400);
 const limits={name:120,business:160,phone:40,email:254,message:3000,token:2048,path:180};const v={};for(const [k,max] of Object.entries(limits)){if(typeof d[k]!=='string'||d[k].length>max)return fail('Please check your information.',400);v[k]=d[k].trim()}
 if(d.website||!v.name||!v.business||!/^\+?[\d\s().-]+$/.test(v.phone)||v.phone.replace(/\D/g,'').length<7||v.phone.replace(/\D/g,'').length>15||(v.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))||!v.token)return fail('Please check your information and complete verification.',400);
 if(v.path!=='/'&&!/^\/seo-online-marketing-[a-z-]+-ca\/$/.test(v.path))return fail('Invalid landing page.',400);
 if(v.path!=='/'){const page=await env.ASSETS.fetch(new Request(new URL(v.path,url.origin)));if(page.status!==200)return fail('Invalid landing page.',400)}
 const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:v.token}),signal:AbortSignal.timeout(10000)});const result=await check.json();if(!check.ok||!result.success||result.hostname!==url.hostname||result.action!=='assessment'){  const reason=!check.ok?'API response error':!result.success?'Token rejected':result.hostname!==url.hostname?'Hostname mismatch':'Action mismatch';  const codes=['missing-input-secret','invalid-input-secret','missing-input-response','invalid-input-response','bad-request','timeout-or-duplicate','internal-error'];  const errors=Array.isArray(result['error-codes'])?result['error-codes'].filter(c=>codes.includes(c)).join(', '):'';  return fail('Verification failed: '+reason+(errors?' — '+errors:''),400);  }
 const city=v.path==='/'?'Homepage':v.path.slice('/seo-online-marketing-'.length,-4).split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ')+', CA';
 const text=`New prospective customer\n\nFull name: ${v.name}\nBusiness name: ${v.business}\nPhone: ${v.phone}\nEmail: ${v.email||'Not provided'}\nBusiness information: ${v.message||'Not provided'}\nTarget: ${city}\nLanding page: ${v.path}\nSource: Website assessment form`;
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:'Market Share Media Agency <leads@send.marketsharemediaagency.com>',to:['marketsharemedia@gmail.com'],subject:'New Lead — Free Marketing Assessment',text,...(v.email?{reply_to:v.email}:{})}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)return fail('We could not confirm submission. Please call us or try again.',502);const sent=await response.json();if(!sent.id)return fail('We could not confirm submission. Please call us.',502);return json({ok:true});
 }catch{return fail('We could not confirm submission. Please call us or try again.',502)}
}};
