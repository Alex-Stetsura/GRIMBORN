const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.resolve(process.argv[8]),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas','fullMap'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='src/ui.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.resolve(process.argv[8]),'utf8').match(/^const snapshot='(.*)';$/m)[1];


const judgeTrial=JSON.parse(fs.readFileSync(process.argv[5],'utf8')).results[0],morbius=JSON.parse(fs.readFileSync(process.argv[6],'utf8')),berserker=JSON.parse(fs.readFileSync(process.argv[7],'utf8')).results[0].persisted;
const profiles=[['fresh',{}],['earned-before-atlas',judgeTrial.loadedProfile],['earned-atlas-purchased',judgeTrial.storedAfterPurchase],['earned-judge-key',judgeTrial.persisted],['earned-morbius',morbius],['earned-berserker',berserker]];
const clean=s=>s.replace(/<svg[^]*?<\/svg>/g,'').replace(/<img[^>]*>/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const text=(a)=>clean(a.get('panel').innerHTML);
const marks=a=>JSON.parse(a.run('JSON.stringify({trailActive:MorbiusTrail.active(),trailPoints:MorbiusTrail.atlasPoints().length,lead:MorbiusTrail.lead(p),judge:trialMapMarker(),trialKey:save.challengeUnlocked,guardianSpawned:guardianRun.spawned,mode:Expedition.active()?"expedition":GuardianEcho.active()?"echo":p.challenge?"trial":"normal",difficulty:level,map,chart:save.mapChart,allMarkers:atlasMarkers(true).filter(m=>m.bloodTrail||m.name==="Обитель Обетов")})'));
async function main(){
 const rows=[];
 for(const dims of [[390,844,3],[844,390,3]]){
  for(const [name,profile] of profiles){
   const a=load('candidate',dims,profile);await Promise.all(decode);a.run('enterOpening()');
   const mainHtml=a.get('panel').innerHTML;
   a.run('heroSelect()');const hero=a.get('panel').innerHTML;const heroText=clean(hero);assert.equal((hero.match(/class="hero-card /g)||[]).length,10);
   a.run('HeroProfiles.open(3,0)');const morbiusProfile=text(a);
   a.run('main();openChallenges()');const trialText=text(a),trialButtons=(a.get('panel').innerHTML.match(/onclick="trialBegin\(/g)||[]).length;
   a.run('main();shop()');const shop=text(a).split('Карта Леса проклятых')[1]?.split('Бестиарий')[0];
   const row={dims,name,chart:profile.mapChart===true,mainChallenge:clean(mainHtml.match(/<button class="dashboard-challenge"[^]*?<\/button>/)[0]),heroText,morbiusProfile,trialText,trialButtons,shop,scenarios:[]};
   // Fresh/earned profile states are untouched. Direct start of actual normal
   // run deliberately models the same UI start with no intro/cinematic.
   const maps=profile.campaign?.unlocked?.[3]?[0,1,2,3,7]:[0];
   for(const map of maps)for(const level of map===0?[0,2]:[2]){
    a.run('main();selectDifficulty('+level+');selectCampaignMap('+map+');startNormalRun(false);update(1/60);pause()');assert.equal(a.run('state'),'pause');assert.equal(a.run('map'),map);
    const before=marks(a),pauseHtml=a.get('panel').innerHTML,pausedMapButton=clean(pauseHtml.match(/<button [^>]*onclick="pauseTab\(\x27map\x27\)"[^]*?<\/button>/)[0]);
    const sc={map,level,before,pausedMapButton,disabledMapButton:pauseHtml.includes('disabled onclick="pauseTab(\'map\')"')};
    if(before.chart){
     const cv=a.get('fullMap');cv.width=420;cv.height=285;
     const c=cv.getContext('2d'),old=c.fillText,receipts=[];c.fillText=function(t,x,y,...args){receipts.push([t,x,y]);return old.call(c,t,x,y,...args)};
     a.run('pauseTab("map")');sc.atlasText=text(a);sc.atlasLocal=receipts.slice();receipts.length=0;
     a.run('atlasZoom(true);drawAtlas("fullMap",0,true)');sc.atlasOverview=receipts.slice();c.fillText=old;
     sc.nativeAtlasSHA=hash(cv);
     assert(sc.atlasText.includes('ВЕСЬ МАРШРУТ'));
    }else{
     a.run('openWorldMap()');sc.noAtlasToast=a.get('toast').textContent;assert(!a.get('panel').innerHTML.includes('id="fullMap"'));
    }
    row.scenarios.push(sc);
   }
   rows.push(row);console.log(dims.join('x'),name,trialButtons,row.scenarios.length);
  }
  // Controlled timing/mode probe, not an earned event claim: actual pre-key
  // profile with purchased atlas, ordinary run before and after the existing
  // Guardian spawn event, then real expedition begin.
  const a=load('candidate',dims,judgeTrial.storedAfterPurchase);await Promise.all(decode);
  a.run('enterOpening();selectDifficulty(2);startNormalRun(false);update(1/60)');
  const before=marks(a);
  a.run('time=1800;spawnFinalGuardian()');const after=marks(a);assert(after.guardianSpawned);
  a.run('main();selectDifficulty(2);Expedition.open();Expedition.begin()');const expedition=marks(a);
  rows.push({dims,name:'controlled-mode-and-time-probe',before,after,expedition});
 }
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));console.log('PASS',rows.length);
}
main().catch(e=>{console.error(e);process.exitCode=1});
