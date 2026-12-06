// Curious Mind private-library gateway. All credentials are environment secrets.
// Private PDFs remain restricted; signed-in readers can only access explicitly published file IDs.
const ORIGINS=new Set(["https://thecuriousmind.top","https://www.thecuriousmind.top"]);
const TOKEN_URL="https://oauth2.googleapis.com/token";
const DRIVE="https://www.googleapis.com/drive/v3/";
const SCOPE="https://www.googleapis.com/auth/drive.readonly";
let cachedToken=null,expires=0,tokenIdentity=null;
const enc=new TextEncoder();
function b64url(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function json64(value){return b64url(enc.encode(JSON.stringify(value)))}
function headers(origin){const h={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Vary":"Origin"};if(ORIGINS.has(origin)){h["Access-Control-Allow-Origin"]=origin;h["Access-Control-Allow-Credentials"]="true";}return h}
function reply(origin,status,data){return new Response(JSON.stringify(data),{status,headers:{...headers(origin),"Content-Type":"application/json"}})}
async function permitted(request,env){const expected=env.LIBRARY_ACCESS_TOKEN||"";const actual=request.headers.get("Authorization")||"";if(expected.length<32||actual.length>512||!actual.startsWith("Bearer "))return false;const a=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(actual.slice(7))));const b=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(expected)));let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0}

const CLIENT_ID="511675554827-8i0f3d4k62fbhsjhcqd4fraqbirhfp2e.apps.googleusercontent.com";
const OWNER_HASH="e677fc4b363b336410ad092a11c894ad33f59ad710621a84bf38c9f4b4692396";
// Second verified account of the library owner: reading only, no administrative role.
const PRIVATE_READER_HASH="36cdf720bedd6d56faa73fd7a9b32ee3d990d4011839988e73e5d74f432549f6";
let keys=[],keysUntil=0;
function decode64(s){if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error("Invalid base64url");return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0))}
async function googleId(request){
 const header=request.headers.get("Authorization")||"";
 if(!header.startsWith("Bearer ")||header.length>8192)return null;
 try{
  const token=header.slice(7),parts=token.split(".");if(parts.length!==3)return null;
  const h=JSON.parse(new TextDecoder().decode(decode64(parts[0]))),p=JSON.parse(new TextDecoder().decode(decode64(parts[1])));
  const now=Math.floor(Date.now()/1000);
  if(h.alg!=="RS256"||typeof h.kid!=="string"||p.aud!==CLIENT_ID||!["accounts.google.com","https://accounts.google.com"].includes(p.iss)||!Number.isFinite(p.exp)||p.exp<=now||!Number.isFinite(p.iat)||p.iat>now+60||typeof p.sub!=="string"||!p.sub||!(p.email_verified===true||p.email_verified==="true")||typeof p.email!=="string")return null;
  if(Date.now()>=keysUntil||!keys.some(k=>k.kid===h.kid)){const res=await fetch("https://www.googleapis.com/oauth2/v3/certs",{redirect:"error"});if(!res.ok)return null;const data=await res.json();keys=Array.isArray(data.keys)?data.keys:[];const ttl=Number(/max-age=(\d+)/.exec(res.headers.get("Cache-Control")||"")?.[1]||300);keysUntil=Date.now()+Math.min(3600,Math.max(0,ttl))*1000;}
  const jwk=keys.find(k=>k.kid===h.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256")&&(!k.use||k.use==="sig"));if(!jwk)return null;
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  if(!await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode64(parts[2]),enc.encode(parts[0]+"."+parts[1])))return null;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(p.email.trim().toLowerCase()))),x=>x.toString(16).padStart(2,"0")).join("");
  return {sub:p.sub,email:p.email,owner:hash===OWNER_HASH,privateReader:hash===OWNER_HASH||hash===PRIVATE_READER_HASH,expires:p.exp*1000};
 }catch{return null}
}



/* Compatibility with the previously working OAuth token flow.
   Verify token audience and Google userinfo before issuing an application session. */
