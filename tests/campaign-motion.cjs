/* Node VM regression for the directional combat and animation release.
   Deterministic DOM/canvas/storage stubs; no real-device FPS claim. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function load(dir, viewport=[390,844]){
 const elements=new Map(),storage=new Map(),events={},frames=[],calls=[];
 let capture=false;
 const canvasContext=()=>new Proxy({},{
  get(o,k){if(k in o)return o[k];if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return (...args)=>{if(capture)calls.push([k,...args.map(a=>typeof a==='object'?'object':a)]);};},
  set(o,k,v){o[k]=v;if(capture)calls.push(['set',k,typeof v==='object'?'object':v]);return true;}
 });
 function el(id){const classes=new Set();const handlers={};return {id,width:0,height:0,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},getContext:()=>canvasContext(),addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}}}
 function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}
 const doc={getElementById:get,createElement:()=>el('new'),querySelector:()=>null,querySelectorAll:()=>[],body:el('body'),addEventListener(k,f){events[k]=f},hidden:false};
 storage.set('cb03',JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}}));
 storage.set('cb_settings',JSON.stringify({music:false,fps:true}));
 let now=1000;let seed=12345678,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let math=Object.create(Math);math.random=rand;
 const ctx=vm.createContext({crypto:{getRandomValues(a){a[0]=0xffffffff;return a;}},document:doc,console:{log(){},warn(){}},Math:math,innerWidth:viewport[0],innerHeight:viewport[1],performance:{now:()=>now},requestAnimationFrame:f=>frames.push(f),addEventListener:(k,f)=>events[k]=f,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;
 const run=code=>vm.runInContext(code,ctx);
 const html=fs.readFileSync(path.join(dir,'campaign.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);
 }
 return {run,get,storage,events,frames,now(t){now=t},resetSeed(){seed=12345678},capture(fn){calls.length=0;capture=true;fn();capture=false;return JSON.stringify(calls)}};
}


const ROOT=process.argv[2]||root,SEND_INTERVAL=Number(process.argv[3])||50;

const host=load(ROOT),guest=load(ROOT);
for(const [a,role] of [[host,"host"],[guest,"guest"]]){
 a.run('CampaignCoop.testStart({role:'+JSON.stringify(role)+',world:GrimbornCoopNative.makeWorld(0,0,2,0)})');
}
host.run('const players=CampaignCoop.testPlayers();players.host.x=0;players.host.y=0;players.guest.x=48;players.guest.y=0');
let frame=JSON.parse(host.run('JSON.stringify(CampaignCoop.testFrame(true))'));
guest.run('CampaignCoop.testAccept('+JSON.stringify(frame)+');CampaignCoop.guestFrame(.016);');
const toHost=[],toGuest=[];let seq=0,sendAt=0,hostAt=0,frameAt=0,nextGuest=0;
let stalls=0,reverse=0,worst=0,errSum=0,errN=0,stepSum=0,stepN=0,last=null,noMotion=0,noMotionMax=0;
const direction=t=> t<1000?1:t<2200?-1:t<3200?1:t<4400?-1:t<5600?1:t<6800?-1:0;
const delay=i=>[41,92,55,110,38,76,45,60][i%8];
for(let ms=16;ms<=8200;ms+=16){
 let t=1000+ms;host.now(t);guest.now(t);
 const dir=direction(ms);guest.run('mx='+dir+';my=0;');
 const dtHost=(ms>=2100&&ms<=3500)?64:16;
 if(ms>=hostAt+dtHost){hostAt=ms;
  while(toHost.length&&toHost[0].at<=ms){const q=toHost.shift();host.run('CampaignCoop.testInput('+JSON.stringify(q.input)+',0,'+q.seq+',"relay")')}
  host.run('time+='+Math.min(.045,dtHost/1000)+';CampaignCoop.stepPlayers('+Math.min(.045,dtHost/1000)+')');
 }
 if(ms>=frameAt+80){frameAt=ms;
  const f=JSON.parse(host.run('JSON.stringify(CampaignCoop.testFrame(true))')); // authoritative frame (new and legacy)
  if(f.id%11!==4){toGuest.push({at:ms+delay(f.id+2),f});toGuest.sort((a,b)=>a.at-b.at);}
 }
 while(toGuest.length&&toGuest[0].at<=ms){const q=toGuest.shift();guest.run('CampaignCoop.testAccept('+JSON.stringify(q.f)+')');}
 // 64 ms browser hiccup and short data loss; mobile RAF can stall.
 const dtGuest=(ms>=4100&&ms<=4700)?64:16;
 if(ms>=nextGuest+dtGuest){
  nextGuest=ms;guest.run('CampaignCoop.guestFrame('+Math.min(.045,dtGuest/1000)+')');
  const g=guest.run('p.x'),h=host.run('CampaignCoop.testPlayers().guest.x');
  if(ms>400){const error=Math.abs(g-h);errSum+=error;errN++;worst=Math.max(worst,error);}
  if(last!==null&&dir===direction(ms-dtGuest)&&dir!==0&&ms>200){
   const dx=(g-last)*dir;stepSum+=dx;stepN++;
   if(dx<-.001)reverse++;
   if(dx<.04){noMotion++;noMotionMax=Math.max(noMotionMax,noMotion);}else noMotion=0;
  }
  last=g;
 }
 if(ms>=sendAt+SEND_INTERVAL){sendAt=ms;seq++;
  let input;
  if(guest.run('typeof CampaignCoop.testIntent==="function"'))input=JSON.parse(guest.run('JSON.stringify(CampaignCoop.testIntent('+seq+',"relay"))'));
  else input={x:dir,y:0,dash:0,ult:0,choice:-1,choiceId:0}; 
  if(seq%17!==6){toHost.push({at:ms+delay(seq),seq,input});toHost.sort((a,b)=>a.at-b.at);}
 }
}
const finalError=Math.abs(guest.run('p.x')-host.run('CampaignCoop.testPlayers().guest.x'));
const report={meanPositionError:Math.round(errSum/errN*100)/100,worstPositionError:Math.round(worst*100)/100,reverseSteps:reverse,longestHoldFrames:noMotionMax,meanForwardStep:Math.round(stepSum/stepN*100)/100,settledError:Math.round(finalError*100)/100};
console.log(JSON.stringify(report));
if(process.argv.includes("--assert")){
 assert(reverse===0,"local movement should never reverse from routine correction: "+reverse);
 assert(finalError<4,"settles to host after release: "+finalError);
 assert(noMotionMax<=4,"unwanted movement hold: "+noMotionMax);
}
if(process.argv.includes("--assert")){
 const h=load(ROOT),g=load(ROOT);
 for(const [a,role] of [[h,"host"],[g,"guest"]]){a.run('CampaignCoop.testStart({role:'+JSON.stringify(role)+',world:GrimbornCoopNative.makeWorld(0,0,2,0)})');}
 h.run('const q=CampaignCoop.testPlayers();q.host.x=0;q.host.y=0;q.guest.x=48;q.guest.y=0');
 const first=JSON.parse(h.run('JSON.stringify(CampaignCoop.testFrame(true))'));
 g.run('CampaignCoop.testAccept('+JSON.stringify(first)+');CampaignCoop.guestFrame(.016);mx=1;my=0;');
 // Continue on open ground up to tether, include an ordinary dash.
 for(let i=1;i<=360;i++){h.now(1000+i*16);g.now(1000+i*16);
  if(i===18)g.run("CampaignCoop.requestDash();CampaignCoop.requestDash()");
  if(i%4===0){
   const intent=JSON.parse(g.run('JSON.stringify(CampaignCoop.testIntent('+i+'))'));
   h.run('CampaignCoop.testInput('+JSON.stringify(intent)+',0,'+i+')');
   assert(intent.dash<=1,"cooldown prevents repeated dash before ACK");
  }
  h.run('time+=.016;CampaignCoop.stepPlayers(.016)');
  if(i%5===0){const f=JSON.parse(h.run('JSON.stringify(CampaignCoop.testFrame(true))'));g.run('CampaignCoop.testAccept('+JSON.stringify(f)+')');}
  g.run('CampaignCoop.guestFrame(.016)');
  assert(g.run('Math.hypot(p.x,p.y)<=300.001'),"predicted player respects stationary teammate tether");
  assert(!g.run('LocationGeometry.blocked(map,p.x,p.y,12)'),"no wall penetration");
 }
 const old=g.run('p.x');g.now(1000+361*16);g.run('mx=-1;CampaignCoop.guestFrame(.016)');assert(g.run('p.x')<old,"can move inward immediately from tether");
 // A missing capture or browser blur must not leave the joystick stuck.
 const canvas=g.get("game");canvas.handlers.pointerdown({clientX:40,clientY:100,pointerId:4});
 canvas.handlers.pointermove({clientX:90,clientY:100,pointerId:4,cancelable:true,preventDefault(){}});
 assert(g.run('stick?.id===4&&mx>0'));
 g.events.pointercancel({pointerId:5});assert(g.run('stick?.id===4'));
 g.events.pointercancel({pointerId:4});assert(g.run('stick===null&&mx===0&&my===0'));
 canvas.handlers.pointerdown({clientX:40,clientY:100,pointerId:7});g.events.blur();assert(g.run('stick===null&&mx===0&&my===0'));
 console.log("PASS native dash cooldown, tether, geometry, pointer ownership and blur cancellation");
}
if(process.argv.includes("--assert")){
 // Host renders the second hero from its own 60Hz native simulation, not
 // from the packet clock. Jitter/loss/out-of-order inputs held between packets.
 const h=load(ROOT);h.run('CampaignCoop.testStart({role:"host",world:GrimbornCoopNative.makeWorld(0,0,2,0)});const q=CampaignCoop.testPlayers();q.host.x=0;q.host.y=0;q.guest.x=48;q.guest.y=0');
 const queue=[];let serial=0,lastX=48,hold=0,maxHold=0,unexpected=0,variance=0,steps=0;
 for(let i=1;i<=180;i++){
  const ms=i*16;h.now(1000+ms);
  if(i%3===0){const seq=++serial;if(seq%13!==7){queue.push({seq,at:ms+delay(seq),x:ms<1300?1:-1});queue.sort((a,b)=>a.at-b.at);}}
  while(queue.length&&queue[0].at<=ms){const q=queue.shift();h.run('CampaignCoop.testInput({x:'+q.x+',y:0,dash:0,ult:0,choice:-1,choiceId:0},0,'+q.seq+')');}
  h.run('time+=.016;CampaignCoop.stepPlayers(.016)');const x=h.run('CampaignCoop.testPlayers().guest.x');
  if(ms>200&&ms<1200){const dx=x-lastX;if(dx<0)unexpected++;hold=dx<.01?hold+1:0;maxHold=Math.max(maxHold,hold);variance=Math.max(variance,Math.abs(dx-h.run('CampaignCoop.testPlayers().guest.speed')*.016));steps++;}
  if(ms>1530){const dx=x-lastX;if(dx>0)unexpected++;hold=dx>-.01?hold+1:0;maxHold=Math.max(maxHold,hold);variance=Math.max(variance,Math.abs(dx+h.run('CampaignCoop.testPlayers().guest.speed')*.016));steps++;}
  lastX=x;
 }
 assert.equal(unexpected,0);assert.equal(maxHold,0);assert(variance<.001);
 console.log("PASS host sees second hero continuously at native step; "+steps+" verified frames, zero reverse/hold and max speed-step deviation "+variance.toFixed(5));
 const M=require("../src/coop-stream.js").MotionHistory,m=new M();
 m.record(1000,{x:0,y:0});m.sent("relay",1,1000);m.record(1080,{x:8,y:0});m.corrected(-2,0);m.record(1160,{x:14,y:0});
 // ACK covers position at 1080; two units of the -6 correction were
 // already applied after that sample, so only -4 remains.
 const e=m.error({guest:{x:2,y:0},moveAck:["relay",1,.08]},1160,80,1);
 assert.equal(e.precise,true);assert.equal(e.x,-4);assert.equal(e.at,1080);
 console.log("PASS exact ACK temporal mapping and previously spent correction accounting");
}
