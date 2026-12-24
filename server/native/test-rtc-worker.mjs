import assert from "node:assert/strict";import {DatabaseSync} from "node:sqlite";import fs from "node:fs";import {pathToFileURL} from "node:url";import vm from "node:vm";
const worker=(await import(pathToFileURL(process.argv[2]||"/tmp/native-rtc-worker.mjs").href)).default;
const context=vm.createContext({console,performance,setInterval,clearInterval,setTimeout,clearTimeout});
vm.runInContext(["location-geometry.js","coop-native-engine.js","coop-native-rtc.js"].map(p=>fs.readFileSync(new URL("../../src/"+p,import.meta.url),"utf8")).join("\n"),context);
const {GrimbornCoopNative:A,GrimbornCoopRTC:RTC}=context;
const db=new DatabaseSync(":memory:");db.exec(fs.readFileSync(new URL("./0001_native_rooms.sql",import.meta.url),"utf8"));db.exec(fs.readFileSync(new URL("./0002_campaign_frames.sql",import.meta.url),"utf8"));
class D1{prepare(sql){return {bind:(...args)=>this.prepareBound(sql,args),...this.prepareBound(sql,[])}}prepareBound(sql,args){const stmt=db.prepare(sql);return {first:async()=>stmt.get(...args)??null,run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}})}}}
const env={DB:new D1()},url="https://native.test";
async function call(p,method="GET",b,token){const headers={};if(b)headers["content-type"]="application/json";if(token)headers.authorization="Bearer "+token;const r=await worker.fetch(new Request(url+p,{method,headers,body:b?JSON.stringify(b):undefined}),env);return [r.status,r.headers.get("content-type").includes("json")?await r.json():await r.text()]}
const api=async(p,b={},token)=>call("/api/room/"+p,"POST",{version:"room-2",...b},token);
const expect=async(p,b,t,n)=>{const [status,d]=await api(p,b,t);assert.equal(status,n,JSON.stringify(d));return d;};
const signal=(t,action,sdp,n=200)=>expect("signal",sdp?{action,sdp}:{action},t,n);
const zero={x:0,y:0,dash:false,upgrade:-1};
const desc=(answer=false)=>["v=0","o=- 123 2 IN IP4 127.0.0.1","s=-","t=0 0","m=application 9 UDP/DTLS/SCTP webrtc-datachannel","c=IN IP4 0.0.0.0","a=ice-ufrag:abcd","a=ice-pwd:123456789012345678901234","a=fingerprint:sha-256 "+Array(32).fill("12").join(":"),"a=setup:"+(answer?"active":"actpass"),"a=mid:0","a=sctp-port:5000","a=candidate:1234 1 udp 2122260223 "+(answer?"192.168.1.15":"c4a4b90a-b201-4fd7-9c3d-1a2b3c4d5e6f.local")+" 12345 typ host generation 0","a=end-of-candidates",""].join("\r\n");
let h=await expect("create",{map:0,hero:0,difficulty:0,rtc:true},null,201);
assert.equal(h.transport,"negotiating");assert.equal(h.status,"waiting");assert.equal(h.world.tick,0);
assert.equal((await signal(h.token,"offer",desc())).transport,"negotiating");
let g=await expect("join",{code:h.code,hero:2,rtc:true},null,200);
assert.equal(g.transport,"negotiating");assert.equal(g.startsInMs,null);
assert.equal((await signal("x".repeat(32),"poll",null,401)).error,"Комната закрыта. Войдите заново.");
assert.equal((await signal(g.token,"poll")).offer,desc());
assert.equal((await signal(h.token,"poll")).offer,undefined);
assert.equal((await signal(g.token,"ready",null,409)).error,"Дождитесь соединения.");
await signal(g.token,"answer",desc(true).replace("m=application","m=audio"),400);
await signal(g.token,"answer",desc(true).replace("typ host","typ srflx"),400);
await signal(g.token,"offer",desc(),403);
assert.equal((await signal(g.token,"answer",desc(true))).transport,"negotiating");
assert.equal((await signal(h.token,"poll")).answer,desc(true));
assert.equal((await signal(h.token,"ready")).transport,"negotiating");
let ready=await signal(g.token,"ready");assert.equal(ready.transport,"direct");assert.equal(ready.offer,undefined);assert(ready.startsInMs>0);
assert.equal((await signal(h.token,"fail")).transport,"direct");
await new Promise(r=>setTimeout(r,3150));
let direct=await expect("sync",{seq:0,input:{...zero,x:1}},h.token,200);
assert.equal(direct.transport,"direct");assert.equal(direct.world.tick,0);assert.equal(direct.status,"active");
await expect("leave",{},h.token,200);
console.log("PASS authenticated automatic SDP exchange, mDNS host validation, two-sided direct commit, immutable relay fence");