async function googleAccessIdentity(request){
 const header=request.headers.get("Authorization")||"";
 if(!/^Bearer [A-Za-z0-9._~-]{20,4096}$/.test(header))return null;
 const token=header.slice(7);
 if(token.split(".").length===3)return null;
 try{
  const u=new URL("https://oauth2.googleapis.com/tokeninfo");u.searchParams.set("access_token",token);
  const infoResponse=await fetch(u,{redirect:"error",cache:"no-store"});
  if(!infoResponse.ok)return null;
  const info=await infoResponse.json();
  const audience=info.aud||info.audience||info.issued_to;
  if(audience!==CLIENT_ID||(info.azp&&info.azp!==CLIENT_ID)||(info.issued_to&&info.issued_to!==CLIENT_ID)||!(Number(info.expires_in)>0))return null;
  const userResponse=await fetch("https://openidconnect.googleapis.com/v1/userinfo",{headers:{Authorization:header},redirect:"error",cache:"no-store"});
  if(!userResponse.ok)return null;
  const p=await userResponse.json();
  if(typeof p.sub!=="string"||!p.sub||typeof p.email!=="string"||!(p.email_verified===true||p.email_verified==="true")||((info.sub||info.user_id)&&(info.sub||info.user_id)!==p.sub))return null;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(p.email.trim().toLowerCase()))),x=>x.toString(16).padStart(2,"0")).join("");
  return {sub:p.sub,email:p.email,owner:hash===OWNER_HASH,privateReader:hash===OWNER_HASH||hash===PRIVATE_READER_HASH,expires:Date.now()+Number(info.expires_in)*1000};
 }catch{return null}
}

const SESSION_NAME="__Host-cm_session",SESSION_TTL=7*86400;
async function sessionKey(env){if(typeof env.LIBRARY_ACCESS_TOKEN!=="string"||env.LIBRARY_ACCESS_TOKEN.length<32)throw Error("Session configuration missing");return crypto.subtle.importKey("raw",enc.encode("curious-mind:session:v1:"+env.LIBRARY_ACCESS_TOKEN),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"])}
async function mintSession(identity,env){const now=Math.floor(Date.now()/1000),claims={v:1,sub:identity.sub,email:identity.email,iat:now,exp:now+SESSION_TTL};const payload=json64(claims),signature=b64url(await crypto.subtle.sign("HMAC",await sessionKey(env),enc.encode(payload)));return {token:payload+"."+signature,expires:claims.exp*1000}}
async function readSession(request,env){try{const raw=(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(SESSION_NAME+"="));if(!raw)return null;const token=raw.slice(SESSION_NAME.length+1);if(token.length>4096)return null;const parts=token.split(".");if(parts.length!==2||!await crypto.subtle.verify("HMAC",await sessionKey(env),decode64(parts[1]),enc.encode(parts[0])))return null;const p=JSON.parse(new TextDecoder().decode(decode64(parts[0]))),now=Math.floor(Date.now()/1000);if(p.v!==1||typeof p.sub!=="string"||!p.sub||typeof p.email!=="string"||!Number.isFinite(p.exp)||p.exp<=now||p.exp>now+SESSION_TTL||p.iat>now+60)return null;const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(p.email.trim().toLowerCase()))),x=>x.toString(16).padStart(2,"0")).join("");return {sub:p.sub,email:p.email,owner:hash===OWNER_HASH,privateReader:hash===OWNER_HASH||hash===PRIVATE_READER_HASH,expires:p.exp*1000}}catch{return null}}
function sessionCookie(token,maxAge){return SESSION_NAME+"="+token+"; Path=/; Secure; HttpOnly; SameSite=None; Partitioned; Max-Age="+maxAge}
function withCookie(origin,data,cookie){return new Response(JSON.stringify(data),{status:200,headers:{...headers(origin),"Content-Type":"application/json","Set-Cookie":cookie}})}

