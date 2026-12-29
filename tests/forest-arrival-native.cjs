/* Actual native chapter dialogue environments with all eight original
   embedded chapter images, physical live forest camp, camera and safe
   return. Optional baseline verifies the approved first forest frame. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
const source=fs.readFileSync(path.join(root,"src/seal-cinematics.js"),"utf8");
const first=source.match(/arrivalForest\.src="(data:image\/webp;base64,[^"]+)"/)[1],catalog=JSON.parse(source.match(/const chapterStagePayloads=(\{.*?\}),chapterStageImages/)[1]);
const payloads=[first,...Array.from({length:7},(_,i)=>"data:image/webp;base64,"+catalog[i+1])],bytes=payloads.map(v=>Buffer.from(v.split(",")[1],"base64"));
for(let i=0;i<8;i++)assert.deepEqual(bytes[i],fs.readFileSync(path.join(root,"src/chapter-art-"+i+".webp")),"existing original local asset only");
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
(async()=>{
 const arts=await Promise.all(bytes.map(v=>loadImage(v)));for(const art of arts){assert.equal(art.naturalWidth,520);assert.equal(art.naturalHeight,345);}
 const fixture=h.replace("vm.createContext({crypto:","vm.createContext({Image:NativeImage,crypto:");
 function makeLoad(delay=-1){
  let index=0,ready=delay<0;
  function NativeImage(){const n=index++,art=arts[n];assert(art,"single image per chapter");Object.defineProperty(art,"src",{configurable:true,set(v){assert.equal(v,payloads[n])},get(){return payloads[n]}});Object.defineProperty(art,"complete",{configurable:true,get(){return n!==delay||ready}});return art;}
  const load=new Function("require","__dirname","createCanvas","NativeImage",fixture+";return load;")(require,__dirname,createCanvas,NativeImage);
  return {load(dir,vp){index=0;return load(dir,vp)},ready(){ready=true}};
 }
 const oldLoad=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas);
 const baseline=process.env.GRIMBORN_FOREST_BASELINE;
 for(const vp of [[390,844],[844,390]]){
  const a=makeLoad().load(root,vp),r=a.run,get=a.get;
  r("main();hero=2;map=0;startNormalRun();gameSettings.graphics='high';gameSettings.particles=false;updateRunIntroduction(.65);updateRunIntroduction(1.05);render()");
  assert.equal(r("state"),"intro");assert.equal(r("time"),0);
  assert(r("funeralCamp.map===0&&!LocationGeometry.blocked(map,funeralCamp.x,funeralCamp.y,20)"));
  const camp=r("JSON.stringify(funeralCamp)"),hp=r("p.hp"),live=hash(get("game"));
  r("skipRunIntroduction();render()");assert.equal(r("state"),"play");assert.equal(r("time"),0);assert.equal(r("p.hp"),hp);assert.equal(r("JSON.stringify(funeralCamp)"),camp);assert.notEqual(hash(get("game")),live);
  r("main();hero=2;map=0;delete save.story.seen['m0-arrival'];startStoryRun();skipRunIntroduction()");
  const state=r("JSON.stringify({time,hp:p.hp,gold,kills,save})"),frames=[];
  for(let i=0;i<3;i++){
   r("GuardianCinematic.updateDialogue("+(1000+i*5000)+");GuardianCinematic.updateDialogue("+(4000+i*5000)+")");
   const cv=get("storySceneCanvas");assert.equal(cv.style.imageRendering,"auto");assert.equal(r("GuardianCinematic.dialogueDetails.cam"),r("GuardianCinematic.dialogueDetails.target"));assert.equal(r("GuardianCinematic.dialogueDetails.zoom"),1.66);assert.equal(r("JSON.stringify({time,hp:p.hp,gold,kills,save})"),state);
   frames.push(hash(cv));if(i<2)r("StoryUI.next()");
  }
  assert.equal(new Set(frames).size,3);
  const old=oldLoad(root,vp);old.run("main();hero=2;map=0;delete save.story.seen['m0-arrival'];startStoryRun();skipRunIntroduction();GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)");
  // Missing bitmap safely falls back to the original procedural scenery;
  // real decoded art must render, not merely enable the new CSS property.
  assert.notEqual(frames[0],hash(old.get("storySceneCanvas")));r("StoryUI.skip()");assert.equal(r("state"),"play");
  console.log("PASS actual forest",vp.join("x"),"live camp/intro, original art, hero and keeper camera, smoothing, fallback, no campaign mutations, return");
  if(baseline){
   // A counterpart using the same decoded original image, actual initial
   // story, exact timing and setup preserves accepted Forest rendering.
   const setup="main();hero=2;map=0;startNormalRun();gameSettings.graphics='high';gameSettings.particles=false;updateRunIntroduction(.65);updateRunIntroduction(1.05);render();skipRunIntroduction();render();main();hero=2;map=0;delete save.story.seen['m0-arrival'];startStoryRun();skipRunIntroduction();GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)";
   const b=makeLoad().load(baseline,vp);b.run(setup);assert.equal(frames[0],hash(b.get("storySceneCanvas")),"approved forest first scene exactly preserved");
  }
  const ids=["m0-clear","first-death",...Array.from({length:7},(_,i)=>["m"+(i+1)+"-arrival","m"+(i+1)+"-clear"]).flat(),"ending-release","ending-keep","ending-take"];
  const seen=new Set();
  for(const id of ids){
   r("main();hero=2;CampaignStory.emitScene("+JSON.stringify(id)+",'solo','qa')");assert.equal(r("StoryUI.active"),id);
   const save=r("JSON.stringify({time,hp:p.hp,gold,kills,save})");
   for(let i=0;i<2;i++){
    r("GuardianCinematic.updateDialogue("+(1000+i*5000)+");GuardianCinematic.updateDialogue("+(4000+i*5000)+")");
    const cv=get("storySceneCanvas");assert.equal(cv.style.imageRendering,"auto");assert.equal(r("GuardianCinematic.dialogueDetails.zoom"),1.66);assert.equal(r("GuardianCinematic.dialogueDetails.cam"),r("GuardianCinematic.dialogueDetails.target"));assert.equal(r("JSON.stringify({time,hp:p.hp,gold,kills,save})"),save);seen.add(hash(cv));if(i===0)r("StoryUI.next()");
   }
   r("StoryUI.skip()");assert.equal(r("state"),"menu");
  }
  assert(seen.size>=30,"distinct actual chapter stages");
  console.log("PASS",ids.length,"additional real stage dialogues, arrival/clear, death and endings at",vp.join("x"),"real art/actors, camera and state");
 }
 // Simulate a delayed original image: vector fallback must not flash at
 // transition. The stable grounded stage renders before decode, with
 // exactly identical boundary frame when image becomes ready, then fades.
 const delayed=makeLoad(3),a=delayed.load(root,[390,844]),r=a.run;
 r("main();hero=2;CampaignStory.emitScene('m3-arrival','solo','qa');GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)");
 const prior=hash(a.get("storySceneCanvas")),saved=r("JSON.stringify({time,hp:p.hp,gold,kills,save})");delayed.ready();r("GuardianCinematic.updateDialogue(4000)");
 assert.equal(hash(a.get("storySceneCanvas")),prior,"no loading flash at decode boundary");r("GuardianCinematic.updateDialogue(4250)");assert.notEqual(hash(a.get("storySceneCanvas")),prior);assert.equal(r("JSON.stringify({time,hp:p.hp,gold,kills,save})"),saved);
 console.log("PASS real delayed image fade, no vector flash at boundary, unchanged game state");
 if(baseline)console.log("PASS approved first Forest image pixel-exact to baseline in both viewports");
})().catch(e=>{console.error(e);process.exit(1)});
