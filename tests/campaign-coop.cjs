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
 let seed=12345678,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let math=Object.create(Math);math.random=rand;
 const ctx=vm.createContext({crypto:{getRandomValues(a){a[0]=0xffffffff;return a;}},document:doc,console:{log(){},warn(){}},Math:math,innerWidth:viewport[0],innerHeight:viewport[1],performance:{now:()=>Date.now()},requestAnimationFrame:f=>frames.push(f),addEventListener:(k,f)=>events[k]=f,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;
 const run=code=>vm.runInContext(code,ctx);
 const html=fs.readFileSync(path.join(dir,'campaign.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);
 }
 return {run,get,storage,events,frames,resetSeed(){seed=12345678},capture(fn){calls.length=0;capture=true;fn();capture=false;return JSON.stringify(calls)}};
}

const a=load(root);
a.run('CampaignCoop.testStart({role:"host",world:GrimbornCoopNative.makeWorld(0,0,2,0)})');
assert.equal(a.run('state'),"play");
assert.equal(a.run('CampaignCoop.testPlayers().host.heroId'),0);
assert.equal(a.run('CampaignCoop.testPlayers().guest.heroId'),2);
const start=a.run('CampaignCoop.testPlayers().guest.x');
a.run('CampaignCoop.testInput({x:1,y:0,dash:0,ult:0,choice:-1,choiceId:0});for(let i=0;i<60;i++){update(1/60);anim+=1/60;}');
assert(a.run('CampaignCoop.testPlayers().guest.x')>start);
assert(a.run('time')>.99);assert(a.run('enemies.length')>0);
console.log("HOST movement, original wave clock, guest independent movement PASS",a.run('time'),a.run('enemies.length'));
a.run('render()');
let snap=JSON.parse(a.run('JSON.stringify(CampaignCoop.testFrame())'));
console.log("snapshot bytes",JSON.stringify(snap).length);
let b=load(root);b.run('CampaignCoop.testStart({role:"guest",world:GrimbornCoopNative.makeWorld(0,0,2,0)})');
b.run('CampaignCoop.testAccept('+JSON.stringify(snap)+');CampaignCoop.guestFrame(.016);CampaignCoop.render()');
assert.equal(b.run('hero'),2);
a.run('p.xp=p.need;CampaignCoop.testPlayers().guest.xp=CampaignCoop.testPlayers().guest.need;update(.016);');
assert.equal(a.run('state'),"upgrade");a.run('CampaignCoop.testChoose("host",0);CampaignCoop.testChoose("guest",0)');
assert.equal(a.run('state'),"play");
console.log("GUEST original renderer and both individual level-ups PASS");
const c=load(root);
c.run('CampaignCoop.testStart({role:"host",world:GrimbornCoopNative.makeWorld(1,0,2,0)});p.hp=p.max=1e6;CampaignCoop.testPlayers().guest.hp=CampaignCoop.testPlayers().guest.max=1e6;p.need=1e9;CampaignCoop.testPlayers().guest.need=1e9;time=179.9;nextBoss=180');
for(let i=0;i<1200;i++){
 c.run('update(.033);anim+=.033;fx=fx.filter(f=>f.life>0);for(let f of fx)f.life-=.033');
 if(i%30===0)c.run('CampaignCoop.render()');
}
assert(c.run('time')>219);assert(c.run('bossSpawnCount')>=1);assert(c.run('kills')>0);
console.log("Original cave boss spawn, combat and clock 40 simulated seconds with no network calls PASS",c.run('kills'));
c.run('const q=CampaignCoop.testPlayers();q.guest.hp=0;q.guest.x=q.host.x+10;q.guest.y=q.host.y;for(let i=0;i<90;i++)CampaignCoop.stepPlayers(.033)');
assert(c.run('CampaignCoop.testPlayers().guest.hp')>0);
c.run('time=1800;nextBoss=1800;spawnFinalGuardian();');
assert(c.run('guardianRun.spawned&&guardianRun.enemy.max===GuardianRules.profile(1,0,2).hp'));
c.run('const snap=CampaignCoop.testFrame(true);');
const finalFrame=JSON.parse(c.run('JSON.stringify(snap)'));
const g=load(root);g.run('CampaignCoop.testStart({role:"guest",world:GrimbornCoopNative.makeWorld(1,0,2,0)});CampaignCoop.testAccept('+JSON.stringify(finalFrame)+');CampaignCoop.guestFrame(.016);CampaignCoop.render()');
assert(g.run('enemies.some(e=>e.finalGuardian)'));assert(g.run('CampaignCoop.renderArena().active'));
console.log("Original guardian, shared bounded arena, allied revive, guest snapshot PASS");
