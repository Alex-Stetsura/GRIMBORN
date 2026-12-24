"use strict";
const assert=require("node:assert/strict"),{createRoomServer,VERSION,START_MS}=require("../server/coop-room.cjs"),A=require("../src/coop-arena.js");
(async()=>{
 const {server,roomCount}=createRoomServer();await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port;
 const api=async(route,body={},token)=>{const h={"Content-Type":"application/json"};if(token)h.Authorization="Bearer "+token;const res=await fetch(base+"/api/room/"+route,{method:"POST",headers:h,body:JSON.stringify({version:VERSION,...body})});return [res.status,await res.json()];};
 try{
  let page=await fetch(base);assert.equal(page.status,200);assert.match(await page.text(),/Создать комнату/);
  assert.equal((await fetch(base+"/src/coop-room-ui.js")).status,200);assert.equal((await fetch(base+"/server/coop-room.cjs")).status,404);
  let [n,h]=await api("create");assert.equal(n,201);assert.match(h.code,/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);assert.equal(h.role,"host");assert.equal(h.status,"waiting");assert.equal(h.world.tick,0);
  assert.equal((await api("join",{code:"!!!!!!"}))[0],400);
  let [j,g]=await api("join",{code:h.code});assert.equal(j,200);assert.equal(g.role,"guest");assert.equal(g.status,"ready");assert.notEqual(h.token,g.token);
  assert.equal((await api("join",{code:h.code}))[0],409);
  assert.equal((await api("sync",{seq:0,input:{x:1,y:0}},h.code))[0],401);
  assert.equal((await api("sync",{seq:0,input:{x:100,y:0}},h.token))[0],400);
  assert.equal((await api("sync",{seq:0,input:{x:1,y:0},hp:99999},h.token))[0],400);
  let [status,hold]=await api("sync",{seq:0,input:{x:0,y:0}},h.token);assert.equal(status,200);assert.equal(hold.world.tick,0);
  await new Promise(r=>setTimeout(r,START_MS+150));
  // Both independent role tokens send opposing movement and observe the same shared simulation.
  let ho,go;for(let i=1;i<=12;i++){
   [ho,go]=await Promise.all([api("sync",{seq:i,input:{x:-1,y:0}},h.token),api("sync",{seq:i,input:{x:1,y:0}},g.token)]);
   assert.equal(ho[0],200);assert.equal(go[0],200);assert(A.worldOk(ho[1].world));assert(A.worldOk(go[1].world));await new Promise(r=>setTimeout(r,100));
  }
  assert.equal(ho[1].status,"active");assert(ho[1].world.host.x<275);assert(go[1].world.guest.x>365);assert(ho[1].world.spawned>0);assert(go[1].world.tick>=ho[1].world.tick-2);
  assert.equal((await api("leave",{},g.token))[0],200);assert.equal(roomCount(),0);assert.equal((await api("sync",{seq:13,input:{x:0,y:0}},h.token))[0],401);
  console.log("PASS real HTTP create/join/6-character code, countdown, both clients' authoritative movement, enemy spawn, role isolation, bounds and disconnect");
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
 // Deterministic expiry without waiting 15 minutes.
 let now=1000;const local=createRoomServer({clock:()=>now,tick:false});await new Promise(r=>local.server.listen(0,"127.0.0.1",r));
 try{
  const u="http://127.0.0.1:"+local.server.address().port;
  const r=await fetch(u+"/api/room/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({version:VERSION})});assert.equal(r.status,201);
  now+=15*60*1000+1;local.update();assert.equal(local.roomCount(),0);
  console.log("PASS bounded waiting-room expiry");
 }finally{local.server.closeAllConnections();await new Promise(r=>local.server.close(r));}
})().catch(err=>{console.error(err);process.exitCode=1;});
