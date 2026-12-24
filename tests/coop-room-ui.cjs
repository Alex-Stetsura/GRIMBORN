"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),A=require("../src/coop-arena.js"),{createRoomServer}=require("../server/coop-room.cjs");
const source=fs.readFileSync(require.resolve("../src/coop-room-ui.js"),"utf8");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,timeout=6000){const t=Date.now();while(!fn()){if(Date.now()-t>timeout)throw Error("UI state timeout");await sleep(20);}}
function client(fetcher){
 const ids=["host","join","joinForm","code","options","roster","roomRole","roomCode","status","leave","retry","arenaInfo","arena","field","hostBar","guestBar","hostHP","guestHP","waveState","goal","tick","combatNotice","up","left","right","down"];
 const els=new Map(),eventPage=new Map(),eventDoc=new Map(),sentInputs=[];
 const ctx=new Proxy({createRadialGradient(){return{addColorStop(){}}}},{get(t,k){return t[k]??(()=>{});}});
 for(const id of ids){const handlers={};els.set(id,{textContent:"",value:"",disabled:false,hidden:false,dataset:{},getContext:()=>ctx,
  addEventListener:(k,fn)=>handlers[k]=fn,async fire(k,extra={}){return handlers[k]?.({preventDefault(){},pointerId:1,...extra});},setPointerCapture(){},scrollIntoView(){this.scrolled=true;}});
 }
 for(const [id,x,y] of [["up",0,-1],["left",-1,0],["right",1,0],["down",0,1]])els.get(id).dataset={x:String(x),y:String(y)};
 const doc={getElementById:k=>els.get(k),querySelectorAll:()=>["up","left","right","down"].map(k=>els.get(k)),addEventListener:(k,fn)=>eventDoc.set(k,fn),hidden:false};
 const win={addEventListener:(k,fn)=>eventPage.set(k,fn)};
 const fetch=async(route,opts)=>{if(route.endsWith("/sync"))sentInputs.push(JSON.parse(opts.body).input);return fetcher(route,opts);};
 vm.runInNewContext(source,{GrimbornCoopArena:A,document:doc,window:win,fetch,AbortController,setTimeout,clearTimeout,console});
 return {get:id=>els.get(id),eventPage,eventDoc,sentInputs,doc};
}
(async()=>{
 // A static host must never appear to create rooms: initial health check blocks controls.
 const offline=client(async()=>new Response("missing",{status:404}));
 await waitFor(()=>offline.get("retry").hidden===false&&offline.get("status").textContent.includes("не запущен"));
 assert(offline.get("host").disabled&&offline.get("join").disabled);
 await offline.get("host").fire("click");assert.match(offline.get("status").textContent,/не запущен/);
 const {server,roomCount}=createRoomServer();await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const base="http://127.0.0.1:"+server.address().port;
 const fetcher=(route,opts)=>fetch(base+route,opts);
 const h=client(fetcher),g=client(fetcher);
 try{
  await waitFor(()=>!h.get("host").disabled&&!g.get("join").disabled&&h.get("status").textContent.includes("готов"));
  await h.get("host").fire("click");assert.match(h.get("roomCode").textContent,/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
  assert(h.get("options").hidden&&!h.get("roster").hidden&&h.get("right").disabled);
  assert.equal(roomCount(),1);g.get("code").value=h.get("roomCode").textContent.toLowerCase();await g.get("joinForm").fire("submit");
  await waitFor(()=>h.get("status").textContent.includes("Начало через")&&g.get("status").textContent.includes("Начало через"));
  assert(h.get("arena").scrolled&&g.get("arena").scrolled);assert(h.get("right").disabled&&g.get("right").disabled);
  await waitFor(()=>!h.get("right").disabled&&!g.get("right").disabled);
  assert.match(h.get("roomRole").textContent,/Страж/);assert.match(g.get("roomRole").textContent,/Заклинатель/);
  h.eventPage.get("keydown")({code:"KeyD",preventDefault(){}});await g.get("up").fire("pointerdown");
  await waitFor(()=>h.sentInputs.some(x=>x.x===1)&&g.sentInputs.some(x=>x.y===-1));
  h.eventPage.get("blur")();g.doc.hidden=true;g.eventDoc.get("visibilitychange")();
  await waitFor(()=>h.sentInputs.at(-1)?.x===0&&g.sentInputs.at(-1)?.y===0);
  await g.get("leave").fire("click");await waitFor(()=>h.get("status").textContent.includes("закрыта"));
  assert(!h.get("options").hidden&&h.get("right").disabled&&g.get("right").disabled);
  console.log("PASS TEST1 room UI: static hosting blocked, health check, create/join by code, countdown/automatic arena scroll, keyboard+pointer cleanup, shared disconnect");
 }finally{await h.get("leave").fire("click");await g.get("leave").fire("click");server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(err=>{console.error(err);process.exitCode=1;});
