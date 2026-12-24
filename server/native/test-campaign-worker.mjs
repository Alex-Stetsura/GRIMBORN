import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {pathToFileURL} from "node:url";
import fs from "node:fs";
import * as streamModule from "../../src/coop-stream.js";const stream=streamModule.default??globalThis.CoopStream;
const worker=(await import(pathToFileURL(process.argv[2]||"/tmp/grimborn-campaign-worker.mjs").href)).default;
const db=new DatabaseSync(":memory:");for(const f of ["0001_native_rooms.sql","0002_campaign_frames.sql"])db.exec(fs.readFileSync(new URL(f,import.meta.url),"utf8"));
class D1{prepare(sql){return {bind:(...args)=>this.prepareBound(sql,args),...this.prepareBound(sql,[])}}prepareBound(sql,args){const stmt=db.prepare(sql);return {first:async()=>stmt.get(...args)??null,run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}})}}}
const env={DB:new D1()},BASE="https://campaign.test";
async function get(path){const r=await worker.fetch(new Request(BASE+path),env);assert.equal(r.status,200,path);return r.text();}
async function api(path,body,auth=null,n=200){const r=await worker.fetch(new Request(BASE+"/api/room/"+path,{method:"POST",headers:{"content-type":"application/json",...(auth?{authorization:"Bearer "+auth}:{})},body:JSON.stringify({version:"room-2",...body})}),env);const d=await r.json();assert.equal(r.status,n,JSON.stringify(d));return d;}
const html=await get("/");assert.match(html,/src\/coop-campaign.js/);for(const [,f] of html.matchAll(/src="([^"]+\.js[^"]*)"/g))await get("/"+f);
const h=await api("create",{campaign:true,rtc:false,map:1,hero:1,difficulty:0},null,201),g=await api("join",{campaign:true,rtc:false,code:h.code,hero:2});
assert(h.campaign&&g.campaign);await api("join",{campaign:true,rtc:false,code:h.code,hero:0},null,409);
await new Promise(r=>setTimeout(r,3120));
const input={x:.5,y:0,dash:1,ult:0,choice:-1,choiceId:0};const empty={enemies:[],shots:[],enemyShots:[],gems:[],fx:[],poison:[],zones:[],acid:[],cave:[],night:[],souls:[]};
const frame={v:1,id:10,t:14.5,map:1,level:0,host:{heroId:1,x:4,y:2,hp:100,max:110},guest:{heroId:2,x:14,y:5,hp:80,max:125},...empty};
let a=await api("campaign",{seq:0,input:null,frame},h.token);assert.equal(a.world.tick,0);
let b=await api("campaign",{seq:0,input,frame:null},g.token);assert.equal(b.frame.t,14.5);assert.equal(b.world.tick,0);
a=await api("campaign",{seq:1,input:null,frame:{...frame,id:11,t:15.5}},h.token);assert.deepEqual(a.input,input);assert.equal(a.world.tick,0);
await api("campaign",{seq:2,input,frame},g.token,400);await api("campaign",{seq:2,input:{...input,hp:999},frame:null},g.token,400);
await api("campaign",{seq:2,input:null,frame:{...frame,map:0}},h.token,400);
await api("sync",{seq:2,input:{x:1,y:0,dash:false,upgrade:-1}},h.token,409);
b=await api("campaign",{seq:3,input,frame:null},g.token);assert.equal(b.frame.t,15.5);
const compact=stream.pack({...frame,id:12,t:17});
await api("campaign",{seq:5,input:null,frame:compact,after:-1},h.token);
await api("campaign",{seq:4,input:null,frame:{...frame,id:10,t:14},after:-1},h.token);
b=await api("campaign",{seq:5,input,frame:null,after:-1},g.token);assert.equal(stream.unpack(b.frame).t,17);assert.equal(b.frameSeq,5);
const duplicate=await api("campaign",{seq:6,input,frame:null,after:5},g.token);assert.equal(duplicate.frame,null);
await api("campaign",{seq:4,input:{...input,x:-1},frame:null,after:5},g.token);
a=await api("campaign",{seq:6,input:null,frame:null,after:-1},h.token);assert.equal(a.input.x,.5);assert.equal(a.inputSeq,6);
const oldGuest=await api("campaign",{seq:7,input,frame:null},g.token);assert.equal(oldGuest.frame.t,17);assert.equal(oldGuest.frame.packed,undefined);

await api("leave",{},h.token);await api("campaign",{seq:8,input,frame:null},g.token,401);
// Lost response + double tap: same credential recovers the original room/role.
const hc={campaign:true,rtc:false,stun:false,map:0,hero:0,difficulty:1,requestToken:"h".repeat(32)};
const hs=await Promise.all([api("create",hc,null,201),api("create",hc,null,201)]);
assert.equal(hs[0].code,hs[1].code);assert.equal(hs[0].token,hc.requestToken);
const gq={campaign:true,rtc:false,stun:false,code:hs[0].code,hero:2,requestToken:"g".repeat(32)};
const gs=await Promise.all([api("join",gq),api("join",gq)]);assert.equal(gs[0].code,gs[1].code);assert.equal(gs[0].token,gq.requestToken);assert.equal(gs[1].world.guest.hero,2);
await api("join",{...gq,requestToken:"z".repeat(32)},null,409);
await api("join",{...gq,requestToken:"short"},null,400);
const row=db.prepare("SELECT guest_token,expires_at,data FROM native_rooms WHERE code=?").get(hs[0].code);assert.notEqual(row.guest_token,gq.requestToken);assert(row.expires_at-Date.now()>85000);
await api("leave",{},hs[0].token);
console.log("PASS repeated request recovery, double tap, hashed credentials, 90 second mobile room lease");
console.log("PASS campaign assets, authenticated room, independent frame and input mailboxes, original simulation not ticked on HTTP, peer isolation");
