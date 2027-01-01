const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.resolve(process.argv[7]),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='src/ui.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.resolve(process.argv[7]),'utf8').match(/^const snapshot='(.*)';$/m)[1];


const trial=JSON.parse(fs.readFileSync(process.argv[5],'utf8')).results[0],profile=trial.persisted;
assert(profile.morbius===true);
(async()=>{
 const rows=[];
 for(const dims of [[390,844,3],[844,390,3]]){
  const a=load('baseline',dims,profile);await Promise.all(decode);
  a.run('enterOpening();var __pulses=[];var __hits=[];GameEvents.on("player:ultimate-step",v=>__pulses.push({time,kind:v.kind,stage:v.stage}));GameEvents.on("analytics:damage-dealt",v=>{if(v.ultimate)__hits.push({time,baseKind:v.baseKind,damage:v.appliedDamage})});');
  for(const [id,t0,dt] of [[8,13.56300000000003,1/30],[8,13.56300000000003,1/60],[8,13.56300000000003,.04],[7,510.32500000000164,1/30],[7,510.32500000000164,1/60],[7,510.32500000000164,.04]]){
   a.resetSeed();a.run(`main();heroSelect();selectHero(${id});main();start({cinematic:false});time=${t0};anim=time;p.need=1e9;p.cool=1e9;spawnCD=nextBoss=99999;p.inv=1e9;p.crit=0;enemies=[];var __target={type:0,x:p.x+1,y:p.y,hp:1e6,max:1e6,dead:false,big:false,speed:0,damage:0,hit:0,bladeCD:0,attack:999,warn:0,attackAnim:0,shootCD:999,shootWarn:0,immortalBy:null,shieldFlash:0};enemies=[__target];p.ultimateCharge=100;p.ultimateReady=true;__pulses.length=__hits.length=0;ultimate();var __end=p.ultimateState.ends;`);
   assert.equal(a.run('hero'),id);assert(a.run('p.ultimateState!==null'));
   // Native full update accepts event and damage, modeled fixed frame cadence.
   for(let i=0;i<Math.ceil(5/dt);i++)a.run(`update(${dt});anim+=${dt};`);
   const actual=JSON.parse(a.run('JSON.stringify({pulses:__pulses,hits:__hits,end:__end,remaining:__target.hp,finished:p.ultimateState===null})'));
   rows.push({dims,id,t0,dt,actual});console.log(JSON.stringify({dims,id,t0,dt,count:actual.pulses.length,acceptedHits:actual.hits.length,finished:actual.finished,last:actual.pulses.at(-1),end:actual.end}));
  }
 }
 fs.writeFileSync(path.join(out,'pulse-results.json'),JSON.stringify(rows,null,2));
})();
