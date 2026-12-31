interface Env {
  DB: D1Database;
  RESEND_API_KEY: string;
  SESSION_SECRET: string;
  APP_ORIGIN: string;
  MAIL_FROM: string;
}
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":"*","access-control-allow-headers":"content-type,authorization","access-control-allow-methods":"GET,POST,OPTIONS"}});
const encoder=new TextEncoder();
const hex=(bytes:ArrayBuffer)=>Array.from(new Uint8Array(bytes)).map(v=>v.toString(16).padStart(2,"0")).join("");
async function digest(value:string){return hex(await crypto.subtle.digest("SHA-256",encoder.encode(value)));}
function randomCode(){const a=new Uint32Array(1);crypto.getRandomValues(a);return String(a[0]%1000000).padStart(6,"0");}
function randomId(){return crypto.randomUUID();}
function validEmail(value:string){return value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);}
async function sendCode(env:Env,email:string,code:string){
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"authorization":`Bearer ${env.RESEND_API_KEY}`,"content-type":"application/json"},body:JSON.stringify({from:env.MAIL_FROM,to:[email],subject:"Your Toolora verification code",text:`Your Toolora verification code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.\n\nThis is a service email, not a marketing subscription.`})});
 if(!response.ok)throw new Error("Email delivery provider rejected the request.");
}
async function bearer(request:Request,env:Env){
 const token=request.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
 if(!token)return null;
 const tokenHash=await digest(token);
 return env.DB.prepare("SELECT users.id, users.email_normalized FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.revoked_at IS NULL AND sessions.expires_at>datetime('now')").bind(tokenHash).first<{id:string,email_normalized:string}>();
}
export default {async fetch(request:Request,env:Env):Promise<Response>{
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":env.APP_ORIGIN,"access-control-allow-headers":"content-type,authorization","access-control-allow-methods":"GET,POST,OPTIONS"}});
 const url=new URL(request.url);
 try{
  if(request.method==="POST"&&url.pathname==="/v1/email/challenge"){
   const body=await request.json() as {email?:string};
   const email=(body.email??"").trim().toLowerCase();
   if(!validEmail(email))return json({error:"Enter a valid email address."},400);
   const recent=await env.DB.prepare("SELECT COUNT(*) AS count FROM email_challenges WHERE email_normalized=? AND created_at>datetime('now','-15 minutes')").bind(email).first<{count:number}>();
   if((recent?.count??0)>=3)return json({error:"Too many verification attempts. Please try again later."},429);
   const code=randomCode(),id=randomId(),expires=new Date(Date.now()+10*60*1000).toISOString();
   await env.DB.prepare("INSERT INTO email_challenges(id,email_normalized,code_hash,expires_at) VALUES(?,?,?,?)").bind(id,email,await digest(id+":"+code),expires).run();
   await sendCode(env,email,code);
   return json({ok:true,message:"Check your email for a verification code. It expires in 10 minutes."},202);
  }
  if(request.method==="POST"&&url.pathname==="/v1/email/verify"){
   const body=await request.json() as {email?:string;challengeId?:string;code?:string;marketingConsent?:boolean};
   const email=(body.email??"").trim().toLowerCase(),id=body.challengeId??"",code=body.code??"";
   if(!validEmail(email)||!/^[0-9]{6}$/.test(code)||!id)return json({error:"Invalid verification details."},400);
   const challenge=await env.DB.prepare("SELECT id,code_hash,attempts FROM email_challenges WHERE id=? AND email_normalized=? AND consumed_at IS NULL AND expires_at>datetime('now')").bind(id,email).first<{id:string;code_hash:string;attempts:number}>();
   if(!challenge||challenge.attempts>=5)return json({error:"This code has expired or cannot be used. Request a new one."},400);
   const correct=await digest(id+":"+code)===challenge.code_hash;
   if(!correct){await env.DB.prepare("UPDATE email_challenges SET attempts=attempts+1 WHERE id=?").bind(id).run();return json({error:"That code is not correct."},400);}
   const userId=randomId(),token=randomId()+randomId(),tokenHash=await digest(token),sessionId=randomId();
   await env.DB.batch([
    env.DB.prepare("UPDATE email_challenges SET consumed_at=datetime('now') WHERE id=? AND consumed_at IS NULL").bind(id),
    env.DB.prepare("INSERT INTO users(id,email_normalized,marketing_consent_at,marketing_consent_source) VALUES(?,?,CASE WHEN ?=1 THEN datetime('now') ELSE NULL END,CASE WHEN ?=1 THEN 'email-verification' ELSE NULL END) ON CONFLICT(email_normalized) DO UPDATE SET updated_at=datetime('now')").bind(userId,email,body.marketingConsent===true?1:0,body.marketingConsent===true?1:0),
   ]);
   const user=await env.DB.prepare("SELECT id FROM users WHERE email_normalized=?").bind(email).first<{id:string}>();
   if(!user)return json({error:"Could not create your session."},500);
   await env.DB.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime('now','+30 days'))").bind(sessionId,user.id,tokenHash).run();
   return json({ok:true,token,expiresIn:2592000});
  }
  if(request.method==="GET"&&url.pathname==="/v1/usage"){
   const user=await bearer(request,env);if(!user)return json({error:"Verify your email to continue."},401);
   const used=await env.DB.prepare("SELECT COUNT(*) AS count FROM usage_events WHERE user_id=? AND status IN ('reserved','completed') AND created_at>datetime('now','-30 days')").bind(user.id).first<{count:number}>();
   const entitlement=await env.DB.prepare("SELECT plan FROM entitlements WHERE user_id=? AND status='active' AND (ends_at IS NULL OR ends_at>datetime('now')) ORDER BY created_at DESC LIMIT 1").bind(user.id).first<{plan:string}>();
   return json({freeTasksUsed:used?.count??0,freeTasksRemaining:Math.max(0,3-(used?.count??0)),plan:entitlement?.plan??"free"});
  }
  return json({error:"Route not found."},404);
 }catch(error){return json({error:error instanceof Error?error.message:"Unexpected service error."},500);}
}};
