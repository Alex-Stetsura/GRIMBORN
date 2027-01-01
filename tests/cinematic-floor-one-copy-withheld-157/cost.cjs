const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='src/seal-cinematics.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');

const {performance}=require('node:perf_hooks');
const q=(xs,f)=>{const a=xs.slice().sort((x,y)=>x-y);return a[Math.floor((a.length-1)*f)]};
const metric=(a,b)=>({n:a.length,medianRef:q(a,.5),medianOpt:q(b,.5),p95Ref:q(a,.95),p95Opt:q(b,.95),medianRatio:q(b,.5)/q(a,.5),p95Ratio:q(b,.95)/q(a,.95)});
(async()=>{let allRef=[],allOpt=[],blocks=[],worlds=0,paired=0,decodeChecks=0,coldGate=true;
 for(const dims of [[390,844],[844,390]]){
  const [a,b]=['baseline','candidate'].map(d=>load(d,dims));await Promise.all(decode);
  // All normal game maps + quality presets, genuine world renderer.
  for(let m=0;m<8;m++)for(const quality of ['high','medium','low']){
   for(const z of [a,b]){z.resetSeed();z.run(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics="${quality}";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.need=p.cool=1e9;spawnCD=nextBoss=9999;time=600;anim=600;enemies=[];for(let i=0;i<8;i++){spawn();const e=enemies.at(-1),q=i*Math.PI/4;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(q)*70,p.y+Math.sin(q)*70,12));}render()`);}
   assert.equal(hash(a.get('game')),hash(b.get('game')),'normal gameplay exact '+m+'/'+quality);
   assert.equal(a.run('JSON.stringify({p,enemies,time,map,state,save})'),b.run('JSON.stringify({p,enemies,time,map,state,save})'));worlds++;
  }
  // Instrument actual decoder call lengths, not a mock replacement.
  b.run(`var qaProjDecode=[];var qaOrigDecode=window.fflate.unzlibSync;window.fflate.unzlibSync=function(src,...rest){const v=qaOrigDecode(src,...rest);if([107992,107608,153298,102191].includes(src.length))qaProjDecode.push([src.length,v.length]);return v;}`);
  for(let m=0;m<4;m++){const scene='m'+m+'-arrival';for(const z of [a,b])z.run(`main();hero=2;gameSettings.graphics='high';save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);delete save.story.seen[${JSON.stringify(scene)}];CampaignStory.emitScene(${JSON.stringify(scene)},'solo','qa');GuardianCinematic.updateDialogue(4000);StoryUI.skip()`);}
  assert.equal(b.run('qaProjDecode.length'),0,'no late material decode in first four maps');
  const times=[[],[]],cold=[[],[]];
  for(let rep=0;rep<3;rep++)for(let m=4;m<8;m++){
   const scene='m'+m+(rep%2?'-clear':'-arrival'),apps=[a,b];
   for(const z of apps){z.resetSeed();z.run(`main();hero=2;gameSettings.graphics='high';save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);delete save.story.seen[${JSON.stringify(scene)}]`);}
   const elapsed=[];
   for(const i of ((m+rep)%2?[1,0]:[0,1])){const t=performance.now();apps[i].run(`CampaignStory.emitScene(${JSON.stringify(scene)},'solo','qa')`);elapsed[i]=performance.now()-t;cold[i].push(elapsed[i]);}
   assert.equal(state(a),state(b));paired++;if(!(elapsed[1]<=elapsed[0]*1.15||elapsed[1]-elapsed[0]<=25))coldGate=false;
   for(const z of apps)z.run('GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)');
   for(let f=0;f<20;f++){for(const i of ((f+m+rep)%2?[1,0]:[0,1])){const t=performance.now();apps[i].run('GuardianCinematic.updateDialogue('+String(4000+(f+1)*1000/60)+')');times[i].push(performance.now()-t);}assert.equal(state(a),state(b));paired++;}
   assert.equal(b.run('qaProjDecode.at(-1)[1]'),304080);for(const z of apps)z.run('StoryUI.skip()');
  }
  const dec=JSON.parse(b.run('JSON.stringify(qaProjDecode)'));assert.equal(dec.length,12);decodeChecks+=dec.length;
  const row={view:dims.join('x'),warm:metric(...times),cold:metric(...cold),coldPairs:cold[0].map((v,i)=>[v,cold[1][i]]),decode:dec};
  blocks.push(row);allRef.push(...times[0]);allOpt.push(...times[1]);console.log(JSON.stringify(row));
 }
 const pooled=metric(allRef,allOpt),gate=coldGate&&pooled.medianRatio<=1.05&&pooled.p95Ratio<=1.10&&blocks.every(b=>b.warm.medianRatio<=1.10&&b.warm.p95Ratio<=1.15);
 const report={pooled,blocks,worlds,paired,decodeChecks,coldGate,gate,limits:{pooledMedian:1.05,pooledP95:1.10,viewMedian:1.10,viewP95:1.15,coldRatio:1.15,coldAddedMS:25},physicalIPhone:false};
 fs.writeFileSync(path.join(out,'cost-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({pooled,worlds,paired,decodeChecks,coldGate,gate}));
})().catch(e=>{console.error(e);process.exit(1)});
