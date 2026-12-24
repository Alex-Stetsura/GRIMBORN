import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const worker=(await import(pathToFileURL(process.argv[2]||'/tmp/native-worker-test.mjs').href)).default;
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(new URL('./0001_native_rooms.sql',import.meta.url),'utf8'));db.exec(fs.readFileSync(new URL('./0002_campaign_frames.sql',import.meta.url),'utf8'));
class D1{prepare(sql){return {bind:(...args)=>this.prepareBound(sql,args),...this.prepareBound(sql,[])}}prepareBound(sql,args){const stmt=db.prepare(sql);return {first:async()=>stmt.get(...args)??null,run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}})}}}
const env={DB:new D1()},url='https://native.test';
async function call(p,method='GET',b,token){const headers={};if(b)headers['content-type']='application/json';if(token)headers.authorization='Bearer '+token;const r=await worker.fetch(new Request(url+p,{method,headers,body:b?JSON.stringify(b):undefined}),env);return [r.status,r.headers.get('content-type').includes('json')?await r.json():await r.text()]}
const api=(p,b={},token)=>call('/api/room/'+p,'POST',{version:'room-2',...b},token);
assert.deepEqual(await call('/api/room/health'),[200,{ok:true,version:'room-2'}]);
const html=(await call('/coop-native.html'))[1];assert.match(html,/Лес проклятых/);assert.match(html,/Пещера/);
for(const match of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)){const asset=await call(match[1]);assert.equal(asset[0],200,match[1]);}
const make=(x=0,y=0,dash=false,upgrade=-1)=>({x,y,dash,upgrade});
for(const map of [0,1]){
 const [hs,h]=await api('create',{map,hero:0,difficulty:0});assert.equal(hs,201,JSON.stringify(h));assert.equal(h.world.host.hero,0);assert.equal(h.world.map,map);
 const [gs,g]=await api('join',{code:h.code,hero:2});assert.equal(gs,200,JSON.stringify(g));assert.equal(g.world.guest.hero,2);assert.equal(g.world.map,map);
 assert.equal((await api('join',{code:h.code,hero:7}))[0],409);
 assert.equal((await api('sync',{seq:0,input:{...make(),hp:99999}},h.token))[0],400);
 await new Promise(r=>setTimeout(r,3150));
 let a,b;for(let i=0;i<24;i++){[a,b]=await Promise.all([api('sync',{seq:i,input:make(-1,0,i===0)},h.token),api('sync',{seq:i,input:make(1,0,i===0)},g.token)]);assert.equal(a[0],200,JSON.stringify(a));assert.equal(b[0],200,JSON.stringify(b));await new Promise(r=>setTimeout(r,100));}
 assert.equal(a[1].status,'active');assert(a[1].world.host.x<-48);assert(b[1].world.guest.x>48);assert(Math.hypot(a[1].world.host.x-a[1].world.guest.x,a[1].world.host.y-a[1].world.guest.y)<=300.001);assert(a[1].world.spawned>0);assert.equal(a[1].world.map,map);assert.equal(b[1].world.map,map);
 assert.equal((await api('leave',{},h.token))[0],200);assert.equal((await api('sync',{seq:30,input:make()},g.token))[0],401);
}
console.log("PASS both original map rooms, independent hero selection, public worker D1 API, dash, enemy spawning, server tether, and exit");
