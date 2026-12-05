// Curious Mind private-library gateway. All credentials are environment secrets.
// This Worker is deliberately inaccessible without an application access token.
const ORIGINS=new Set(["https://thecuriousmind.top","https://www.thecuriousmind.top"]);
const TOKEN_URL="https://oauth2.googleapis.com/token";
const DRIVE="https://www.googleapis.com/drive/v3/";
const SCOPE="https://www.googleapis.com/auth/drive.readonly";
let cachedToken=null,expires=0,tokenIdentity=null;
const enc=new TextEncoder();
function b64url(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function json64(value){return b64url(enc.encode(JSON.stringify(value)))}
function headers(origin){const h={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Vary":"Origin"};if(ORIGINS.has(origin))h["Access-Control-Allow-Origin"]=origin;return h}
function reply(origin,status,data){return new Response(JSON.stringify(data),{status,headers:{...headers(origin),"Content-Type":"application/json"}})}
async function permitted(request,env){const expected=env.LIBRARY_ACCESS_TOKEN||"";const actual=request.headers.get("Authorization")||"";if(expected.length<32||actual.length>512||!actual.startsWith("Bearer "))return false;const a=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(actual.slice(7))));const b=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(expected)));let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0}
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
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{...headers(origin),"Access-Control-Allow-Methods":"GET, OPTIONS","Access-Control-Allow-Headers":"Authorization","Access-Control-Max-Age":"600"}});
 if(request.method!=="GET")return reply(origin,405,{error:"Method not allowed"});
 const path=new URL(request.url).pathname;
 if(path==="/health")return reply(origin,200,{service:"curious-mind-library",version:1});
 if(!env.GOOGLE_SERVICE_ACCOUNT_JSON||!env.LIBRARY_ACCESS_TOKEN||!/^[A-Za-z0-9_-]{10,200}$/.test(env.EBOOKS_FOLDER_ID||""))return reply(origin,503,{error:"Library backend setup incomplete"});
 if(!await permitted(request,env))return reply(origin,401,{error:"Library access required"});
 try{
  if(path==="/books"){
   let files=[],pageToken;
   do{const params={q:"'"+env.EBOOKS_FOLDER_ID+"' in parents and trashed = false and mimeType = 'application/pdf'",fields:"nextPageToken,files(id,name,size,md5Checksum,capabilities(canDownload))",pageSize:"100",orderBy:"name"};if(pageToken)params.pageToken=pageToken;const r=await google("files",params,env);if(!r.ok)throw Error("Folder access failed");const d=await r.json();files.push(...(d.files||[]));pageToken=d.nextPageToken;if(files.length>1000)throw Error("Folder too large")}while(pageToken);
   return reply(origin,200,{files:files.filter(f=>f.capabilities?.canDownload!==false)});
  }
  const match=/^\/books\/([A-Za-z0-9_-]{10,200})$/.exec(path);if(!match)return reply(origin,404,{error:"Not found"});
  const id=match[1],meta=await google("files/"+id,{fields:"id,mimeType,parents,trashed,size,capabilities(canDownload)"},env);
  if(!meta.ok)return reply(origin,404,{error:"Book unavailable"});
  const f=await meta.json();if(f.trashed||f.mimeType!=="application/pdf"||!f.parents?.includes(env.EBOOKS_FOLDER_ID)||f.capabilities?.canDownload===false||Number(f.size)>100_000_000)return reply(origin,404,{error:"Book unavailable"});
  const file=await google("files/"+id,{alt:"media"},env);
  if(!file.ok)return reply(origin,502,{error:"Book retrieval failed"});
  return new Response(file.body,{status:200,headers:{...headers(origin),"Content-Type":"application/pdf","Content-Disposition":"inline"}});
 }catch{return reply(origin,502,{error:"Library upstream unavailable; check service account setup"})}
}
export default {fetch:handler};
