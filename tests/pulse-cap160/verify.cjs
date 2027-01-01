const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='src/hero-ultimates.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').match(/^const snapshot='(.*)';$/m)[1];


const profile=JSON.parse(fs.readFileSync(process.argv[5],'utf8'));assert(profile.morbius===true&&profile.challengeHeroes[4]&&profile.challengeHeroes[5]);
const morbiusProfile=JSON.parse(fs.readFileSync(process.argv[6],'utf8'));assert(morbiusProfile.morbiusHero);
const result=a=>JSON.parse(a.run('JSON.stringify({pulses:__pulses,hits:__hits,start:__start,end:__end,hp:__target.hp,finished:p.ultimateState===null,charge:p.ultimateCharge,ready:p.ultimateReady,state})'));
function install(a){a.run('enterOpening();var __pulses=[];var __hits=[];var __ends=[];GameEvents.on("player:ultimate-step",v=>__pulses.push({time,kind:v.kind,stage:v.stage,x:v.x,y:v.y}));GameEvents.on("analytics:damage-dealt",v=>{if(v.ultimate)__hits.push({time,baseKind:v.baseKind,damage:v.appliedDamage,x:v.enemy.x,y:v.enemy.y})});GameEvents.on("player:ultimate-end",v=>__ends.push({time,hero:v.hero}));');}
function setup(a,id,t0,natural=0){
 a.resetSeed();
 a.run(`main();heroSelect();selectHero(${id});main();start({cinematic:false});p.need=1e9;p.cool=1e9;spawnCD=nextBoss=999999;p.inv=1e9;p.crit=0;p.damage=35;enemies=[];`);
 assert.equal(a.run('hero'),id);assert(a.run('heroUltimateUnlocked()&&!p.ultimateReady'));
 if(natural)a.run(`for(let i=0;i<${natural};i++){update(1/30);anim+=1/30;}`);
 else a.run(`time=${t0};anim=time;`);
 const initial=a.run('p.ultimateCharge');assert.equal(initial,0);
 // Actual accepted kill events, never preset ultimateReady/charge.
 a.run(`for(let i=0;i<99;i++)hit({x:p.x+1,y:p.y,type:0,hp:1,max:1,dead:false},2);assertDummy=0;`.replace('assertDummy=0;',''));
 assert.equal(a.run('p.ultimateCharge'),99);assert(!a.run('ultimate()'));
 a.run('hit({x:p.x+1,y:p.y,type:0,hp:1,max:1,dead:false},2)');assert(a.run('p.ultimateReady&&p.ultimateCharge===100'));
 a.run('gems=[];clearEffects();var __target={type:0,x:p.x+1,y:p.y,hp:1e6,max:1e6,dead:false,big:false,speed:0,damage:0,hit:0,bladeCD:0,attack:999,warn:0,attackAnim:0,shootCD:999,shootWarn:0,immortalBy:null,shieldFlash:0};enemies=[__target];__pulses.length=__hits.length=__ends.length=0;var __start=time;ultimate();var __end=p.ultimateState.ends;');
 assert(a.run('p.ultimateCharge===0&&!p.ultimateReady&&p.ultimateState!==null'));
}
function frameEqual(a,b,label){for(const z of [a,b])z.run('render()');assert.equal(hash(a.get('game')),hash(b.get('game')),label);assert.equal(a.run(snap),b.run(snap));}
(async()=>{
 const rows=[],unrelated=[],interrupted=[];let exactFrames=0;
 const dts=[1/22,1/25,1/30,1/60];
 for(const dims of [[390,844,3],[844,390,3]]){
  const apps=['baseline','candidate'].map(d=>load(d,dims,profile));await Promise.all(decode);apps.forEach(install);const [a,b]=apps;
  for(const id of [7,8])for(const dt of dts)for(const t0 of [0,13.56300000000003,510.32500000000164,1234.56789]){
   for(const z of apps)setup(z,id,t0);
   frameEqual(a,b,'activation pixels');exactFrames++;
   const max=id===7?4:5;
   let beforeExtra=true;
   for(let j=0;j<Math.ceil(5/dt);j++){
    for(const z of apps)z.run(`update(${dt});anim+=${dt};`);
    const oldN=a.run('__pulses.length'),newN=b.run('__pulses.length');
    assert(newN<=max);assert(newN<=oldN);
    if(beforeExtra&&oldN<=max&&[1,Math.floor(1/dt)].includes(j)){frameEqual(a,b,'pre-deadline render');exactFrames++;}
    if(oldN>max)beforeExtra=false;
   }
   const x=result(a),y=result(b);assert(y.finished&&x.finished&&!y.ready&&y.charge===0);
   assert.equal(y.pulses.length,max);assert(y.hits.length>0);
   assert.deepEqual(y.pulses,x.pulses.slice(0,max));assert.deepEqual(y.hits,x.hits.slice(0,y.hits.length));
   assert.equal(y.start,x.start);assert.equal(y.end,x.end);
   if(x.pulses.length===max){assert.deepEqual(x,y);frameEqual(a,b,'unchanged full cast');exactFrames++;}
   else{assert.equal(x.pulses.length,max+1);assert.equal(x.hits.length,y.hits.length+1);assert(Math.abs((y.hp-x.hp)-x.hits.at(-1).damage)<1e-8);}
   rows.push({dims,id,dt,t0,before:x,after:y,extraRemoved:x.pulses.length-y.pulses.length});
  }
  // Real engine-time accumulation repros, no injected clock.
  for(const [id,natural] of [[7,909],[8,406]]){
   for(const z of apps)setup(z,id,0,natural);
   const max=id===7?4:5;
   for(let j=0;j<150;j++)for(const z of apps)z.run('update(1/30);anim+=1/30;');
   const x=result(a),y=result(b);assert.equal(x.pulses.length,max+1);assert.equal(y.pulses.length,max);assert.deepEqual(y.pulses,x.pulses.slice(0,max));assert.deepEqual(y.hits,x.hits.slice(0,max));assert.equal(y.hits.length,max);assert.equal(x.hits.length,max+1);assert.equal(x.end,y.end);assert(y.finished);
   rows.push({dims,id,dt:1/30,natural,before:x,after:y,extraRemoved:1});
  }
  // Pause freezes same in-flight ability and resume preserves real sequence.
  // Death uses accepted lethal player damage; no further ultimate steps.
  for(const id of [7,8])for(const mode of ['pause-resume','death','exit']){
   for(const z of apps)setup(z,id,0);
   for(const z of apps)z.run('for(let i=0;i<15;i++)update(1/30);');
   const pre=a.run('JSON.stringify({time,events:__pulses,hits:__hits})');assert.equal(pre,b.run('JSON.stringify({time,events:__pulses,hits:__hits})'));
   if(mode==='pause-resume'){
    for(const z of apps)z.run('pause();update(30)');
    for(const z of apps)assert.equal(z.run('JSON.stringify({time,events:__pulses,hits:__hits})'),pre);
    for(const z of apps)z.run('resume();for(let i=0;i<150;i++)update(1/30);');
    assert.deepEqual(result(a),result(b));frameEqual(a,b,'pause resume');exactFrames++;
   }else if(mode==='death'){
    for(const z of apps)z.run('p.inv=0;p.wardRank=0;if(p.relic)p.relic.id=null;takeDamage(1e8,{x:p.x+3,y:p.y,type:0});update(1/30);');
    assert(a.run('state==="over"&&p.hp<=0'));for(const z of apps)z.run('update(5)');assert.deepEqual(result(a),result(b));assert.equal(a.run('__pulses.length'),JSON.parse(pre).events.length);
   }else{
    for(const z of apps)z.run('main();start({cinematic:false});update(.03)');assert.equal(a.run('p.ultimateState'),null);assert.equal(a.run('p.ultimateCharge'),0);frameEqual(a,b,'abandoned run reset');exactFrames++;
   }
   interrupted.push({dims,id,mode,exact:true});
  }
  // Existing concrete earned profile includes Knight/Berserker. For remaining
  // locked Witch and Morbius this pair is an explicit unlock test fixture only,
  // not a claim of acquisition. Actual charge and activation still required.
  for(const z of apps)z.run('save.morbiusHero=true;save.challengeHeroes[6]=true;');
  for(const id of [0,1,2,3,4,5,6,9])for(const dt of dts){
   for(const z of apps)setup(z,id,37.125);
   frameEqual(a,b,'other activation '+id);exactFrames++;
   for(let j=0;j<Math.ceil(10/dt);j++)for(const z of apps)z.run(`update(${dt});anim+=${dt};`);
   assert.deepEqual(result(a),result(b));assert(b.run('__pulses.length>0&&__hits.length>0&&!p.ultimateState'));
   frameEqual(a,b,'other final '+id);exactFrames++;
   unrelated.push({dims,id,dt,actual:result(b),exact:true});
  }
  console.log(dims.join('x'),'affected',rows.length,'unrelated',unrelated.length,'interruptions',interrupted.length,'exact native frames',exactFrames);
 }
 const report={rows,unrelated,interrupted,exactFrames,extraCases:rows.filter(r=>r.extraRemoved).length,unchangedCases:rows.filter(r=>!r.extraRemoved).length};
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({affected:rows.length,unrelated:unrelated.length,interruptions:interrupted.length,exactFrames,extraCases:report.extraCases,unchangedCases:report.unchangedCases}));
})().catch(e=>{console.error(e);process.exitCode=1});
