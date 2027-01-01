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



const unowned=JSON.parse(fs.readFileSync(process.argv[5],'utf8')).results[0].startingProfile,owned=JSON.parse(fs.readFileSync(process.argv[6],'utf8'));
assert(!unowned.morbius&&unowned.campaign.cleared.every(Boolean));assert(owned.morbius&&owned.campaign.cleared.every(Boolean));
(async()=>{const rows=[];
for(const dims of [[390,844,3],[844,390,3]])for(const [name,profile] of [['earned-no-scroll',unowned],['earned-owned-scroll',owned]]){
 const apps=['baseline','candidate'].map(d=>load(d,dims,profile));await Promise.all(decode);const [a,b]=apps;
 for(const z of apps)z.run('enterOpening();heroSelect();selectHero(8);main();startNormalRun(false);pause();pauseTab("build")');
 assert.equal(a.get('panel').innerHTML,b.get('panel').innerHTML);assert.equal(b.run('heroUltimateUnlocked()'),profile.morbius);assert.equal(b.get('panel').innerHTML.includes('СВИТОК МОРБИУСА · УЛЬТА'),profile.morbius);
 for(const z of apps){z.run('main();openChallenges()');assert(z.run('trialBegin("echo",false,"equal")'));assert(z.run('GuardianEcho.equal()&&heroUltimateUnlocked()'));z.run('pause();pauseTab("build")');}
 const old=a.get('panel').innerHTML,cur=b.get('panel').innerHTML;
 if(profile.morbius)assert.equal(cur,old);else{assert.equal(cur,old.replace('СВИТОК МОРБИУСА · УЛЬТА','ЭХО РАВНЫХ · ЗАЁМНАЯ УЛЬТА'));assert(cur.includes('ЭХО РАВНЫХ · ЗАЁМНАЯ УЛЬТА'));}
 assert.equal(a.run(snap),b.run(snap));assert.equal(b.run('save.morbius'),profile.morbius);
 for(const z of apps)z.run('main();startNormalRun(false);pause();pauseTab("build")');
 assert.equal(a.get('panel').innerHTML,b.get('panel').innerHTML);assert.equal(b.run('heroUltimateUnlocked()'),profile.morbius);assert.equal(b.run('save.morbius'),profile.morbius);
 rows.push({dims,name,normalBeforeExact:true,equalLabelOnly:!profile.morbius,equalOwnedExact:profile.morbius,normalAfterExact:true,ownershipUnchanged:true,stateExact:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));})();