h=await expect("create",{map:0,hero:0,difficulty:0,rtc:true},null,201);await signal(h.token,"offer",desc());
g=await expect("join",{code:h.code,hero:2,rtc:false},null,200);
assert.equal(g.transport,"relay");assert.equal((await signal(h.token,"poll")).offer,undefined);
await expect("leave",{},g.token,200);

h=await expect("create",{map:1,hero:0,difficulty:0,rtc:true},null,201);
g=await expect("join",{code:h.code,hero:2,rtc:true},null,200);
const row=JSON.parse(db.prepare("SELECT data FROM native_rooms WHERE code=?").get(h.code).data);
row.rtc.deadline=Date.now()-1;db.prepare("UPDATE native_rooms SET data=? WHERE code=?").run(JSON.stringify(row),h.code);
const expired=await signal(g.token,"poll");assert.equal(expired.transport,"relay");assert.equal(expired.world.tick,0);assert(expired.startsInMs>0);
assert.equal((await signal(h.token,"ready")).transport,"relay");
await new Promise(r=>setTimeout(r,3150));
assert((await expect("sync",{seq:1,input:zero},g.token,200)).world.tick>0);
await expect("leave",{},h.token,200);
console.log("PASS compatibility fallback, negotiation timeout, one-time server relay start");

// Actual client Session logic driven against real Worker routes, mocked only
// ICE/SCTP primitives. Mock pairs simulate successful local network opening.
class DC{
 constructor(label){this.label=label;this.readyState="connecting";this.bufferedAmount=0;this.peer=null;}
 send(raw){if(this.readyState!=="open")throw Error("closed");queueMicrotask(()=>this.peer?.onmessage?.({data:raw}));}
 close(){if(this.readyState==="closed")return;this.readyState="closed";this.onclose?.();if(this.peer){this.peer.readyState="closed";this.peer.onclose?.();}}
 open(){this.readyState="open";this.onopen?.();}
}
class MockRTC{
 static host=null;static guest=null;
 constructor(config){assert(Array.isArray(config.iceServers)&&config.iceServers.length===0);this.iceGatheringState="complete";this.connectionState="new";this.iceConnectionState="new";if(!MockRTC.host)MockRTC.host=this;else MockRTC.guest=this;}
 createDataChannel(label){return this.channel=new DC(label);}
 async createOffer(){return {type:"offer",sdp:desc()};}
 async createAnswer(){return {type:"answer",sdp:desc(true)};}
 async setLocalDescription(v){this.localDescription=v;}
 async setRemoteDescription(v){this.remoteDescription=v;if(v.type==="answer"){
  const host=MockRTC.host,guest=MockRTC.guest;
  const peer=guest.channel=new DC(host.channel.label);host.channel.peer=peer;peer.peer=host.channel;guest.ondatachannel({channel:peer});host.channel.open();peer.open();
 }}
 close(){this.connectionState="closed";}
}
h=await expect("create",{map:0,hero:0,difficulty:0,rtc:true},null,201);
g=await expect("join",{code:h.code,hero:2,rtc:true},null,200);
const clientApi=async(p,b,t)=>{const [s,d]=await api(p,b,t);if(s!==200)throw Object.assign(Error(d.error),{fatal:s===401});return d;};
let hw=null,gw=null,hm=null,gm=null,errors=[];
const host=new RTC.Session({role:"host",token:h.token,api:clientApi,engine:A,RTC:MockRTC,input:()=>({...zero,x:-1}),onState:d=>{hw=d.world;},onMode:v=>{hm=v;},onError:e=>errors.push(e)});
const guest=new RTC.Session({role:"guest",token:g.token,api:clientApi,engine:A,RTC:MockRTC,input:()=>({...zero,x:1}),onState:d=>{gw=d.world;},onMode:v=>{gm=v;},onError:e=>errors.push(e)});
await Promise.all([host.start(h),guest.start(g)]);
for(let i=0;i<100&&(!hw||!gw||Math.min(hw.tick,gw.tick)<25);i++)await new Promise(r=>setTimeout(r,100));
assert.equal(hm,"direct",JSON.stringify(errors));assert.equal(gm,"direct",JSON.stringify(errors));assert(hw.tick>=25&&gw.tick>=25);assert(hw.host.x<-48&&gw.guest.x>48);assert(A.worldOk(hw)&&A.worldOk(gw));assert(Math.abs(hw.tick-gw.tick)<8);
assert.equal((await signal(h.token,"poll")).world.tick,0);assert.deepEqual(errors,[]);
host.close();guest.close();await expect("leave",{},h.token,200);
console.log("PASS client Sessions direct host 30 Hz, guest input, shared snapshot sync through mock LAN channel; physical device test outstanding");

