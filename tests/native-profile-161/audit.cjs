const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),inspector=require('node:inspector'),{performance}=require('node:perf_hooks'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),decode=[];
class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
let h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')")
.replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]')
.replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.__auditNow=hostNow;ctx.window=ctx;')
.replace('run(src?fs.readFileSync(path.join(dir,src[1].split(\'?\')[0]),\'utf8\'):match[2]);','vm.runInContext(src?fs.readFileSync(path.join(dir,src[1].split(\'?\')[0]),\'utf8\'):match[2],ctx,{filename:src?src[1].split(\'?\')[0]:\'inline.js\'});')
.replace('return {run,get,storage,','return {ctx,run,get,storage,');
A.notEqual(h,raw);A(h.includes('filename:src?src[1]'));const load=new Function('require','__dirname','createCanvas','InlineImage','hostNow',h+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,performance.now.bind(performance));
const profileSession=new inspector.Session();profileSession.connect();
const post=(method,params={})=>new Promise((resolve,reject)=>profileSession.post(method,params,(err,res)=>err?reject(err):resolve(res)));
const quant=(xs,q)=>{const a=[...xs].sort((a,b)=>a-b);return a[Math.floor(q*(a.length-1))];},round=n=>Math.round(n*100)/100;
function summarize(w){return {n:w.length,median:round(quant(w,.5)),p95:round(quant(w,.95)),min:round(Math.min(...w)),max:round(Math.max(...w)),total:round(w.reduce((a,b)=>a+b,0))};}
function reduceProfile(profile){
 const nodes=new Map(profile.nodes.map(n=>[n.id,n])),parents=new Map(),self=new Map(),total=new Map(),perFunction=new Map();
 for(const n of profile.nodes)for(const child of n.children||[])parents.set(child,n.id);
 const key=n=>{const f=n.callFrame;return (f.functionName||'(anonymous)')+' @ '+(f.url||'(native)')+':'+(f.lineNumber+1);};
 for(let i=0;i<profile.samples.length;i++){
  const id=profile.samples[i],ms=(profile.timeDeltas[i]||0)/1000;let node=nodes.get(id),seen=new Set();const k=key(node);self.set(k,(self.get(k)||0)+ms);
  while(node){const nk=key(node);if(!seen.has(nk)){total.set(nk,(total.get(nk)||0)+ms);seen.add(nk);}node=nodes.get(parents.get(node.id));}
 }
 return {sampleCount:profile.samples.length,sampleMs:round(profile.timeDeltas.reduce((a,b)=>a+b,0)/1000),self:[...self.entries()].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,v])=>[k,round(v)]),inclusive:[...total.entries()].sort((a,b)=>b[1]-a[1]).slice(0,50).map(([k,v])=>[k,round(v)])};
}
function prepare(a,map){
 a.resetSeed();
 a.run(`main();hero=2;map=${map};level=1;save.campaign.unlocked.fill(true);start({cinematic:false});
 gameSettings.graphics="high";gameSettings.renderResolution="auto";gameSettings.lighting=true;gameSettings.particles=true;gameSettings.fog=true;resetArtDensity();
 p.hp=p.max=2000;p.need=1e9;p.inv=1e9;p.multi=3;p.blades=2;p.bolt=2;p.spear=1;time=720;anim=720;nextBoss=9999;spawnCD=9999;enemies=[];
 {const q=LocationGeometry.free(map,420,350,12);p.x=q.x;p.y=q.y;}
 for(let i=0;i<96;i++)spawn();for(let i=0;i<2;i++)spawn(true);
 for(let i=0;i<enemies.length;i++){const e=enemies[i],angle=i*2.39996323,r=.20+.72*(i%13)/12,xx=p.x+Math.cos(angle)*W*.5*r,yy=p.y+Math.sin(angle)*H/.72*.5*r;const pos=LocationGeometry.free(map,xx,yy,e.big?24:11);e.x=pos.x;e.y=pos.y;}
 last=0;globalThis.auditTick=0;`);
 for(let i=0;i<8;i++){a.run('keys={KeyD:true};loop(++auditTick*1000/60)');a.frames.length=0;}
 A.equal(a.run('state'),'play');A.equal(a.run('map'),map);A.equal(a.run('gameSettings.graphics'),'high');
 return state(a);
}
function state(a){return JSON.parse(a.run('JSON.stringify({map,W,H,time,hero,state,enemies:enemies.filter(e=>!e.dead).length,visible:enemies.filter(e=>!e.dead&&X(e.x)>=-30&&X(e.x)<=W+30&&Y(e.y)>=-30&&Y(e.y)<=H+30).length,shots:shots.length,gems:gems.length,fx:fx.length,lights:lights.length,x:p.x,y:p.y,artDensity,canvas:[canvas.width,canvas.height]})'));}
function frame(a,i){a.run('keys={KeyD:'+(i%24<12)+',KeyW:'+(i%24>=12)+'};loop(++auditTick*1000/60)');a.frames.length=0;}
(async()=>{
 await post('Profiler.enable');await post('Profiler.setSamplingInterval',{interval:500});const rows=[];
 for(const dims of [[390,844,3],[844,390,3]]){
  const a=load(root,dims);await Promise.all(decode.splice(0));
  for(const map of [0,1]){
   const blocks=[];
   for(let b=0;b<3;b++){
    const before=prepare(a,map),times=[];await post('Profiler.start');const cpu=process.cpuUsage(),started=performance.now();
    for(let i=0;i<24;i++){const t=performance.now();frame(a,i);times.push(performance.now()-t);}
    const wall=performance.now()-started,used=process.cpuUsage(cpu);const {profile}=await post('Profiler.stop');
    const distinct=reduceProfile(profile),after=state(a);
    const label='map'+map+'-'+dims[0]+'x'+dims[1]+'-block'+b;
    fs.writeFileSync(path.join(out,label+'.cpuprofile'),JSON.stringify(profile));
    blocks.push({b,before,after,wallMs:round(wall),cpuUserMs:round(used.user/1000),cpuSystemMs:round(used.system/1000),frames:summarize(times),profile:distinct});
    console.log(JSON.stringify({dims,map,b,before,after,wall:round(wall),cpu:round((used.user+used.system)/1000),frames:summarize(times),top:distinct.inclusive.slice(0,15)}));
   }
   // Supplemental high-level stage timing uses wrappers around actual native
   // functions only in this separately labeled instrumentation block.
   const before=prepare(a,map);
   a.run(`globalThis.auditStages={};globalThis.auditOriginals={};for(const k of ['update','render','world','lighting','drawTerrain','updateEnemies','updatePlayerShots','drawWeaponProjectile']){const fn=globalThis[k];if(typeof fn!=='function')continue;auditOriginals[k]=fn;globalThis[k]=function(...args){const s=__auditNow();try{return fn.apply(this,args);}finally{let rec=auditStages[k]||(auditStages[k]={calls:0,ms:0});rec.calls++;rec.ms+=__auditNow()-s;}}}`);
   for(let i=0;i<24;i++)frame(a,i);
   const stages=JSON.parse(a.run('JSON.stringify(auditStages)'));
   a.run('for(const [k,v] of Object.entries(auditOriginals))globalThis[k]=v');
   rows.push({dims,map,blocks,stageInstrumented:{before,after:state(a),stages}});
   console.log(JSON.stringify({dims,map,stages}));
  }
 }
 profileSession.disconnect();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));
})().catch(err=>{console.error(err);process.exitCode=1;});
