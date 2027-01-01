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
 const a=load('baseline',dims,profile);await Promise.all(decode);a.run('enterOpening();save.morbiusHero=true;save.challengeHeroes[6]=true;');
 for(let hero=0;hero<10;hero++)for(const form of ['fresh','owned-fire','max-compatible']){
  a.resetSeed();a.run(`main();heroSelect();selectHero(${hero});main();start({cinematic:false});p.need=1e9;p.cool=1e9;spawnCD=nextBoss=999999;encounterPlan=null;p.inv=1e9;p.crit=0;gold=0;enemies=[];`);
  assert.equal(a.run('hero'),hero);
  const defs=a.run('JSON.stringify({builtins:[["fire",5],["bolt",6],["blades",7],["spear",5],["poison",5],["ice",5],["gust",5],["dragon",5]],registered:[...weaponDefinitions].map(([id,d])=>[id,d.maxLevel??5,d.upgrade?.name??null])})');
  if(form==='owned-fire')a.run('p.fire=1');
  if(form==='max-compatible')a.run('for(const [id,max] of [["fire",5],["bolt",6],["blades",7],["spear",5],["poison",5],["ice",5],["gust",5],["dragon",5]])p[id]=max;for(const [id,d] of weaponDefinitions)p[id]=d.maxLevel??5;if(!isMeleeHero(hero))p.multi=6');
  const pool=JSON.parse(a.run('JSON.stringify((()=>{const builtins=[["fire",5],["bolt",6],["blades",7],["spear",5],["poison",5],["ice",5],["gust",5],["dragon",5]];if(!isMeleeHero(hero))builtins.push(["multi",6]);for(const [id,d] of weaponDefinitions)if(!builtins.some(a=>a[0]===id))builtins.push([id,d.maxLevel??5]);const compatible=builtins.filter(([id,max])=>(p[id]||0)<max),legal=getRunUpgradeOptions().filter(o=>o[4]?.category==="weapon").map(o=>o[4].id),owned=compatible.filter(([id])=>p[id]>0);return {compatible:compatible.map(q=>q[0]),legal,owned:owned.map(q=>q[0]),multi:p.multi,damage:p.damage,fire:p.fire};})())'));
  assert.deepEqual([...pool.compatible].sort(),[...pool.legal].sort(),'normal level-up eligibility exactly matches compatible reward pool');
  // Genuine native chapel settlement preserves existing wave objective.
  a.run('forceRandomEncounter(3);p.x=randomEncounter.x;p.y=randomEncounter.y;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,"accept");for(let j=0;j<320&&encounterActive();j++){time+=.25;updateRandomEncounter(.25);for(const m of randomEncounter.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9);}}');
  assert.equal(a.run('randomEncounter.phase'),'done');const actual=JSON.parse(a.run('JSON.stringify({reward:randomEncounter.result,multi:p.multi,damage:p.damage,fire:p.fire})'));
  rows.push({dims,hero,form,pool,actual,allNormalCompatibleExact:true});
  console.log(JSON.stringify({dims,hero,form,compatible:pool.compatible.length,owned:pool.owned,actual}));
 }
}
fs.writeFileSync(path.join(out,'pool-results.json'),JSON.stringify(rows,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
