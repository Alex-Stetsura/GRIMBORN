const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.resolve(process.argv[8]),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas','fullMap'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const changed=new Set(['src/ui.js','src/hero-profiles.js','src/challenges.js','src/morbius-trail.js']);const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&changed.has(f)?path.join(candidate,path.basename(f)):f==='src/ui.js'?process.argv[9]:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.resolve(process.argv[8]),'utf8').match(/^const snapshot='(.*)';$/m)[1];



const judgeTrial=JSON.parse(fs.readFileSync(process.argv[5],'utf8')).results[0],morbius=JSON.parse(fs.readFileSync(process.argv[6],'utf8')),berserker=JSON.parse(fs.readFileSync(process.argv[7],'utf8')).results[0].persisted;
const profiles=[['fresh',{}],['earned-before-atlas',judgeTrial.loadedProfile],['earned-atlas-purchased',judgeTrial.storedAfterPurchase],['earned-judge-key',judgeTrial.persisted],['earned-morbius',morbius],['earned-berserker',berserker]];
const cards=html=>[...html.matchAll(/<button class="hero-card [^"]*"[^>]*>[^]*?<\/button>/g)].map(m=>m[0]);
const normRoster=html=>html.replace(/(<h2>ГЕРОИ<\/h2><p>)[^]*?(<\/p>)/,'$1ROSTER$2').replace('Найдите Морбиуса на карте и победите','MORB').replace('След крови · первые три земли. Победите Морбиуса','MORB');
const normProfile=html=>html.replace('Найдите Морбиуса на карте и победите.','MORB').replace('Первые три земли, обычный забег до появления Хранителя. Найдите След крови и победите Морбиуса. Купленная карта поможет в паузе.','MORB');
const normTrial=html=>html.replace('На сложности «Кошмар» найди знак вопроса далеко на востоке, победи Судью Обетов и открой режим навсегда.','JUDGE').replace('В обычном забеге на «Кошмаре» найди Обитель Обетов до появления Хранителя и победи Судью. Купленная карта покажет знак «?» в паузе.','JUDGE');
const mark=a=>JSON.parse(a.run('JSON.stringify({route:Atlas.trail,points:MorbiusTrail.points,trailActive:MorbiusTrail.active(),trailPoints:MorbiusTrail.atlasPoints(),lead:MorbiusTrail.lead(p),judge:trialMapMarker(),markers:atlasMarkers(true),guardian:guardianRun.spawned,mode:Expedition.active()?"expedition":GuardianEcho.active()?"echo":p.challenge?"trial":"normal"})'));
const eqState=(a,b)=>{assert.equal(a.run(snap),b.run(snap));assert.equal(a.run('Math.random()'),b.run('Math.random()'));};
const actualWorld=(a,b,label)=>{for(const z of [a,b])z.run('render()');assert.equal(hash(a.get('game')),hash(b.get('game')),label+' world pixels');eqState(a,b);};
function atlas(a){
 const cv=a.get('fullMap');cv.width=420;cv.height=285;
 const c=cv.getContext('2d'),old=c.fillText,receipts=[];c.fillText=function(t,x,y,...args){receipts.push([t,x,y]);return old.call(c,t,x,y,...args)};
 a.run('pause();pauseTab("map")');
 const markup=a.get('panel').innerHTML,local=hash(cv),localReceipts=receipts.slice();receipts.length=0;
 a.run('atlasZoom(true);drawAtlas("fullMap",0,true)');
 const overview=hash(cv),overviewReceipts=receipts.slice();c.fillText=old;
 return {markup,local,overview,localReceipts,overviewReceipts};
}
function atlasSame(a,b,label){const [x,y]=[atlas(a),atlas(b)];assert.deepEqual(x,y,label+' pre/open atlas exact');eqState(a,b);return x;}
function startPair(apps,map,level){for(const z of apps)z.run('main();selectDifficulty('+level+');selectCampaignMap('+map+');startNormalRun(false);update(1/60)');}

(async()=>{
 const rows=[];
 for(const dims of [[390,844,3],[844,390,3]]){
  const apps=['baseline','candidate'].map(d=>load(d,dims,judgeTrial.storedAfterPurchase));await Promise.all(decode);const [a,b]=apps;
  for(const z of apps)z.run('enterOpening()');
  startPair(apps,0,2);
  for(const z of apps)z.run('p.x=morbiusPoint.x;p.y=morbiusPoint.y;update(.01)');
  assert(b.run('morbiusFight&&boss.morbiusBoss'));
  for(const z of apps)assert.equal(z.run('time=1800;spawnFinalGuardian()'),null,'actual guardian spawn refuses live Morbius');
  assert(!b.run('guardianRun.spawned'));assert.deepEqual(mark(a),mark(b));actualWorld(a,b,'active duel pre-cutoff');atlasSame(a,b,'active duel pre-cutoff');
  // Counterfactual flag-only fixture, NOT possible natural coexistence:
  // engine explicitly rejects spawning Guardian during live Morbius and
  // rejects starting Morbius after Guardian. Here only validate marker
  // presentation under the hypothetical pre-existing activated duel.
  for(const z of apps)z.run('resume();guardianRun.spawned=true');
  const old=mark(a),cur=mark(b);assert.deepEqual(cur.markers,old.markers.filter(m=>m.name!=="Обитель Обетов"));assert(cur.markers.some(m=>m.name==="Морбиус"));
  const [x,y]=apps.map(atlas);assert(y.markup.includes('След крови привёл к дуэли.'));assert(y.markup.includes('Обитель Обетов недоступна после появления Хранителя.'));
  eqState(a,b);rows.push({dims,naturalGuardianSpawnRefusedDuringActiveDuel:true,controlledFlagOnlyHypothetical:true,activeMorbiusMarkerExact:true,onlyUnopenedJudgeSuppressed:true,duelStatusExact:true,otherMarkerWorldDataExact:true,stateExact:true});
 }
 fs.writeFileSync(path.join(out,'morbius-mutual-results.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));
})().catch(e=>{console.error(e);process.exitCode=1});
