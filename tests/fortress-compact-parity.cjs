const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),child=require('node:child_process'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv[3]||'a2fefd9e7f4c90eacae2e626a7ca230e38535986',before='qa-baseline';
const changed=['src/charcoal-legionary-art.js','src/siege-crossbow-art.js','src/ash-smith-art.js','src/cinder-banner-art.js','src/late-species-art-data.js','src/mob-art-v2.js','src/late-species-art.js'];
const prior=Object.fromEntries(changed.map(f=>[f,child.execFileSync('git',['-C',root,'show',baseline+':'+f],{encoding:'utf8',maxBuffer:128*1024*1024})]));
const readQA=(dir,f)=>dir===before&&prior[f]!==undefined?prior[f]:fs.readFileSync(path.join(root,f),'utf8');
let h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')")
.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')")
.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','createCanvas','readQA',h+';return load;')(require,path.join(root,'tests'),createCanvas,readQA);
let count=0;
for(const hz of [22,60]){
 const states=[];let acts=[];
 for(const src of [before,root]){
  const a=load(src,[390,844]),r=a.run;
  r(`main();hero=2;map=4;level=0;start();if(state==="intro")skipRunIntroduction();map=4;gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.crit=0;p.x=p.y=0;time=360;anim=time;enemies=[];spawnCD=nextBoss=9999;encounterPlan=sideQuest=null;morbiusEncounterDone=true;
  var keyMobs=[];for(const [i,t] of [25,26,27,28,47,48].entries()){spawn(false,t);var e=enemies.at(-1),angle=i*Math.PI/3;Object.assign(e,LocationGeometry.free(map,Math.cos(angle)*78,Math.sin(angle)*78,11));e.nightCD=.01;e.lateCD=.01;keyMobs.push(e);}
  for(let i=0;i<30;i++){spawn();let e=enemies.at(-1),angle=i*Math.PI/15;Object.assign(e,LocationGeometry.free(map,Math.cos(angle)*245,Math.sin(angle)*245,11));}
  var ev=[];GameEvents.on("enemy:attack",e=>{if(keyMobs.includes(e))ev.push([e.type,e.attackKind,time]);});render();`);
  let st=[];
  for(let i=0;i<hz*5;i++){
   r(`mx=Math.cos(time)*.24;my=Math.sin(time)*.24;update(1/${hz});anim=time;if(${i}%7===0)render();`);
   st.push(r('JSON.stringify({p:[p.x,p.y,p.hp,p.max,p.damage,p.xp],gold,kills,time,enemies:enemies.map(e=>[e.type,e.x,e.y,e.hp,e.speed,e.damage,e.dead,e.nightWarn,e.nightActive,e.nightSupportFX,e.lateWarn,e.lateChain?.life,e.lateGuard,e.lateGuardBraced,e.attackKind]),ev})'));
  }
  states.push(st);acts.push(r('JSON.stringify(ev)'));A(r('keyMobs.length===6'));A(r('enemies.length>=36'));
 }
 A.deepEqual(states[0],states[1]);A.equal(acts[0],acts[1]);A(JSON.parse(acts[0]).length>0);count+=states[0].length;
 console.log(hz+'Hz, exact gameplay parity and native renderer, 36 actual live mobs, attack events:',acts[0]);
}
console.log('PASS '+count+' exact gameplay states with 36 active ordinary enemies; native 390x844, no iPhone claim');
