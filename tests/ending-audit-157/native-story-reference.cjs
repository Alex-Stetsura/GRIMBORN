const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(process.argv[2]);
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
 for(const v of [[390,844],[844,390]]){
  const a=make(v),r=a.run;
  r("main();hero=0;map=0;gameSettings.particles=false;gameSettings.graphics='high';for(let i=0;i<8;i++)CampaignProgress.recordClear(i);openStoryJournal();if(!StoryUI.read('m0-arrival'))throw Error('scene refused');GuardianCinematic.updateDialogue(1200)");
  A.equal(r("StoryUI.active"),"m0-arrival");
  fs.writeFileSync(path.join(__dirname,v[0]+"-forest-current-story.png"),a.get("storySceneCanvas").toBuffer("image/png"));
  r("StoryUI.skip();StoryUI.read('m7-clear');StoryUI.next();StoryUI.next();if(!StoryUI.choose('take'))throw Error('choice refused');GuardianCinematic.updateDialogue(500)");
  A.equal(r("StoryUI.active"),"ending-take");
  fs.writeFileSync(path.join(__dirname,v[0]+"-throne-current-ending.png"),a.get("storySceneCanvas").toBuffer("image/png"));
  r("StoryUI.next();GuardianCinematic.updateDialogue(700);GuardianCinematic.updateDialogue(1800)");
  fs.writeFileSync(path.join(__dirname,v[0]+"-throne-current-mara.png"),a.get("storySceneCanvas").toBuffer("image/png"));
 }
})();
