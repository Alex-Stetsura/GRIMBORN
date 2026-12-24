import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {pathToFileURL} from "node:url";
import fs from "node:fs";
const worker=(await import(pathToFileURL(process.argv[2]||"/tmp/grimborn-ws-worker.mjs").href)).default;
const db=new DatabaseSync(":memory:");for(const f of ["0001_native_rooms.sql","0002_campaign_frames.sql"])db.exec(fs.readFileSync(new URL(f,import.meta.url),"utf8"));
let batches=0,blocking=null;
class D1{
 prepare(sql){return {bind:(...args)=>this.bound(sql,args),...this.bound(sql,[])}}
 bound(sql,args){const stmt=db.prepare(sql);return {first:async()=>stmt.get(...args)??null,run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}}),stmt,sql,args}}
 async batch(statements){batches++;if(blocking)await blocking;db.exec("BEGIN");try{const results=statements.map(x=>/^SELECT/.test(x.sql)?{results:x.stmt.all(...x.args)}:{meta:{changes:Number(x.stmt.run(...x.args).changes)}});db.exec("COMMIT");return results;}catch(e){db.exec("ROLLBACK");throw e;}}
}
const env={DB:new D1()},BASE="https://campaign.test",NativeResponse=globalThis.Response;
class MockSocket{
 constructor(){this.handlers={};this.out=[];this.closed=null;}
 addEventListener(name,fn){this.handlers[name]=fn;}
 accept(){this.accepted=true;}
 send(raw){this.out.push(JSON.parse(raw));}
 close(code,reason){this.closed={code,reason};}
 emit(v){this.handlers.message({data:JSON.stringify(v)});}
}
let server;
globalThis.WebSocketPair=class{constructor(){this[0]=new MockSocket();this[1]=server=new MockSocket();}};
globalThis.Response=class{constructor(body,options){if(options?.status===101){this.status=101;this.headers=new Headers(options.headers);this.webSocket=options.webSocket;}else return new NativeResponse(body,options);}};
const now=Date.now();let clock=now;Date.now=()=>clock;
async function api(path,body,auth=null,n=200){const r=await worker.fetch(new Request(BASE+"/api/room/"+path,{method:"POST",headers:{"content-type":"application/json",...(auth?{authorization:"Bearer "+auth}:{})},body:JSON.stringify({version:"room-2",...body})}),env);const d=await r.json();assert.equal(r.status,n,JSON.stringify(d));return d;}
async function upgrade(t,n=101,origin=BASE,query=""){const prev=server,r=await worker.fetch(new Request(BASE+"/api/room/campaign-ws"+query,{headers:{upgrade:"websocket",origin,"sec-websocket-protocol":"grimborn-mailbox-v1, auth."+t}}),env);assert.equal(r.status,n);if(n===101){assert.notEqual(server,prev);assert.equal(r.headers.get("sec-websocket-protocol"),"grimborn-mailbox-v1");assert.deepEqual(server.out,[{ready:true}]);return server;}}
async function setup(){const host=await api("create",{campaign:true,rtc:false,map:1,hero:1,difficulty:0},null,201),guest=await api("join",{campaign:true,rtc:false,code:host.code,hero:2});clock+=3100;return {host,guest};}
const input={x:.4,y:0,dash:4,ult:0,choice:-1,choiceId:0},empty={enemies:[],shots:[],enemyShots:[],gems:[],fx:[],poison:[],zones:[],acid:[],cave:[],night:[],souls:[]};
const frame={v:1,id:10,t:14.5,map:1,level:0,host:{heroId:1,x:4,y:2,hp:100,max:110},guest:{heroId:2,x:14,y:5,hp:80,max:125},...empty};
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const push=(s,seq,frame,input,after=-1)=>s.emit({seq,frame,input,after});
const {host,guest}=await setup();
await upgrade(host.token,403,"https://wrong.test");await upgrade(host.token,403,BASE,"?token=forbidden");await upgrade("x".repeat(32),401);
const h=await upgrade(host.token),g=await upgrade(guest.token);
const html=await worker.fetch(new Request(BASE+"/"),env);assert.match(await html.text(),/coop-mailbox-socket.js/);assert.match(html.headers.get("content-security-policy"),/wss:\/\/campaign.test/);
push(h,1,frame,null);await tick();assert.equal(h.out.at(-1).ack,1);
push(g,1,null,input);await tick();assert.equal(g.out.at(-1).frame.id,10);
push(h,2,{...frame,id:11},null);await tick();assert.deepEqual(h.out.at(-1).input,input);
push(g,2,null,input,1);await tick();assert.equal(g.out.at(-1).frame.id,11);
push(g,3,null,input,2);await tick();assert.equal(g.out.at(-1).frame,null);
let before=batches;
push(h,3,{...frame,id:12},null);await tick();assert.equal(batches-before,1,"one DB batch per steady-state exchange");
push(h,2,{...frame,id:9},null);await tick();assert.equal(batches-before,1,"stale client packet ignored");
let resolve;blocking=new Promise(r=>resolve=r);before=batches;
push(h,4,{...frame,id:13},null);await tick();
push(h,5,{...frame,id:14},null);push(h,6,{...frame,id:15},null);blocking=null;resolve();await tick();await tick();
assert.equal(batches-before,2,"one in-flight and latest pending only");
assert.equal(h.out.at(-1).ack,6);
push(g,4,null,input,2);await tick();assert.equal(g.out.at(-1).frame.id,15);
const another=await setup(),h2=await upgrade(another.host.token),g2=await upgrade(another.guest.token);
push(g2,1,null,input);await tick();assert.equal(g2.out.at(-1).frame,null,"other room frame isolation");
push(g2,2,frame,input);await tick();assert.equal(g2.closed.code,4004,"guest cannot publish authority");
push(h2,1,frame,input);await tick();assert.equal(h2.closed.code,4004,"host cannot impersonate guest");
// Close fallback uses identical persistent mailbox and no run reset.
h.handlers.close();g.handlers.close();
const fallback=await api("campaign",{seq:7,input:null,frame:{...frame,id:16},after:-1},host.token);assert.equal(fallback.world.tick,0);
const guestFallback=await api("campaign",{seq:5,input,frame:null,after:6},guest.token);assert.equal(guestFallback.frame.id,16);
const revoked=await upgrade(guest.token);await api("leave",{},host.token);push(revoked,6,null,input);await tick();assert.equal(revoked.closed.code,4001);
console.log("PASS authenticated WebSocket upgrade origin/token/role, D1 transaction, coalescing, sequence ordering, peer isolation, HTTP fallback continuity; actual entry asset/CSP");