async function driveToken(env){
 const account=JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON||"{}");
 if(account.type!=="service_account"||!account.client_email?.endsWith(".iam.gserviceaccount.com")||!account.private_key)throw Error("Not configured");
 if(cachedToken&&Date.now()<expires&&tokenIdentity===account.client_email)return cachedToken;
 const now=Math.floor(Date.now()/1000);
 const assertion=json64({alg:"RS256",typ:"JWT"})+"."+json64({iss:account.client_email,scope:SCOPE,aud:TOKEN_URL,iat:now,exp:now+3600});
 const raw=Uint8Array.from(atob(account.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,"")),c=>c.charCodeAt(0));
 const key=await crypto.subtle.importKey("pkcs8",raw,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"]);
 const signed=assertion+"."+b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,enc.encode(assertion)));
 const r=await fetch(TOKEN_URL,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion:signed})});
 if(!r.ok)throw Error("Google authorization failed");
 const d=await r.json();if(!d.access_token)throw Error("Token unavailable");
 cachedToken=d.access_token;expires=Date.now()+Math.max(0,Number(d.expires_in||3600)-120)*1000;tokenIdentity=account.client_email;return cachedToken
}
async function google(path,params,env){const u=new URL(DRIVE+path);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);return fetch(u,{headers:{Authorization:"Bearer "+await driveToken(env)},redirect:"error"})}
async function handler(request,env){
 const origin=request.headers.get("Origin")||"";
 if(origin&&!ORIGINS.has(origin))return reply(origin,403,{error:"Origin not allowed"});
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{...headers(origin),"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Authorization","Access-Control-Max-Age":"600"}});
 const path=new URL(request.url).pathname;
 if(path==="/health"&&request.method==="GET")return reply(origin,200,{service:"curious-mind-library",version:6});
 if(path==="/logout"&&request.method==="POST"){if(!ORIGINS.has(origin))return reply(origin,403,{error:"Origin not allowed"});return withCookie(origin,{signedOut:true},sessionCookie("",0))}
 if(request.method!=="GET")return reply(origin,405,{error:"Method not allowed"});
 const supplied=request.headers.has("Authorization");
 const googleIdentity=supplied?(await googleId(request)||await googleAccessIdentity(request)):null;
 const identity=googleIdentity||(!supplied?await readSession(request,env):null);
 const published=new Set(String(env.READER_PUBLISHED_FILE_IDS||"").split(/[\s,]+/).filter(id=>/^[A-Za-z0-9_-]{10,200}$/.test(id)));
 if(identity)identity.publishedReader=published.size>0;
 if(path==="/identity"){
  if(!identity)return reply(origin,401,{error:supplied?"Google credential could not be verified":"No active library session"});
  if(googleIdentity&&ORIGINS.has(origin)){try{const session=await mintSession(identity,env);return withCookie(origin,{...identity,sessionExpires:session.expires},sessionCookie(session.token,SESSION_TTL))}catch{return reply(origin,200,identity)}}
  return reply(origin,200,identity)
 }
 const fullAccess=!!identity?.privateReader||await permitted(request,env);
 if(!fullAccess&&(!identity||!published.size))return reply(origin,403,{error:"This edition requires authorized library access"});
 if(!env.GOOGLE_SERVICE_ACCOUNT_JSON||!/^[A-Za-z0-9_-]{10,200}$/.test(env.EBOOKS_FOLDER_ID||""))return reply(origin,503,{error:"Library backend setup incomplete"});
 try{
  if(path==="/books"){
   let files=[],pageToken;
   do{const params={q:"'"+env.EBOOKS_FOLDER_ID+"' in parents and trashed = false and mimeType = 'application/pdf'",fields:"nextPageToken,files(id,name,size,md5Checksum,capabilities(canDownload))",pageSize:"100",orderBy:"name"};if(pageToken)params.pageToken=pageToken;const r=await google("files",params,env);if(!r.ok)throw Error("Folder access failed");const d=await r.json();files.push(...(d.files||[]));pageToken=d.nextPageToken;if(files.length>1000)throw Error("Folder too large")}while(pageToken);
   return reply(origin,200,{files:files.filter(f=>f.capabilities?.canDownload!==false&&(fullAccess||published.has(f.id)))});
  }
  const match=/^\/books\/([A-Za-z0-9_-]{10,200})$/.exec(path);if(!match)return reply(origin,404,{error:"Not found"});
  const id=match[1];if(!fullAccess&&!published.has(id))return reply(origin,404,{error:"Book unavailable"});const meta=await google("files/"+id,{fields:"id,mimeType,parents,trashed,size,capabilities(canDownload)"},env);
  if(!meta.ok)return reply(origin,404,{error:"Book unavailable"});
  const f=await meta.json();if(f.trashed||f.mimeType!=="application/pdf"||!f.parents?.includes(env.EBOOKS_FOLDER_ID)||f.capabilities?.canDownload===false||Number(f.size)>100_000_000)return reply(origin,404,{error:"Book unavailable"});
  const file=await google("files/"+id,{alt:"media"},env);
  if(!file.ok)return reply(origin,502,{error:"Book retrieval failed"});
  return new Response(file.body,{status:200,headers:{...headers(origin),"Content-Type":"application/pdf","Content-Disposition":"inline"}});
 }catch{return reply(origin,502,{error:"Library upstream unavailable; check service account setup"})}
}
export default {fetch:handler};
