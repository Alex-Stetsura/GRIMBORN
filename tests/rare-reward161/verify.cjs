const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='src/random-encounters.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').match(/^const snapshot='(.*)';$/m)[1];




const profile=JSON.parse(fs.readFileSync(process.argv[5],'utf8'));assert(profile.challengeHeroes[4]&&profile.challengeHeroes[5]);
const affected=new Set([4,5,8,9]);
const stats=a=>JSON.parse(a.run('JSON.stringify({damage:p.damage,multi:p.multi,fire:p.fire,bolt:p.bolt,blades:p.blades,registered:[...weaponDefinitions.keys()].map(k=>[k,p[k]||0])})'));
const rewardState=a=>JSON.parse(a.run('JSON.stringify({gold,xp:p.xp,hp:p.hp,max:p.max,phase:randomEncounter.phase,spawned:randomEncounter.spawned,defeated:randomEncounter.defeated,count:randomEncounter.count,save,owner:hero})'));
function install(a){a.run('enterOpening();save.morbiusHero=true;save.challengeHeroes[6]=true;var __hits=[];var __casts=[];var __rng=0;var __origRng=crypto.getRandomValues;crypto.getRandomValues=(v)=>{__rng++;return __origRng(v)};GameEvents.on("weapon:cast",v=>__casts.push({kind:v.kind}));GameEvents.on("analytics:damage-dealt",v=>{if(v.appliedDamage>0)__hits.push({baseKind:v.baseKind,damage:v.appliedDamage})});');}
function setup(a,id,form){
 a.resetSeed();a.run(`main();heroSelect();selectHero(${id});main();start({cinematic:false});p.need=1e9;p.cool=1e9;spawnCD=nextBoss=999999;encounterPlan=null;p.inv=1e9;p.crit=0;gold=0;enemies=[];`);
 assert.equal(a.run('hero'),id);
 if(form==='owned-fire')a.run('p.fire=1');
 if(form==='max-compatible')a.run('for(const [id,max] of [["fire",5],["bolt",6],["blades",7],["spear",5],["poison",5],["ice",5],["gust",5],["dragon",5]])p[id]=max;for(const [id,d] of weaponDefinitions)p[id]=d.maxLevel??5;if(!isMeleeHero(hero))p.multi=6');
}
function sample(a,kind){
 const key=kind==='compass'?'starCompass':kind==='fire'?'fire':'primary';
 const code='var __priorEnemies=enemies;enemies=[];clearProjectiles();var __spot;for(let i=0;i<16;i++){const ang=i*Math.PI/8,x=p.x+Math.cos(ang)*40,y=p.y+Math.sin(ang)*40;if(!LocationGeometry.blocked(map,x,y,10)&&!LocationGeometry.firstBlock(map,p.x,p.y,x-p.x,y-p.y,0)){__spot={x,y};break;}}if(!__spot)throw Error("no clear fixture");var __dummy={...__spot,type:0,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,hit:0,bladeCD:0};enemies=[__dummy];__hits.length=__casts.length=0;var __shotN=0;';
 a.run(code);
 if(kind==='compass'){
  // Actual auto-weapon update and native readiness/windup; no manual
  // weapon invocation bypass for a zero-rank weapon.
  a.run('p.cool=999;p.starCompassCD=0;for(let j=0;j<20;j++){time+=.04;updateWeapons(.04);updatePlayerShots(.04);}');
 }else if(kind==='fire'){
  a.run('shootNative(__dummy,true);__shotN=shots.length;for(let j=0;j<20;j++)updatePlayerShots(.04);');
 }else{
  a.run('shootNative(__dummy,false);__shotN=shots.length;for(let j=0;j<20;j++)updatePlayerShots(.04);');
 }
 const value=JSON.parse(a.run('JSON.stringify({damage:10000-__dummy.hp,hits:__hits,casts:__casts,shots:__shotN,rank:p.'+(key==='primary'?'damage':key)+'})'));
 a.run('enemies=__priorEnemies;clearProjectiles();clearEffects()');return value;
}
function settle(a,index){
 a.run(`forceRandomEncounter(${index});p.x=randomEncounter.x;p.y=randomEncounter.y;updateRandomEncounter(.01)`);assert.equal(a.run('state'),'encounter');
 const offer=a.get('panel').innerHTML;
 assert(a.run('resolveRandomEncounter(randomEncounter.id,"accept")'));a.run('__rng=0;for(let j=0;j<320&&encounterActive();j++){time+=.25;updateRandomEncounter(.25);for(const m of randomEncounter.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9);}}');
 assert.equal(a.run('randomEncounter.phase'),'done');assert(a.run('randomEncounter.rewarded&&randomEncounter.result.amount>0'));
 const result=JSON.parse(a.run('JSON.stringify({reward:randomEncounter.result,rng:__rng})'));
 const oldGold=a.run('gold');assert(!a.run('finishRandomEncounter(true)'));assert(!a.run('resolveRandomEncounter(randomEncounter.id,"accept")'));assert.equal(a.run('gold'),oldGold);
 a.run('pause();pauseTab("build")');const arsenal=a.get('panel').innerHTML;assert(arsenal.includes(result.reward.bonus));a.run('resume()');
 return {offer,result,arsenal,state:rewardState(a),storage:a.storage.get('grimborn_3d_solo_save_v1'),stats:stats(a)};
}
(async()=>{
 const rows=[];
 for(const dims of [[390,844,3],[844,390,3]]){
  const apps=['baseline','candidate'].map(d=>load(d,dims,profile));await Promise.all(decode);apps.forEach(install);const [a,b]=apps;
  for(let id=0;id<10;id++)for(const form of ['fresh','owned-fire','max-compatible'])for(const index of [3,14,19]){
   for(const z of apps)setup(z,id,form);
   assert.deepEqual(stats(a),stats(b));
   const beneficial=affected.has(id),kind=form==='fresh'?'compass':form==='owned-fire'?'fire':'primary';
   const before=beneficial?apps.map(z=>sample(z,kind)):null;
   if(before)assert.deepEqual(...before);
   const [x,y]=apps.map(z=>settle(z,index));
   assert.equal(x.offer,y.offer);assert.deepEqual(x.state,y.state);assert.equal(x.storage,y.storage);assert.equal(x.result.reward.amount,y.result.reward.amount);assert.equal(x.result.reward.extraXP,y.result.reward.extraXP);
   if(!beneficial){
    assert.deepEqual(x,y);for(const z of apps)z.run('render()');
    assert.equal(hash(a.get('game')),hash(b.get('game')));assert.equal(a.run(snap),b.run(snap));
   }else{
    assert.equal(x.stats.multi,2);assert.equal(y.stats.multi,1);
    assert(!y.result.reward.bonus.includes('Мультивыстрел'));const after=apps.map(z=>sample(z,kind));
    assert.deepEqual(after[0],before[0]);
    if(form==='fresh'){assert.equal(y.stats.registered.find(r=>r[0]==='starCompass')[1],1);assert(after[0].damage===0&&after[1].damage>0&&after[1].hits.some(h=>h.baseKind==='starCompass'));assert.equal(y.result.rng,x.result.rng);}
    else if(form==='owned-fire'){assert.equal(y.stats.fire,2);assert.equal(after[0].shots,1);assert.equal(after[1].shots,2);assert(after[1].damage>after[0].damage&&after[1].hits.length>=2);assert.equal(y.result.rng,x.result.rng);}
    else{assert.equal(y.result.reward.bonus,'Урон +20%');assert(Math.abs(y.stats.damage/x.stats.damage-1.2)<1e-10);assert(Math.abs(after[1].damage/after[0].damage-1.2)<1e-8);assert.equal(y.result.rng,x.result.rng-1);}
    rows.push({dims,id,form,index,baseline:x.result,candidate:y.result,before:before[0],oldAfter:after[0],newAfter:after[1],sameEconomyAndStorage:true,benefit:true});continue;
   }
   rows.push({dims,id,form,index,baseline:x.result,candidate:y.result,entireSettlementAndNativeFrameExact:true});
  }
  console.log(dims.join('x'),'cases',rows.length);
 }
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify({pairs:rows.length,corrected:rows.filter(r=>r.benefit).length,unaffected:rows.filter(r=>r.entireSettlementAndNativeFrameExact).length}));
})().catch(e=>{console.error(e);process.exitCode=1;});