// No candidate -> session asks the server, not unilateral fallback.
class EmptyRTC extends MockRTC{async createOffer(){return {type:"offer",sdp:desc().replace(/^a=candidate:.*\r\n/m,"")};}}
MockRTC.host=MockRTC.guest=null;h=await expect("create",{map:0,hero:0,difficulty:0,rtc:true},null,201);
let fallback=null;const empty=new RTC.Session({role:"host",token:h.token,api:clientApi,engine:A,RTC:EmptyRTC,onMode:d=>fallback=d});
await empty.start(h);for(let i=0;i<30&&!fallback;i++)await new Promise(r=>setTimeout(r,100));
assert.equal(fallback,"relay");assert.equal((await signal(h.token,"poll")).transport,"relay");await expect("leave",{},h.token,200);
console.log("PASS no local candidate falls back through server CAS");

// Both campaign peers explicitly opt into STUN. Server-reflexive numeric
// candidates are permitted only there; media and paid TURN remain blocked.
const sr=(answer=false)=>desc(answer).replace(/^a=candidate:.*\r\n/m,"a=candidate:89 1 udp 1686052607 "+(answer?"198.51.100.2":"203.0.113.1")+" 34567 typ srflx raddr 0.0.0.0 rport 0 generation 0\r\n");
assert(RTC.usableSdp(sr(),true));assert(!RTC.usableSdp(sr()));assert(!RTC.usableSdp(sr().replace("typ srflx","typ relay"),true));
h=await expect("create",{map:1,hero:0,difficulty:0,rtc:true,campaign:true,stun:true},null,201);
await signal(h.token,"offer",sr().replace("203.0.113.1","192.168.1.25"),400);
await signal(h.token,"offer",sr().replace("typ srflx","typ relay"),400);
await signal(h.token,"offer",sr(),200);
g=await expect("join",{code:h.code,hero:2,rtc:true,campaign:true,stun:false},null,200);
assert.equal(g.transport,"relay");assert.equal((await signal(g.token,"poll")).offer,undefined);
await expect("leave",{},h.token,200);
console.log("PASS STUN consent mismatch drops candidate SDP, private srflx and TURN rejected");
class StunRTC extends MockRTC{
 constructor(config){assert.equal(config.iceServers.length,1);assert.equal(config.iceServers[0].urls,"stun:stun.cloudflare.com:3478");super({iceServers:[]});}
 createDataChannel(label,opts){assert.equal(opts.ordered,false);assert.equal(opts.maxRetransmits,1);return super.createDataChannel(label);}
 async createOffer(){return {type:"offer",sdp:sr()};}
 async createAnswer(){return {type:"answer",sdp:sr(true)};}
}
MockRTC.host=MockRTC.guest=null;hw=gw=hm=gm=null;errors=[];
h=await expect("create",{map:1,hero:0,difficulty:0,rtc:true,campaign:true,stun:true},null,201);
g=await expect("join",{code:h.code,hero:2,rtc:true,campaign:true,stun:true},null,200);
const hs=new RTC.Session({role:"host",token:h.token,api:clientApi,engine:A,RTC:StunRTC,stun:true,campaignFallback:true,input:()=>zero,onState:d=>{hw=d.world;},onMode:v=>{hm=v;},onError:e=>errors.push(e)});
const gs=new RTC.Session({role:"guest",token:g.token,api:clientApi,engine:A,RTC:StunRTC,stun:true,campaignFallback:true,input:()=>zero,onState:d=>{gw=d.world;},onMode:v=>{gm=v;},onError:e=>errors.push(e)});
await Promise.all([hs.start(h),gs.start(g)]);
for(let i=0;i<80&&(!hw||!gw||Math.min(hw.tick,gw.tick)<25);i++)await new Promise(r=>setTimeout(r,100));
assert.equal(hm,"direct",JSON.stringify(errors));assert.equal(gm,"direct",JSON.stringify(errors));
assert(hw.tick>=25&&gw.tick>=25);
const before=JSON.parse(db.prepare("SELECT data FROM native_rooms WHERE code=?").get(h.code).data);
hs.dc.close();
for(let i=0;i<30&&(hm!=="relay"||gm!=="relay");i++)await new Promise(r=>setTimeout(r,100));
assert.equal(hm,"relay",JSON.stringify(errors));assert.equal(gm,"relay",JSON.stringify(errors));
const after=JSON.parse(db.prepare("SELECT data FROM native_rooms WHERE code=?").get(h.code).data);
assert.equal(after.startAt,before.startAt,"direct fallback must not reset match start");
assert.equal(after.world.tick,0);assert.equal(after.rtc.mode,"relay");assert.equal((await signal(h.token,"ready")).transport,"relay");
hs.close();gs.close();await expect("leave",{},h.token,200);assert.deepEqual(errors,[]);
console.log("PASS actual STUN-configured client Sessions, unordered partially reliable data, direct-to-relay loss fallback without reset; simulated candidates only");
