const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),out=process.argv[2]||"/tmp/grimborn-ending-coda";fs.mkdirSync(out,{recursive:true});
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("vm.createContext({crypto:","vm.createContext({Image:NativeImage,crypto:");
const source=fs.readFileSync(path.join(root,"src/seal-cinematics.js"),"utf8"),first=source.match(/arrivalForest\.src="(data:image\/webp;base64,[^"]+)"/)[1],catalog=JSON.parse(source.match(/const chapterStagePayloads=(\{.*?\}),chapterStageImages/)[1]);
const payloads=[first,...Array.from({length:7},(_,i)=>"data:image/webp;base64,"+catalog[i+1])];
(async()=>{
 const arts=await Promise.all(payloads.map(p=>loadImage(Buffer.from(p.split(",")[1],"base64"))));
 function make(v){
  let index=0;
  function NativeImage(){const n=index++,art=arts[n];A(art);Object.defineProperty(art,"src",{configurable:true,get(){return payloads[n]},set(v){A.equal(v,payloads[n])}});Object.defineProperty(art,"complete",{configurable:true,get(){return true}});return art;}
  return new Function("require","__dirname","createCanvas","NativeImage",h+";return load;")(require,__dirname,createCanvas,NativeImage)(root,v);
 }

 const rows=[],crypto=require("crypto"),hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
 for(const v of [[390,844],[844,390]]){
  const a=make(v),r=a.run;
  r("main();hero=0;map=0;gameSettings.particles=false;gameSettings.graphics='high';for(let i=0;i<8;i++)CampaignProgress.recordClear(i);openStoryJournal();StoryUI.read('m7-clear');StoryUI.next();StoryUI.next();StoryUI.choose('take');StoryUI.skip();StoryUI.backJournal();main();EndingCoda.open();GuardianCinematic.updateDialogue(1200);EndingCoda.action();EndingCoda.action();GuardianCinematic.updateDialogue(2300);EndingCoda.close()");
  A.equal(r("EndingCoda.record()"),"take");const saved=r("JSON.stringify(save)");
  for(let id=0;id<10;id++){
   // Art-only roster fixture deliberately sets the scene's existing selected
   // hero, including otherwise locked portraits; no game unlock or reward.
   r("main();hero="+id+";EndingCoda.open();GuardianCinematic.updateDialogue(1200)");
   A.equal(r("EndingCoda.stateName()"),"done");
   const p=r("EndingCoda.points()"),cv=a.get("storySceneCanvas"),sprite=r("StoryHeroNeutral.sprite("+id+",1)");
   const wx=(p.target.x-p.w*.5)/p.zoom+176,wy=(p.target.y-p.h*.39)/p.zoom;
   const sx=Math.round((wx-113)*320/(40*1.44)+160),sy=Math.round((wy/1.44+37)*320/40);
   const targetAlpha=sprite.getContext("2d").getImageData(sx,sy,1,1).data[3],beltAlpha=sprite.getContext("2d").getImageData(sx,sy-22,1,1).data[3];
   A(targetAlpha>220&&beltAlpha>220,"attachment must sit on actual opaque garment/belt, not outside body");
   fs.writeFileSync(path.join(out,v[0]+"-hero-"+id+".png"),cv.toBuffer("image/png"));
   rows.push({view:v,id,sourcePixel:[sx,sy],anchorAlpha:beltAlpha,medallionBodyAlpha:targetAlpha,world:[wx,wy],state:r("EndingCoda.stateName()")});
   A(r("EndingCoda.close()"));A.equal(r("JSON.stringify(save)"),saved);
  }
  r("main();hero=8;map=0;startNormalRun(false);state='over'");
  const stages=[];
  for(let stage=0;stage<4;stage++){
   r("p.archanit.stage="+stage+";EndingCoda.open();GuardianCinematic.updateDialogue(1200)");
   A.equal(r("Archanit.stage(p)"),stage);A.equal(r("EndingCoda.stateName()"),"done");
   const cv=a.get("storySceneCanvas");stages.push(hash(cv));A(r("EndingCoda.close()"));A.equal(r("Archanit.stage(p)"),stage);
  }
  A.equal(new Set(stages).size,1,"four active combat-form fixtures must show same authored neutral noncombat scene, not inherit spider body");
  rows.push({view:v,arachnidFourForms:stages,neutralOnly:true});
 }
 fs.writeFileSync(path.join(out,"roster-results.json"),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));
})().catch(e=>{console.error(e);process.exitCode=1;});
