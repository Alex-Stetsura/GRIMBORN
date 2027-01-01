const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.resolve(process.argv[6]),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='src/ui.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.resolve(process.argv[6]),'utf8').match(/^const snapshot='(.*)';$/m)[1];


const trialRaw=fs.readFileSync(process.argv[5]),trial=JSON.parse(trialRaw).results[0],profile=trial.persisted;
assert(trial.win&&trial.trialCompleted&&!trial.fixtureUnlock&&trial.trialReward==='Берсерк');
assert.equal(trial.trialProgress.dashes,100);assert.equal(trial.dashProof.violations,0);
assert.deepEqual(profile,trial.endingProfile);assert.deepEqual(profile.challengeHeroes,{'4':true,'5':false,'6':false});assert(!profile.morbiusHero&&profile.challengeUnlocked);
const cards=html=>[...html.matchAll(/<button class="hero-card [^"]*"[^>]*>[^]*?<\/button>/g)].map(m=>m[0]);
const ids=[0,1,2,4,7,8,9],locked=[3,5,6];
function compare(a,b,selected){
 const old=a.get('panel').innerHTML,cur=b.get('panel').innerHTML,oc=cards(old),cc=cards(cur);
 assert.equal(oc.length,18);assert.equal(cc.length,10);
 assert.deepEqual(cc,oc.slice(0,10));assert.equal(cur,old.replace(oc.slice(10).join(''),''));
 assert.deepEqual(cc.map((s,i)=>s.includes(' disabled>')?i:-1).filter(i=>i>=0),locked);
 assert.deepEqual(cc.map((s,i)=>s.includes('onclick="selectHero('+i+')"')?i:-1).filter(i=>i>=0),ids);
 assert(cc[4].includes('Берсерк'));assert(cc[selected].includes('class="hero-card selected"'));
 const selectedCount=cc.filter(s=>s.includes('class="hero-card selected"')).length;assert.equal(selectedCount,1);
 return {baselineCards:18,candidateCards:10,unlocked:ids,locked,selected,allTenCardsExact:true,fullMarkupExactExceptEightRemoved:true};
}
(async()=>{
 const results=[];
 for(const dims of [[390,844,3],[844,390,3]]){
  const [a,b]=['baseline','candidate'].map(d=>load(d,dims,profile));await Promise.all(decode);
  for(const z of [a,b]){
   assert.deepEqual(JSON.parse(z.run('JSON.stringify(save.challengeHeroes)')),profile.challengeHeroes);
   assert(z.run('heroUnlocked(4)&&!heroUnlocked(3)&&!heroUnlocked(5)&&!heroUnlocked(6)'));
   assert.equal(z.run('hero'),0);z.run('enterOpening();heroSelect()');
  }
  const initial=compare(a,b,0);
  for(const z of [a,b]){
   assert(!z.run('selectHero(3)||selectHero(5)||selectHero(6)'));
   assert(z.run('selectHero(4)'));assert.equal(z.run('hero'),4);
  }
  const selected=compare(a,b,4);
  for(const z of [a,b]){
   assert(z.run('HeroProfiles.open(4,0)'));assert(z.get('panel').innerHTML.includes('✓ ВЫБРАН'));
  }
  assert.equal(a.get('panel').innerHTML,b.get('panel').innerHTML);
  for(const z of [a,b]){
   z.resetSeed();z.run('heroSelect();main();start({cinematic:false});p.need=1e9;for(let i=0;i<30;i++){update(1/60);anim+=1/60;}render()');
   assert.equal(z.run('hero'),4);assert.equal(z.run('state'),'play');assert(z.run('isMeleeHero(hero)&&p.max>0'));
  }
  assert.equal(a.run(snap),b.run(snap));assert.equal(hash(a.get('game')),hash(b.get('game')));
  assert.equal(a.storage.get('grimborn_3d_solo_save_v1'),b.storage.get('grimborn_3d_solo_save_v1'));
  results.push({dims,initial,selected,profilePageExact:true,entryHero:4,entryState:'play',nativePixelsExact:true,gameSnapshotExact:true,persistedStorageExact:true,frameSHA:hash(b.get('game'))});
 }
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({sourceTrialSHA:crypto.createHash('sha256').update(trialRaw).digest('hex'),profile:profile.challengeHeroes,trialReward:trial.trialReward,dashes:trial.trialProgress.dashes,actualTrialWin:trial.win,results},null,2));console.log(JSON.stringify({profile:profile.challengeHeroes,results}));
})();
