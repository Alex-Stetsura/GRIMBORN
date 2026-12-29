/* Actual native opening renderer with the original embedded chapter image,
   physical live camp, camera targets and safe return. Optional baseline
   checks unrelated story scenes pixel-for-pixel. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
const payload=fs.readFileSync(path.join(root,"src/seal-cinematics.js"),"utf8").match(/arrivalForest\.src="(data:image\/webp;base64,[^"]+)"/)[1],bytes=Buffer.from(payload.split(",")[1],"base64");
assert.deepEqual(bytes,fs.readFileSync(path.join(root,"src/chapter-art-0.webp")),"existing original local asset only");
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
(async()=>{
 const art=await loadImage(bytes);assert.equal(art.naturalWidth,520);assert.equal(art.naturalHeight,345);
 function NativeImage(){Object.defineProperty(art,"src",{configurable:true,set(v){assert.equal(v,payload)},get(){return payload}});return art;}
 const fixture=h.replace("vm.createContext({crypto:","vm.createContext({Image:NativeImage,crypto:");
 const aLoad=new Function("require","__dirname","createCanvas","NativeImage",fixture+";return load;")(require,__dirname,createCanvas,NativeImage);
 const oldLoad=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas);
 for(const vp of [[390,844],[844,390]]){
  const a=aLoad(root,vp),r=a.run,get=a.get;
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
 }
 const baseline=process.env.GRIMBORN_FOREST_BASELINE;
 if(baseline)for(const vp of [[390,844],[844,390]])for(const id of ["m0-clear","m1-arrival","m2-arrival","m5-clear","first-death"]){
  const a=aLoad(root,vp),b=oldLoad(baseline,vp),setup="main();hero=2;CampaignStory.emitScene("+JSON.stringify(id)+",'solo','qa');GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)";
  a.run(setup);b.run(setup);assert.equal(a.get("storySceneCanvas").style.imageRendering,"");assert.equal(hash(a.get("storySceneCanvas")),hash(b.get("storySceneCanvas")),id+" unrelated scene changed");
 }
 if(baseline)console.log("PASS 10 unrelated real story scenes pixel-exact to baseline");
})().catch(e=>{console.error(e);process.exit(1)});
