"use strict";
const http=require("node:http"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const A=require("../src/coop-arena.js");
const VERSION="room-1",ROOM_LEN=6,MAX_ROOMS=24,WAIT_MS=15*60*1000,ACTIVE_MS=30*1000,MAX_LIFETIME=25*60*1000,START_MS=3000;
const ALPHABET="23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const CODE=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;
const NO_INPUT=Object.freeze({x:0,y:0});
const exact=(obj,keys)=>obj&&typeof obj==="object"&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
const publicFiles=new Set(["coop-room.html","src/coop-arena.js","src/coop-room-ui.js","src/coop-room.css","src/coop.css"]);
function createRoomServer({clock=()=>Date.now(),tick=true}={}){
 const rooms=new Map(),tokens=new Map(),limits=new Map();
 function clean(now=clock()){
  for(const [code,r] of rooms){
   const expired=now-r.created>MAX_LIFETIME||(!r.guest&&now-r.created>WAIT_MS)||(r.guest&&[r.host,r.guest].some(p=>now-p.seen>ACTIVE_MS));
   if(expired){rooms.delete(code);tokens.delete(r.host.token);if(r.guest)tokens.delete(r.guest.token);}
  }
  for(const [key,value] of limits)if(now-value.start>=60000)limits.delete(key);
 }
 function role(r,name){const token=crypto.randomBytes(24).toString("base64url"),p={token,seen:clock(),seq:-1,input:NO_INPUT,inputAt:0,rateAt:clock(),rateCount:0};tokens.set(token,{room:r,name});return p;}
 function makeCode(){let code;do{code=Array.from({length:ROOM_LEN},()=>ALPHABET[crypto.randomInt(ALPHABET.length)]).join("");}while(rooms.has(code));return code;}
 function makeRoom(){const r={code:makeCode(),created:clock(),startAt:null,world:A.makeWorld(),host:null,guest:null};r.host=role(r,"host");rooms.set(r.code,r);return r;}
 function update(){const now=clock();clean(now);for(const r of rooms.values()){if(!r.guest||now<r.startAt||["won","lost"].includes(r.world.phase))continue;const input=p=>now-p.inputAt<=700?p.input:NO_INPUT;r.world=A.stepWorld(r.world,input(r.host),input(r.guest));}}
 const timer=tick?setInterval(update,1000/A.TICK_HZ):null;timer?.unref();
 const auth=req=>{const m=/^Bearer ([A-Za-z0-9_-]{32})$/.exec(req.headers.authorization||"");return m&&tokens.get(m[1]);};
 function json(res,status,body){if(res.destroyed)return;res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(body));}
 function fail(res,status,msg){json(res,status,{error:msg});}
 function read(req){return new Promise((resolve,reject)=>{let n=0,s="",failed=false;req.on("data",b=>{if(failed)return;n+=b.length;if(n>512){failed=true;reject(Object.assign(new Error("Слишком большой запрос."),{status:413}));}else s+=b.toString("utf8");});req.on("end",()=>{if(failed)return;try{resolve(JSON.parse(s));}catch{reject(Object.assign(new Error("Некорректный запрос."),{status:400}));}});req.on("error",reject);});}
 function throttled(ip,now){let row=limits.get(ip);if(!row||now-row.start>=60000){if(limits.size>=512&&!limits.has(ip))return true;row={start:now,count:0};limits.set(ip,row);}return ++row.count>25;}
 function state(r){const now=clock();return {code:r.code,status:!r.guest?"waiting":now<r.startAt?"ready":"active",startsInMs:r.startAt===null?null:Math.max(0,r.startAt-now),world:r.world};}
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,"http://loopback"),route=url.pathname;
   if(!route.startsWith("/api/")){
    if(req.method!=="GET"&&req.method!=="HEAD")return fail(res,405,"Метод не поддерживается.");
    const file=route==="/"?"coop-room.html":route.slice(1);
    if(!publicFiles.has(file))return fail(res,404,"Страница не найдена.");
    const bytes=fs.readFileSync(path.join(__dirname,"..",file));res.writeHead(200,{"Content-Type":mime[path.extname(file)],"Content-Length":bytes.length,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'self'; connect-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; frame-ancestors 'none'","Referrer-Policy":"no-referrer"});return res.end(req.method==="HEAD"?undefined:bytes);
   }
   if(req.method==="GET"&&route==="/api/room/health")return json(res,200,{ok:true,version:VERSION});
   if(req.method!=="POST")return fail(res,405,"Метод не поддерживается.");
   if(!String(req.headers["content-type"]||"").startsWith("application/json"))return fail(res,415,"Требуется JSON.");
   // No cross-origin API. Reject a browser-supplied Origin unless it matches the request host.
   if(req.headers.origin){let origin;try{origin=new URL(req.headers.origin);}catch{return fail(res,403,"Недопустимый источник.");}if(origin.host!==req.headers.host)return fail(res,403,"Недопустимый источник.");}
   clean();const now=clock();
   if(route==="/api/room/create"||route==="/api/room/join"){
    if(throttled(req.socket.remoteAddress,now))return fail(res,429,"Слишком много попыток. Попробуйте через минуту.");
    const body=await read(req);
    if(route.endsWith("create")){
     if(!exact(body,["version"])||body.version!==VERSION)return fail(res,400,"Обновите клиент комнаты.");
     if(rooms.size>=MAX_ROOMS)return fail(res,503,"Все комнаты заняты. Попробуйте позже.");
     const r=makeRoom();return json(res,201,{token:r.host.token,role:"host",...state(r)});
    }
    if(!exact(body,["version","code"])||body.version!==VERSION||typeof body.code!=="string"||!CODE.test(body.code))return fail(res,400,"Введите 6 символов кода.");
    const r=rooms.get(body.code);
    if(!r)return fail(res,404,"Комната не найдена или закрыта.");
    if(r.guest)return fail(res,409,"В комнате уже два игрока.");
    r.guest=role(r,"guest");r.host.seen=now;r.startAt=now+START_MS;return json(res,200,{token:r.guest.token,role:"guest",...state(r)});
   }
   const a=auth(req);if(!a)return fail(res,401,"Комната закрыта. Войдите заново.");
   const r=a.room,p=r[a.name];
   if(now-p.rateAt>=1000){p.rateAt=now;p.rateCount=0;}
   if(++p.rateCount>20)return fail(res,429,"Слишком частые запросы.");
   if(route==="/api/room/leave"){
    const b=await read(req);if(!exact(b,["version"])||b.version!==VERSION)return fail(res,400,"Обновите клиент комнаты.");
    if(rooms.get(r.code)!==r)return fail(res,401,"Комната закрыта.");
    rooms.delete(r.code);tokens.delete(r.host.token);if(r.guest)tokens.delete(r.guest.token);return json(res,200,{ok:true});
   }
   if(route!=="/api/room/sync")return fail(res,404,"Не найдено.");
   const b=await read(req);
   if(!exact(b,["version","seq","input"])||b.version!==VERSION||!Number.isSafeInteger(b.seq)||b.seq<0||b.seq>0x7fffffff||!A.moveOk(b.input))return fail(res,400,"Некорректное управление.");
   if(rooms.get(r.code)!==r||tokens.get(p.token)?.room!==r)return fail(res,401,"Комната закрыта.");
   p.seen=clock();if(b.seq>p.seq){p.seq=b.seq;p.input=b.input;p.inputAt=p.seen;}
   return json(res,200,state(r));
  }catch(e){if(!res.headersSent)fail(res,e.status||500,e.status?e.message:"Не удалось обработать запрос.");}
 });
 server.requestTimeout=10000;server.headersTimeout=5000;server.maxConnections=100;
 server.on("close",()=>clearInterval(timer));
 return {server,update,roomCount:()=>rooms.size};
}
if(require.main===module){
 const host=process.env.GRIMBORN_LAN==="1"?"0.0.0.0":"127.0.0.1",port=Number(process.env.PORT||8787);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error("Invalid PORT");
 const {server}=createRoomServer();server.listen(port,host,()=>console.log("GRIMBORN room server: http://"+(host==="0.0.0.0"?"<IP компьютера>":host)+":"+port+"/"));
}
module.exports={createRoomServer,VERSION,START_MS};
