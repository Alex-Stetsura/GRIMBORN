const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').match(/^const snapshot='(.*)';$/m)[1];



const profile=JSON.parse(fs.readFileSync(process.argv[5],'utf8'));assert(profile.challengeHeroes[4]&&profile.challengeHeroes[5]);
(async()=>{
const rows=[];
for(const dims of [[390,844,3],[844,390,3]]){
 const a=load('baseline',dims,profile);await Promise.all(decode);
 a.run('enterOpening();var __attackLog=[];GameEvents.on("weapon:cast",v=>__attackLog.push({kind:v.kind,radius:v.radius,halfArc:v.halfArc}));');
 const readAttack=()=>{
  a.run('var __savedEnemies=enemies;enemies=[];var __dummyPoint;for(let i=0;i<16;i++){const ang=i*Math.PI/8,x=p.x+Math.cos(ang)*40,y=p.y+Math.sin(ang)*40;if(!LocationGeometry.blocked(map,x,y,10)&&!LocationGeometry.firstBlock(map,p.x,p.y,x-p.x,y-p.y,0)){__dummyPoint={x,y};break;}}if(!__dummyPoint)throw Error("no clear actual attack fixture");var __dummy={...__dummyPoint,type:0,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,hit:0,bladeCD:0};enemies=[__dummy];__attackLog.length=0;var __priorShots=shots.length;shootNative(__dummy,false);var __sample={damage:10000-__dummy.hp,casts:__attackLog.slice(),shots:shots.length-__priorShots,range:basicAttackReach(),baseDamage:p.damage,rate:p.rate};enemies=__savedEnemies;');
  return JSON.parse(a.run('JSON.stringify(__sample)'));
 };
 for(const hero of [4,5,8,9])for(const [index,name] of [[3,'chapel'],[14,'saint'],[19,'dungeon']]){
  a.resetSeed();a.run(`main();heroSelect();selectHero(${hero});main();start({cinematic:false});p.need=1e9;p.cool=1e9;spawnCD=nextBoss=999999;encounterPlan=null;p.inv=1e9;p.crit=0;gold=0;enemies=[];`);
  assert.equal(a.run('hero'),hero);assert(a.run('isMeleeHero(hero)&&p.multi===1&&!getRunUpgradeOptions().some(o=>o[4]?.id==="multi")'));
  const weaponBefore=JSON.parse(a.run('JSON.stringify({multi:p.multi,fire:p.fire,bolt:p.bolt,blades:p.blades,spear:p.spear,poison:p.poison,ice:p.ice,gust:p.gust,dragon:p.dragon,registered:[...weaponDefinitions.keys()].map(k=>[k,p[k]||0])})'));
  const before=readAttack();assert(before.damage>0);assert.equal(before.shots,0);
  a.run(`forceRandomEncounter(${index});p.x=randomEncounter.x;p.y=randomEncounter.y;updateRandomEncounter(.01)`);
  assert.equal(a.run('state'),'encounter');const offer=a.get('panel').innerHTML;
  assert(a.run('resolveRandomEncounter(randomEncounter.id,"accept")'));assert.equal(a.run('state'),'play');
  a.run('for(let j=0;j<320&&encounterActive();j++){time+=.25;updateRandomEncounter(.25);for(const m of randomEncounter.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9);}}');
  assert.equal(a.run('randomEncounter.phase'),'done');assert(a.run('randomEncounter.rewarded&&randomEncounter.result.amount>0'));
  const settlement=JSON.parse(a.run('JSON.stringify({phase:randomEncounter.phase,reward:randomEncounter.result,spawned:randomEncounter.spawned,defeated:randomEncounter.defeated,count:randomEncounter.count,staleMulti:p.multi,legalMulti:getRunUpgradeOptions().some(o=>o[4]?.id==="multi")})'));
  const weaponAfter=JSON.parse(a.run('JSON.stringify({multi:p.multi,fire:p.fire,bolt:p.bolt,blades:p.blades,spear:p.spear,poison:p.poison,ice:p.ice,gust:p.gust,dragon:p.dragon,registered:[...weaponDefinitions.keys()].map(k=>[k,p[k]||0])})'));
  assert.equal(weaponAfter.multi,2);assert.deepEqual({...weaponAfter,multi:1},weaponBefore);assert(!settlement.legalMulti);
  const after=readAttack();assert.deepEqual(after,before,'actual basic attack no change after promised weapon reward');
  a.run('pause();pauseTab("build")');const arsenal=a.get('panel').innerHTML;
  assert(arsenal.includes('Мультивыстрел +1 ур.'));
  rows.push({dims,hero,index,name,offerReward:offer.match(/<div class="curse-good">[^]*?<\/div>/)?.[0],settlement,weaponBefore,weaponAfter,before,after,arsenalHasDeadReward:true});
  console.log(JSON.stringify({dims,hero,name,settlement,before,after}));
 }
}
fs.writeFileSync(path.join(out,'reward-results.json'),JSON.stringify(rows,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
