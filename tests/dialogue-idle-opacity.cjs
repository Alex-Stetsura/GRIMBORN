/* Native real-index regression: dialogue standstill uses a single idle image
   at every sampled time; physical bodies opaque, actual invulnerability
   remains .6. Optional baseline invocation documents original bug. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const compare=process.env.DIALOGUE_BASELINE||null;
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.Image=function(){const Native=require('@napi-rs/canvas').Image,im=new Native(),d=Object.getOwnPropertyDescriptor(Native.prototype,'src');Object.defineProperty(im,'src',{set(v){if(typeof v==='string'&&v.startsWith('data:'))d.set.call(im,v);else{const f=path.join(dir,v);if(fs.existsSync(f))d.set.call(im,fs.readFileSync(f));}}});return im;};ctx.window=ctx;ctx.globalThis=ctx;");
const load=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas);
function spy(cv,expected){const g=cv.getContext("2d"),fn=g.drawImage.bind(g),samples=[];g.drawImage=function(src,...args){if(expected.has(src))samples.push({frame:expected.get(src),alpha:g.globalAlpha,mode:g.globalCompositeOperation});return fn(src,...args);};return {samples,stop(){g.drawImage=fn;},g};}
function spriteSet(r,id,dir=1){const set=new Map();for(let i=0;i<6;i++)set.set(r(`GraphicsPacks.heroSprite(${id},${dir},${i},-1)`),i);return set;}
function coreStats(cv){
 const n=cv.width,d=cv.getContext("2d").getImageData(0,0,n,n).data;let clear=0,partial=0,body=0,opaque=0,avg=0;
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const alpha=d[(y*n+x)*4+3];if(!alpha)clear++;else if(alpha<230)partial++;let mn=255;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)mn=Math.min(mn,d[((y+dy)*n+x+dx)*4+3]);
  if(mn>=200){body++;if(alpha===255)opaque++;avg+=alpha;}
 }
 return {clear,partial,body,opaque,avg:avg/body};
}
(async()=>{
 for(const id of [0,1,2,3,8,9]){
  const a=load(root,[390,844]),r=a.run;
  await new Promise(resolve=>setTimeout(resolve,250));
  r(`enterOpening();map=0;hero=${id};save.morbiusHero=true;delete save.story.seen['m0-arrival'];startStoryRun();updateRunIntroduction(3.7)`);
  assert.equal(r("StoryUI.active"),"m0-arrival");
  const canvas=a.get("storySceneCanvas"),sprite=r(`GraphicsPacks.heroSprite(${id},1,0,-1)`),stats=coreStats(sprite);
  assert(stats.body>180&&stats.clear>1000&&stats.partial>50);
  assert(stats.opaque/stats.body>.98&&stats.avg>254.9,JSON.stringify({id,stats}));
  r("GuardianCinematic.updateDialogue(2500);GuardianCinematic.updateDialogue(6000);StoryUI.next();GuardianCinematic.updateDialogue(7000);GuardianCinematic.updateDialogue(8000)");
  const expected=spriteSet(r,id),s=spy(canvas,expected);
  // A deliberately stale opacity proves the draw is self-contained.
  s.g.globalAlpha=.42;
  const before=r("JSON.stringify({time,hp:p.hp,kills,gold,save})");
  const montage=createCanvas(390*4,844),g=montage.getContext("2d");
  [8100,8413,8726,9039].forEach((t,i)=>{r(`GuardianCinematic.updateDialogue(${t})`);g.drawImage(canvas,i*390,0,390,844);});
  assert.equal(s.samples.length,4);assert(s.samples.every(q=>q.frame===0&&q.alpha===1&&q.mode==="source-over"),JSON.stringify({id,samples:s.samples}));
  assert.equal(r("GuardianCinematic.dialogueDetails.cam"),113);assert.equal(r("GuardianCinematic.dialogueDetails.zoom"),1.66);
  assert.equal(r("JSON.stringify({time,hp:p.hp,kills,gold,save})"),before);
  s.stop();s.g.globalAlpha=1;
  if(id===0&&process.env.DIALOGUE_IDLE_PREVIEW)fs.writeFileSync(process.env.DIALOGUE_IDLE_PREVIEW,montage.toBuffer("image/png"));
  r("StoryUI.skip();enemies=[];spawnCD=99999;nextBoss=99999;gameSettings.lighting=false;gameSettings.particles=false;p.inv=0;p.burst=0;keys={};mx=my=0;render();render()");
  assert(!r("AnimationState.moving"));const d=r("AnimationState.direction");
  const live=spy(a.get("game"),spriteSet(r,id,d));
  live.g.globalAlpha=.31; // simulate leftover translucent ground layer
  r("anim+=.4;render()");
  assert(live.samples.some(q=>q.frame===0&&q.alpha===1),"solid live idle "+id);
  live.samples.length=0;r("p.inv=.2;anim+=.4;render()");
  assert(live.samples.some(q=>q.frame===0&&Math.abs(q.alpha-.6)<1e-5),"real hit invulnerability still translucent "+id);
  live.stop();console.log("PASS hero",id,"fixed four conversation poses, opacity 1 vs invulnerable .6, solid core",stats.opaque+"/"+stats.body,"transparent edge retained");
 }
 if(compare){
  const a=load(path.resolve(compare),[390,844]),r=a.run;await new Promise(resolve=>setTimeout(resolve,300));
  r("enterOpening();map=0;hero=0;delete save.story.seen['m0-arrival'];startStoryRun();updateRunIntroduction(3.7);GuardianCinematic.updateDialogue(2500);GuardianCinematic.updateDialogue(6000);StoryUI.next();GuardianCinematic.updateDialogue(7000);GuardianCinematic.updateDialogue(8000)");
  const cv=a.get("storySceneCanvas"),s=spy(cv,spriteSet(r,0)),sheet=createCanvas(390*4,844),g=sheet.getContext("2d");
  [8100,8413,8726,9039].forEach((t,i)=>{r(`GuardianCinematic.updateDialogue(${t})`);g.drawImage(cv,i*390,0,390,844);});
  assert(new Set(s.samples.map(q=>q.frame)).size>1,"old version reproduces false movement");
  if(process.env.DIALOGUE_IDLE_PREVIEW)fs.writeFileSync(process.env.DIALOGUE_IDLE_PREVIEW.replace(".png","-before.png"),sheet.toBuffer("image/png"));
  console.log("BASELINE reproducible false running frames:",s.samples.map(q=>q.frame),"core alpha:",coreStats(r("GraphicsPacks.heroSprite(0,1,0,-1)")));
 }
})().catch(err=>{console.error(err);process.exit(1)});
