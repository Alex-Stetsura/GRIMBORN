const VERSION="room-2", CODE=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/, ALPHABET="23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const MAX_ROOMS=12, WAIT=900000, ACTIVE=30000, LIFE=1500000, START=3000;
const zero={x:0,y:0,dash:false,upgrade:-1};
const exact=(v,ks)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const response=(n,b)=>new Response(JSON.stringify(b),{status:n,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const fail=(n,error)=>response(n,{error});
const token=()=>{const a=crypto.getRandomValues(new Uint8Array(24));return btoa(String.fromCharCode(...a)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");};
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,"0")).join("");
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>ALPHABET[n&31]).join("");
const makeRole=now=>({seen:now,seq:-1,input:zero,inputAt:0,rateAt:now,rateCount:0});
const phase=(r,now)=>!r.guest?"waiting":now<r.startAt?"ready":"active";
const state=(r,now)=>({code:r.code,status:phase(r,now),startsInMs:r.startAt===null?null:Math.max(0,r.startAt-now),world:r.world});
const expire=r=>Math.min(r.created+LIFE,r.guest?Math.min(r.host.seen,r.guest.seen)+ACTIVE:r.created+WAIT);
function advance(r,now){
 if(!r.guest||now<r.startAt||["won","lost"].includes(r.world.phase))return;
 const quantum=1000/A.TICK_HZ,elapsed=Math.max(0,now-r.tickAt),steps=Math.min(6,Math.floor(elapsed/quantum));
 for(let i=0;i<steps;i++){
  const at=r.tickAt+(i+1)*quantum;
  const input=p=>at-p.inputAt<=700?p.input:zero;
  r.world=A.stepWorld(r.world,input(r.host),input(r.guest));
  for(const p of [r.host,r.guest]){if(p.input.dash||p.input.upgrade>=0)p.input={...p.input,dash:false,upgrade:-1};}
 }
 if(steps>0)r.tickAt=elapsed>6*quantum?now:r.tickAt+steps*quantum;
}
async function body(req){
 const reader=req.body?.getReader();if(!reader)throw Object.assign(Error("Требуется JSON."),{status:400});let bytes=0,parts=[];
 for(;;){const {value,done}=await reader.read();if(done)break;bytes+=value.length;if(bytes>512){await reader.cancel();throw Object.assign(Error("Слишком большой запрос."),{status:413});}parts.push(value);}
 const arr=new Uint8Array(bytes);let offset=0;for(const p of parts){arr.set(p,offset);offset+=p.length;}
 try{return JSON.parse(new TextDecoder().decode(arr));}catch{throw Object.assign(Error("Некорректный JSON."),{status:400});}
}
async function limit(db,now){
 const bucket=Math.floor(now/60000);
 await db.prepare("DELETE FROM native_rate_window WHERE bucket < ?").bind(bucket-1).run();
 const row=await db.prepare("INSERT INTO native_rate_window(bucket,total) VALUES (?,1) ON CONFLICT(bucket) DO UPDATE SET total=total+1 RETURNING total").bind(bucket).first();
 return row?.total<=80;
}
async function cleanup(db,now){await db.prepare("DELETE FROM native_rooms WHERE expires_at<=?").bind(now).run();}
async function byToken(db,h,now){return await db.prepare("SELECT * FROM native_rooms WHERE (host_token=? OR guest_token=?) AND expires_at>?").bind(h,h,now).first();}
async function update(db,row,r,guestHash=row.guest_token){return (await db.prepare("UPDATE native_rooms SET data=?, guest_token=?, expires_at=?, rev=rev+1 WHERE code=? AND rev=?").bind(JSON.stringify(r),guestHash,expire(r),row.code,row.rev).run()).meta.changes===1;}
async function route(req,env){
 const url=new URL(req.url),p=url.pathname,now=Date.now(),db=env.DB;
 if(p==="/api/room/health"&&req.method==="GET"){
  if(!db)return fail(503,"Хранилище комнат недоступно.");
  await db.prepare("SELECT 1 AS ok FROM native_rate_window LIMIT 1").first();
  return response(200,{ok:true,version:VERSION});
 }
 if(!p.startsWith("/api/")){
  if(!["GET","HEAD"].includes(req.method))return fail(405,"Метод не поддерживается.");
  const asset=ASSETS[p==="/"?"/coop-native.html":p];if(!asset)return fail(404,"Страница не найдена.");
  return new Response(req.method==="HEAD"?null:asset[1],{headers:{"content-type":asset[0],"cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer","content-security-policy":"default-src 'self'; connect-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; frame-ancestors 'none'"}});
 }
 if(req.method!=="POST")return fail(405,"Метод не поддерживается.");
 if(!String(req.headers.get("content-type")||"").startsWith("application/json"))return fail(415,"Требуется JSON.");
 const origin=req.headers.get("origin");if(origin&&origin!==url.origin)return fail(403,"Недопустимый источник.");
 if(!db)return fail(503,"Хранилище комнат недоступно.");
 const b=await body(req);
 if(p==="/api/room/create"||p==="/api/room/join"){
  if(!await limit(db,now))return fail(429,"Слишком много попыток. Попробуйте через минуту.");
  await cleanup(db,now);
  if(p.endsWith("/create")){
   if(!exact(b,["version","map","hero","difficulty"])||b.version!==VERSION||!Number.isInteger(b.map)||b.map<0||b.map>=A.MAPS.length||!Number.isInteger(b.hero)||b.hero<0||b.hero>=A.HEROES.length||!Number.isInteger(b.difficulty)||b.difficulty<0||b.difficulty>2)return fail(400,"Выберите героя, карту и сложность.");
   const t=token(),h=await hash(t);
   for(let i=0;i<4;i++){const code=randomCode(),r={code,created:now,startAt:null,tickAt:now,host:makeRole(now),guest:null,world:A.makeWorld(b.map,b.hero,2,b.difficulty)};
    const result=await db.prepare("INSERT OR IGNORE INTO native_rooms(code,host_token,guest_token,rev,expires_at,data) SELECT ?,?,NULL,0,?,? WHERE (SELECT COUNT(*) FROM native_rooms)< ?").bind(code,h,expire(r),JSON.stringify(r),MAX_ROOMS).run();
    if(result.meta.changes===1)return response(201,{token:t,role:"host",...state(r,now)});
   }
   return fail(503,"Все комнаты заняты. Попробуйте позже.");
  }
  if(!exact(b,["version","code","hero"])||b.version!==VERSION||typeof b.code!=="string"||!CODE.test(b.code)||!Number.isInteger(b.hero)||b.hero<0||b.hero>=A.HEROES.length)return fail(400,"Введите 6 символов кода.");
  const t=token(),h=await hash(t);
  for(let tries=0;tries<5;tries++){
   const row=await db.prepare("SELECT * FROM native_rooms WHERE code=? AND expires_at>?").bind(b.code,now).first();
   if(!row)return fail(404,"Комната не найдена или закрыта.");
   if(row.guest_token)return fail(409,"В комнате уже два игрока.");
   const r=JSON.parse(row.data);r.guest=makeRole(now);r.world=A.setGuestHero(r.world,b.hero);r.host.seen=now;r.startAt=now+START;r.tickAt=r.startAt;
   if(await update(db,row,r,h))return response(200,{token:t,role:"guest",...state(r,now)});
  }
  return fail(409,"Повторите вход.");
 }
 const auth=/^Bearer ([A-Za-z0-9_-]{32})$/.exec(req.headers.get("authorization")||"");if(!auth)return fail(401,"Комната закрыта. Войдите заново.");
 const h=await hash(auth[1]);
 if(p==="/api/room/leave"){
  if(!exact(b,["version"])||b.version!==VERSION)return fail(400,"Обновите клиент комнаты.");
  const row=await byToken(db,h,Date.now());if(!row)return fail(401,"Комната закрыта.");
  await db.prepare("DELETE FROM native_rooms WHERE code=? AND (host_token=? OR guest_token=?)").bind(row.code,h,h).run();return response(200,{ok:true});
 }
 if(p!=="/api/room/sync")return fail(404,"Не найдено.");
 if(!exact(b,["version","seq","input"])||b.version!==VERSION||!Number.isSafeInteger(b.seq)||b.seq<0||b.seq>0x7fffffff||!A.moveOk(b.input))return fail(400,"Некорректное управление.");
 for(let tries=0;tries<5;tries++){
  const tickNow=Date.now(),row=await byToken(db,h,tickNow);if(!row)return fail(401,"Комната закрыта. Войдите заново.");
  const r=JSON.parse(row.data),me=row.host_token===h?r.host:r.guest;
  advance(r,tickNow);
  if(tickNow-me.rateAt>=1000){me.rateAt=tickNow;me.rateCount=0;}
  if(++me.rateCount>20)return fail(429,"Слишком частые запросы.");
  me.seen=tickNow;if(b.seq>me.seq){me.seq=b.seq;me.input=b.input;me.inputAt=tickNow;}
  if(await update(db,row,r))return response(200,state(r,tickNow));
 }
 const row=await byToken(db,h,Date.now());return row?response(200,state(JSON.parse(row.data),Date.now())):fail(401,"Комната закрыта.");
}
export default {async fetch(req,env){try{return await route(req,env);}catch(e){return fail(e.status||503,e.status?e.message:"Сервер временно недоступен. Повторите попытку.");}}};
