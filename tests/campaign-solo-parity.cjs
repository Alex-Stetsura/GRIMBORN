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
 const ctx=vm.createContext({crypto:{getRandomValues(a){a[0]=0xffffffff;return a;}},document:doc,console:{log(){},warn(){}},Math:math,innerWidth:viewport[0],innerHeight:viewport[1],performance:{now:()=>0},requestAnimationFrame:f=>frames.push(f),addEventListener:(k,f)=>events[k]=f,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;
 const run=code=>vm.runInContext(code,ctx);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);
 }
 return {run,get,storage,events,frames,resetSeed(){seed=12345678},capture(fn){calls.length=0;capture=true;fn();capture=false;return JSON.stringify(calls)}};
}

const baseline=process.env.GRIMBORN_BASELINE||path.resolve(root,'../grimborn-067-dragon-integration');
if(!fs.existsSync(path.join(baseline,'index.html'))){console.log('SKIP explicit GRIMBORN_BASELINE required for matched solo trace');process.exit(0);}
const runCase=(dir,heroId,mapId)=>{
 const a=load(dir);
 // This traces the common co-op/solo engine, with the TEST1 solo-only
 // trait experiment disabled in this isolated VM. class-traits.cjs tests it.
 a.run("window.ClassTraits=undefined");a.resetSeed();a.run(`hero=${heroId};map=${mapId};save.morbiusHero=true;start();p.hp=p.max=1e6;p.need=1e9;p.bolt=2;p.ice=2;p.dragon=2;p.blades=2;p.fire=2;time=175;nextBoss=180`);
 for(let i=0;i<1800;i++)a.run(`keys={KeyD:${i%240<70},KeyW:${i%240>=70&&i%240<140}};update(.035);fx=fx.filter(f=>f.life>0);for(let f of fx)f.life-=.035;anim+=.035`);
 return JSON.parse(a.run('JSON.stringify({time,kills,hero,map,hp:p.hp,x:p.x,y:p.y,damage:p.damage,level:p.lv,enemies:enemies.map(e=>[e.x,e.y,e.hp,e.type,e.big]),shots:shots.map(b=>[b.x,b.y,b.damage,b.kind])})'));
};
for(const [h,m] of [[0,0],[2,1],[7,0]]){assert.deepEqual(runCase(root,h,m),runCase(baseline,h,m));console.log('PASS exactly matched 63-second solo original engine trace',h,m);}
