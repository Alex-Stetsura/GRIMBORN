const VERSION="room-2", CODE=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/, ALPHABET="23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const MAX_ROOMS=12, WAIT=900000, ACTIVE=30000, LIFE=1500000, START=3000, NEGOTIATE=12000, MAX_SDP=16000;
const zero={x:0,y:0,dash:false,upgrade:-1};
const exact=(v,ks)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const response=(n,b)=>new Response(JSON.stringify(b),{status:n,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const fail=(n,error)=>response(n,{error});
const token=()=>{const a=crypto.getRandomValues(new Uint8Array(24));return btoa(String.fromCharCode(...a)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");};
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,"0")).join("");
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>ALPHABET[n&31]).join("");
const makeRole=now=>({seen:now,seq:-1,input:zero,inputAt:0,rateAt:now,rateCount:0});
// All mode transitions are committed through the existing revision CAS. A
// a room that has begun relay never transitions to direct. Campaign-only
// rooms may fall back from direct to relay without changing the owner/sim.
const transport=r=>r.rtc?.mode||"relay";
const phase=(r,now)=>!r.guest?"waiting":transport(r)==="negotiating"||now<r.startAt?"ready":"active";
const state=(r,now)=>({code:r.code,status:phase(r,now),startsInMs:r.startAt===null?null:Math.max(0,r.startAt-now),world:r.world,transport:transport(r),deadlineInMs:r.rtc?.deadline?Math.max(0,r.rtc.deadline-now):null,...(r.campaign?{campaign:true}:{})});
function selectMode(r,mode,now){
 if(transport(r)!=="negotiating")return false;
 r.rtc={mode};
 if(r.guest){r.startAt=now+START;r.tickAt=r.startAt;}
 return true;
}
function expireNegotiation(r,now){return transport(r)==="negotiating"&&r.guest&&now>=r.rtc.deadline&&selectMode(r,"relay",now);}
function signalState(r,now,isHost){
 const d=state(r,now);
 // Peer SDP always remains scoped to the room's authenticated other role;
 // cleared on mode commitment, not sent by general sync endpoints.
 if(transport(r)==="negotiating"){
  if(isHost&&r.rtc.answer)d.answer=r.rtc.answer;
  if(!isHost&&r.rtc.offer)d.offer=r.rtc.offer;
 }
 return d;
}
function validSdp(sdp,type,allowStun=false){
 if(typeof sdp!=="string"||sdp.length<30||sdp.length>MAX_SDP||!sdp.endsWith("\n")||/[^\x09\x0a\x0d\x20-\x7e]/.test(sdp))return false;
 const lines=sdp.trim().split(/\r?\n/),media=lines.filter(x=>x.startsWith("m="));
 if(lines.length>256||lines[0]!=="v=0"||media.length!==1||!/^m=application [1-9]\d{0,4} UDP\/DTLS\/SCTP webrtc-datachannel$/.test(media[0]))return false;
 const count=re=>lines.filter(x=>re.test(x)).length;
 if(count(/^a=fingerprint:sha-256 (?:[0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}$/)!==1||count(/^a=ice-ufrag:[!-~]{4,256}$/)!==1||count(/^a=ice-pwd:[!-~]{22,256}$/)!==1)return false;
 const setup=lines.find(x=>x.startsWith("a=setup:"));
 if(type==="offer"?setup!=="a=setup:actpass":setup!=="a=setup:active"&&setup!=="a=setup:passive")return false;
 const candidates=lines.filter(x=>x.startsWith("a=candidate:"));if(!candidates.length||candidates.length>24)return false;
 // Legacy arena: host candidates only. Campaign: host and STUN numeric
 // server-reflexive candidates approved by both players; never TURN/media.
 return candidates.every(line=>{
  const a=/^a=candidate:[A-Za-z0-9+\/._-]{1,64} 1 (udp|tcp) (\d{1,10}) (\S{1,128}) (\d{1,5}) typ (host|srflx)(?: [^\r\n]*)?$/i.exec(line);if(!a||a[5].toLowerCase()==="srflx"&&(!allowStun||a[1].toLowerCase()!=="udp"))return false;
  const ip=a[3].toLowerCase();
  if(+a[2]<1||+a[2]>4294967295||+a[4]<1||+a[4]>65535||["0.0.0.0","::","0:0:0:0:0:0:0:0"].includes(ip))return false;
  const v4=/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip)&&ip.split(".").every(n=>+n<=255),v6=/^[a-f0-9:.]+$/.test(ip)&&ip.includes(":");
  if(a[5].toLowerCase()==="srflx"){if(v4){const [x,y]=ip.split(".").map(Number);return x>0&&x<224&&x!==10&&x!==127&&!(x===169&&y===254)&&!(x===192&&y===168)&&!(x===172&&y>=16&&y<=31);}return v6&&/^[23]/.test(ip);}
  return v4||v6||/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.local\.?$/.test(ip);
 });
}
const expire=r=>Math.min(r.created+(r.campaign?3900000:LIFE),r.guest?Math.min(r.host.seen,r.guest.seen)+(r.campaign?90000:ACTIVE):r.created+WAIT);
function advance(r,now){
 if(transport(r)!=="relay"||!r.guest||now<r.startAt||["won","lost"].includes(r.world.phase))return;
 const quantum=1000/A.TICK_HZ,elapsed=Math.max(0,now-r.tickAt),steps=Math.min(6,Math.floor(elapsed/quantum));
 for(let i=0;i<steps;i++){
  const at=r.tickAt+(i+1)*quantum;
  const input=p=>at-p.inputAt<=700?p.input:zero;
  r.world=A.stepWorld(r.world,input(r.host),input(r.guest));
  for(const p of [r.host,r.guest]){if(p.input.dash||p.input.upgrade>=0)p.input={...p.input,dash:false,upgrade:-1};}
 }
 if(steps>0)r.tickAt=elapsed>6*quantum?now:r.tickAt+steps*quantum;
}
function campaignInputOk(v){
 return exact(v,["x","y","dash","ult","choice","choiceId"])&&["x","y"].every(k=>typeof v[k]==="number"&&Math.abs(v[k])<=1)&&["dash","ult","choiceId"].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0&&v[k]<=1000000)&&Number.isInteger(v.choice)&&v.choice>=-1&&v.choice<=2;
}
function campaignFrameOk(f,w){
 if(!f||f.v!==1||!Number.isSafeInteger(f.id)||f.id<0||!Number.isFinite(f.t)||f.t<0||f.t>7200||f.map!==w.map||f.level!==w.difficulty||JSON.stringify(f).length>180000)return false;
 const actor=(p,h)=>p&&p.heroId===h&&["x","y","hp","max"].every(k=>Number.isFinite(p[k]))&&Math.abs(p.x)<100000&&Math.abs(p.y)<100000&&p.max>0&&p.max<100000;
 if(!actor(f.host,w.host.hero)||!actor(f.guest,w.guest.hero))return false;
 return ["enemies","shots","enemyShots","gems","fx","poison","zones","acid","cave","night","souls"].every(k=>Array.isArray(f[k])&&f[k].length<=350&&f[k].every(x=>x&&Number.isFinite(x.x)&&Number.isFinite(x.y)));
}
async function body(req,max=512){
 const reader=req.body?.getReader();if(!reader)throw Object.assign(Error("Требуется JSON."),{status:400});let bytes=0,parts=[];
 for(;;){const {value,done}=await reader.read();if(done)break;bytes+=value.length;if(bytes>max){await reader.cancel();throw Object.assign(Error("Слишком большой запрос."),{status:413});}parts.push(value);}
 const arr=new Uint8Array(bytes);let offset=0;for(const p of parts){arr.set(p,offset);offset+=p.length;}
 try{return JSON.parse(new TextDecoder().decode(arr));}catch{throw Object.assign(Error("Некорректный JSON."),{status:400});}
}
async function limit(db,now){
 const bucket=Math.floor(now/60000);
 await db.prepare("DELETE FROM native_rate_window WHERE bucket < ?").bind(bucket-1).run();
 const row=await db.prepare("INSERT INTO native_rate_window(bucket,total) VALUES (?,1) ON CONFLICT(bucket) DO UPDATE SET total=total+1 RETURNING total").bind(bucket).first();
 return row?.total<=80;
}
async function cleanup(db,now){await db.prepare("DELETE FROM native_rooms WHERE expires_at<=?").bind(now).run();await db.prepare("DELETE FROM native_campaign_frames WHERE code NOT IN (SELECT code FROM native_rooms)").run();}
async function byToken(db,h,now){return await db.prepare("SELECT * FROM native_rooms WHERE (host_token=? OR guest_token=?) AND expires_at>?").bind(h,h,now).first();}
async function update(db,row,r,guestHash=row.guest_token){return (await db.prepare("UPDATE native_rooms SET data=?, guest_token=?, expires_at=?, rev=rev+1 WHERE code=? AND rev=?").bind(JSON.stringify(r),guestHash,expire(r),row.code,row.rev).run()).meta.changes===1;}
async function route(req,env){
 const url=new URL(req.url),p=url.pathname,now=Date.now(),db=env.DB;
 if(p==="/api/room/campaign-ws")return routeCampaignSocket(req,env,url);
 if(p==="/api/room/health"&&req.method==="GET"){
  if(!db)return fail(503,"Хранилище комнат недоступно.");
  await db.prepare("SELECT 1 AS ok FROM native_rate_window LIMIT 1").first();
  return response(200,{ok:true,version:VERSION});
 }
 if(!p.startsWith("/api/")){
  if(!["GET","HEAD"].includes(req.method))return fail(405,"Метод не поддерживается.");
  const asset=ASSETS[p==="/"?"/campaign.html":p];if(!asset)return fail(404,"Страница не найдена.");
  return new Response(req.method==="HEAD"?null:asset[1],{headers:{"content-type":asset[0],"cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer","content-security-policy":(p==="/"||p==="/campaign.html"||p==="/index.html"||p==="/tests/playtest.html")?"default-src 'self'; connect-src 'self' wss://"+url.host+"; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self' blob: data:; frame-ancestors 'none'":"default-src 'self'; connect-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; frame-ancestors 'none'"}});
 }
 if(req.method!=="POST")return fail(405,"Метод не поддерживается.");
 if(!String(req.headers.get("content-type")||"").startsWith("application/json"))return fail(415,"Требуется JSON.");
 const origin=req.headers.get("origin");if(origin&&origin!==url.origin)return fail(403,"Недопустимый источник.");
 if(!db)return fail(503,"Хранилище комнат недоступно.");
 let b=await body(req,p==="/api/room/signal"?MAX_SDP+4096:p==="/api/room/campaign"?240000:512);
 if(p==="/api/room/create"||p==="/api/room/join"){
  // A mobile fetch can time out after the database has committed its room.
  // New campaign clients send a random, 192-bit session credential so an
  // identical retry can recover the same role without occupying a second slot.
  let requestToken=null;
  if(b&&Object.hasOwn(b,"requestToken")){
   if(b.campaign!==true||typeof b.requestToken!=="string"||! /^[A-Za-z0-9_-]{32}$/.test(b.requestToken))return fail(400,"Некорректный запрос подключения.");
   requestToken=b.requestToken;const {requestToken:_,...rest}=b;b=rest;
  }
  if(!await limit(db,now))return fail(429,"Слишком много попыток. Попробуйте через минуту.");
  await cleanup(db,now);
  if(p.endsWith("/create")){
   if(!(exact(b,["version","map","hero","difficulty"])||exact(b,["version","map","hero","difficulty","rtc"])&&typeof b.rtc==="boolean"||exact(b,["version","map","hero","difficulty","rtc","campaign"])&&typeof b.rtc==="boolean"&&b.campaign===true||exact(b,["version","map","hero","difficulty","rtc","campaign","stun"])&&typeof b.rtc==="boolean"&&b.campaign===true&&typeof b.stun==="boolean")||b.version!==VERSION||!Number.isInteger(b.map)||b.map<0||b.map>=A.MAPS.length||!Number.isInteger(b.hero)||b.hero<0||b.hero>=A.HEROES.length||!Number.isInteger(b.difficulty)||b.difficulty<0||b.difficulty>2)return fail(400,"Выберите героя, карту и сложность.");
   const t=requestToken||token(),h=await hash(t);
   if(requestToken){const prior=await byToken(db,h,now);if(prior){
    const old=JSON.parse(prior.data);if(prior.host_token!==h||!old.campaign||old.world.host.hero!==b.hero||old.world.map!==b.map||old.world.difficulty!==b.difficulty)return fail(409,"Повторите вход с новой комнатой.");
    return response(201,{token:t,role:"host",...state(old,now)});
   }}
   for(let i=0;i<4;i++){const code=randomCode(),r={code,created:now,startAt:null,tickAt:now,campaign:b.campaign===true,stun:b.campaign===true&&b.stun===true&&b.rtc===true,host:makeRole(now),guest:null,world:A.makeWorld(b.map,b.hero,2,b.difficulty),rtc:b.rtc?{mode:"negotiating",deadline:null,offer:null,answer:null,hostReady:false,guestReady:false}:{mode:"relay"}};
    const result=await db.prepare("INSERT OR IGNORE INTO native_rooms(code,host_token,guest_token,rev,expires_at,data) SELECT ?,?,NULL,0,?,? WHERE (SELECT COUNT(*) FROM native_rooms)< ?").bind(code,h,expire(r),JSON.stringify(r),MAX_ROOMS).run();
    if(result.meta.changes===1)return response(201,{token:t,role:"host",...state(r,now)});
    if(requestToken){const prior=await byToken(db,h,now);if(prior&&prior.host_token===h){const old=JSON.parse(prior.data);if(old.campaign&&old.world.host.hero===b.hero&&old.world.map===b.map&&old.world.difficulty===b.difficulty)return response(201,{token:t,role:"host",...state(old,now)});}}

   }
   return fail(503,"Все комнаты заняты. Попробуйте позже.");
  }
  if(!(exact(b,["version","code","hero"])||exact(b,["version","code","hero","rtc"])&&typeof b.rtc==="boolean"||exact(b,["version","code","hero","rtc","campaign"])&&typeof b.rtc==="boolean"&&b.campaign===true||exact(b,["version","code","hero","rtc","campaign","stun"])&&typeof b.rtc==="boolean"&&b.campaign===true&&typeof b.stun==="boolean")||b.version!==VERSION||typeof b.code!=="string"||!CODE.test(b.code)||!Number.isInteger(b.hero)||b.hero<0||b.hero>=A.HEROES.length)return fail(400,"Введите 6 символов кода.");
  const t=requestToken||token(),h=await hash(t);
  if(requestToken){const prior=await byToken(db,h,now);if(prior&&prior.code!==b.code)return fail(409,"Этот запрос относится к другой комнате.");}
  for(let tries=0;tries<5;tries++){
   const row=await db.prepare("SELECT * FROM native_rooms WHERE code=? AND expires_at>?").bind(b.code,now).first();
   if(!row)return fail(404,"Комната не найдена или закрыта.");
   const r=JSON.parse(row.data);if(!!r.campaign!==!!b.campaign)return fail(409,requestToken?"Комната другого режима. Откройте одну и ту же ссылку «Дуэт».":"Комната другого режима.");
   if(requestToken&&row.guest_token===h&&row.host_token!==h&&r.world.guest.hero===b.hero)return response(200,{token:t,role:"guest",...state(r,now)});
   if(row.guest_token||row.host_token===h)return fail(409,requestToken?"В комнате уже два игрока. Попросите ведущего создать новую комнату.":"В комнате уже два игрока.");
   r.guest=makeRole(now);r.world=A.setGuestHero(r.world,b.hero);r.host.seen=now;
   if(transport(r)==="negotiating"&&b.rtc&&(!r.campaign||!!r.stun===!!b.stun)){r.rtc.deadline=now+(r.campaign?20000:NEGOTIATE);r.startAt=null;r.tickAt=now;}
   else{r.rtc={mode:"relay"};r.startAt=now+START;r.tickAt=r.startAt;}
   if(await update(db,row,r,h))return response(200,{token:t,role:"guest",...state(r,now)});
  }
  return fail(409,"Повторите вход.");
 }
 const auth=/^Bearer ([A-Za-z0-9_-]{32})$/.exec(req.headers.get("authorization")||"");if(!auth)return fail(401,"Комната закрыта. Войдите заново.");
 const h=await hash(auth[1]);
 if(p==="/api/room/leave"){
  if(!exact(b,["version"])||b.version!==VERSION)return fail(400,"Обновите клиент комнаты.");
  const row=await byToken(db,h,Date.now());if(!row)return fail(401,"Комната закрыта.");
  await db.prepare("DELETE FROM native_rooms WHERE code=? AND (host_token=? OR guest_token=?)").bind(row.code,h,h).run();await db.prepare("DELETE FROM native_campaign_frames WHERE code=?").bind(row.code).run();return response(200,{ok:true});
 }
 if(p==="/api/room/signal"){
  const action=b?.action,description=action==="offer"||action==="answer";
  if(!exact(b,description?["version","action","sdp"]:["version","action"])||b.version!==VERSION||!["poll","offer","answer","ready","fail"].includes(action))return fail(400,"Некорректный сетевой запрос.");
  if(description&&!validSdp(b.sdp,action,true))return fail(400,"Некорректное прямое подключение.");
  for(let tries=0;tries<6;tries++){
   const tickNow=Date.now(),row=await byToken(db,h,tickNow);if(!row)return fail(401,"Комната закрыта. Войдите заново.");
   const isHost=row.host_token===h,r=JSON.parse(row.data),me=isHost?r.host:r.guest;
   if(description&&!validSdp(b.sdp,action,!!r.stun))return fail(400,"Некорректное прямое подключение.");
   // Only the campaign host owns game state in both transports. A direct
   // link dropping may thus transition once to relay, preserving run/roles.
   if(r.campaign&&transport(r)==="direct"&&action==="fail"){r.rtc={mode:"relay"};me.seen=tickNow;if(await update(db,row,r))return response(200,signalState(r,tickNow,isHost));continue;}
   const expired=expireNegotiation(r,tickNow);
   // Modes already committed: ignore tardy negotiation mutations, heartbeat
   // occasionally so direct sessions aren't removed by the relay's expiry.
   if(transport(r)!=="negotiating"&&!expired&&tickNow-me.seen<1500)return response(200,signalState(r,tickNow,isHost));
   if(transport(r)==="negotiating"){
    if(action==="offer"&&!isHost||action==="answer"&&isHost)return fail(403,"Неправильная роль подключения.");
    if(action==="offer"){if(r.rtc.offer&&r.rtc.offer!==b.sdp)return fail(409,"Приглашение уже создано.");r.rtc.offer=b.sdp;}
    else if(action==="answer"){if(!r.rtc.offer||!r.guest)return fail(409,"Дождитесь приглашения.");if(r.rtc.answer&&r.rtc.answer!==b.sdp)return fail(409,"Ответ уже создан.");r.rtc.answer=b.sdp;}
    else if(action==="ready"){
     if(!r.guest||!r.rtc.offer||!r.rtc.answer)return fail(409,"Дождитесь соединения.");
     r.rtc[isHost?"hostReady":"guestReady"]=true;
     if(r.rtc.hostReady&&r.rtc.guestReady)selectMode(r,"direct",tickNow);
    }else if(action==="fail")selectMode(r,"relay",tickNow);
    // Polls stay read-only within the heartbeat interval: much less D1 traffic.
    if(action==="poll"&&tickNow-me.seen<1500)return response(200,signalState(r,tickNow,isHost));
   }
   me.seen=tickNow;
   if(await update(db,row,r))return response(200,signalState(r,tickNow,isHost));
  }
  const row=await byToken(db,h,Date.now());return row?response(409,{error:"Повторите сетевой запрос."}):fail(401,"Комната закрыта.");
 }
 if(p==="/api/room/campaign"){
  if(!(exact(b,["version","seq","input","frame"])||exact(b,["version","seq","input","frame","after"])&&Number.isSafeInteger(b.after)&&b.after>=-1)||b.version!==VERSION||!Number.isSafeInteger(b.seq)||b.seq<0||b.seq>0x7fffffff)return fail(400,"Некорректный пакет.");
  let row=await byToken(db,h,Date.now());if(!row)return fail(401,"Комната закрыта.");
  let r=JSON.parse(row.data),isHost=row.host_token===h,me=isHost?r.host:r.guest;
  if(!r.campaign||transport(r)==="direct")return fail(409,"Другой режим комнаты.");
  const clock=Date.now();
  // Independent mailbox: the host publishes its simulation; guest can only
  // publish bounded intents. No request advances or slows any game clock.
  if(isHost){if(b.input!==null||b.frame!==null&&!campaignFrameOk(globalThis.CoopStream.unpack(b.frame),r.world))return fail(400,"Некорректное состояние игры.");}
  else if(b.frame!==null||!campaignInputOk(b.input))return fail(400,"Некорректное управление.");
  // Heartbeat uses room revision only infrequently. Frames and input don't
  // contend with one another or with negotiation for the same JSON row.
  if(clock-me.seen>1200){
   for(let tries=0;tries<3;tries++){me.seen=clock;if(await update(db,row,r))break;row=await byToken(db,h,Date.now());if(!row)return fail(401,"Комната закрыта.");r=JSON.parse(row.data);me=isHost?r.host:r.guest;}
  }
  if(phase(r,clock)!=="active")return response(200,state(r,clock));
  if(isHost&&b.frame!==null){
   await db.prepare("INSERT INTO native_campaign_frames(code,host_seq,host_frame) VALUES(?,?,?) ON CONFLICT(code) DO UPDATE SET host_seq=excluded.host_seq, host_frame=excluded.host_frame WHERE excluded.host_seq>native_campaign_frames.host_seq").bind(r.code,b.seq,JSON.stringify(b.frame)).run();
  }else if(!isHost){
   await db.prepare("INSERT INTO native_campaign_frames(code,guest_seq,guest_input,guest_input_at) VALUES(?,?,?,?) ON CONFLICT(code) DO UPDATE SET guest_seq=excluded.guest_seq,guest_input=excluded.guest_input,guest_input_at=excluded.guest_input_at WHERE excluded.guest_seq>native_campaign_frames.guest_seq").bind(r.code,b.seq,JSON.stringify(b.input),clock).run();
  }
  const msg=isHost?await db.prepare("SELECT guest_seq,guest_input,guest_input_at FROM native_campaign_frames WHERE code=?").bind(r.code).first():await db.prepare("SELECT host_seq,host_frame FROM native_campaign_frames WHERE code=?").bind(r.code).first();
  const meta=state(r,clock),hasAfter=Number.isSafeInteger(b.after);
  if(isHost)return response(200,{...meta,input:msg?.guest_input&&clock-msg.guest_input_at<850?JSON.parse(msg.guest_input):null,inputAge:msg?.guest_input_at?clock-msg.guest_input_at:0,inputSeq:msg?.guest_seq??-1});
  const fresh=msg?.host_frame&&(!hasAfter||msg.host_seq>b.after);
  const packet=fresh?JSON.parse(msg.host_frame):null;
  return response(200,{...meta,frame:hasAfter?packet:globalThis.CoopStream.unpack(packet),frameSeq:msg?.host_seq??-1});
 }
 if(p!=="/api/room/sync")return fail(404,"Не найдено.");
 if(!exact(b,["version","seq","input"])||b.version!==VERSION||!Number.isSafeInteger(b.seq)||b.seq<0||b.seq>0x7fffffff||!A.moveOk(b.input))return fail(400,"Некорректное управление.");
 for(let tries=0;tries<5;tries++){
  const tickNow=Date.now(),row=await byToken(db,h,tickNow);if(!row)return fail(401,"Комната закрыта. Войдите заново.");
  const r=JSON.parse(row.data),me=row.host_token===h?r.host:r.guest;
  if(r.campaign)return fail(409,"Комната кампании.");
  const expired=expireNegotiation(r,tickNow);
  if(transport(r)==="direct")return response(200,state(r,tickNow));
  if(transport(r)==="negotiating"){
   if(tickNow-me.seen<1500)return response(200,state(r,tickNow));me.seen=tickNow;
   if(await update(db,row,r))return response(200,state(r,tickNow));continue;
  }
  advance(r,tickNow);
  if(tickNow-me.rateAt>=1000){me.rateAt=tickNow;me.rateCount=0;}
  if(++me.rateCount>20)return fail(429,"Слишком частые запросы.");
  me.seen=tickNow;if(b.seq>me.seq){me.seq=b.seq;me.input=b.input;me.inputAt=tickNow;}
  if(await update(db,row,r))return response(200,state(r,tickNow));
 }
 const row=await byToken(db,h,Date.now());return row?response(200,state(JSON.parse(row.data),Date.now())):fail(401,"Комната закрыта.");
}
export default {async fetch(req,env){try{return await route(req,env);}catch(e){return fail(e.status||503,e.status?e.message:"Сервер временно недоступен. Повторите попытку.");}}};
