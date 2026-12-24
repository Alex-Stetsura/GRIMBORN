/* True native Canvas through index and real story start. DOM screenshot is
   tested separately by story-keeper-browser.py when Chromium is installed. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),root=path.resolve(__dirname,"..");
const {createCanvas}=require("@napi-rs/canvas");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.Image=function(){const Native=require('@napi-rs/canvas').Image,im=new Native(),d=Object.getOwnPropertyDescriptor(Native.prototype,'src');Object.defineProperty(im,'src',{set(v){if(typeof v==='string'&&v.startsWith('data:'))d.set.call(im,v);else{const f=path.join(dir,v);if(fs.existsSync(f))d.set.call(im,fs.readFileSync(f));}}});return im;};ctx.window=ctx;ctx.globalThis=ctx;");
const load=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas);
const a=load(root,[390,844]),r=a.run;
const hash=c=>crypto.createHash("sha256").update(c.toBuffer("image/png")).digest("hex");
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,300));assert(r("StoryKeeperArt.campReady()"));
 r("enterOpening();map=0;hero=0;delete save.story.seen['m0-arrival'];startStoryRun()");
assert.equal(r("state"),"intro");
// Natural intro timeline, not a synthetic story event.
r("updateRunIntroduction(.6);updateRunIntroduction(1.0);updateRunIntroduction(2.1)");
assert.equal(r("state"),"story");assert.equal(r("StoryUI.active"),"m0-arrival");
const idle=r("StoryKeeperArt.actor(false)"),talk=r("StoryKeeperArt.actor(true)"),portrait=r("StoryPortraits.sprite('keeper')");
assert.equal(idle.width,176);assert.equal(talk.width,176);assert.equal(portrait.width,176);
assert.equal(portrait,r("StoryKeeperArt.portrait()"));assert.equal(r("StoryKeeperArt.stats().entries"),3);
assert.equal(new Set([hash(idle),hash(talk),hash(portrait)]).size,3);
for(const cv of [idle,talk,portrait]){
 const d=cv.getContext("2d").getImageData(0,0,176,176).data;
 let clear=0,solid=0,partial=0;for(let i=3;i<d.length;i+=4){if(d[i]===0)clear++;else if(d[i]>230)solid++;else partial++;}
 assert(clear>1500&&solid>1200&&partial>200);
}
assert(a.get("panel").innerHTML.includes("Ивена · Хранительница углей"));
assert(a.get("panel").innerHTML.includes(r("StoryKeeperArt.portraitURL()")));
const before=r("JSON.stringify({time,gold,kills,hp:p.hp,save})");
const storageBefore=JSON.stringify([...a.storage.entries()]);
// Observe actual camera renderer invoking full-body art on both lines.
r("var keeperPaint=[],campPaint=0;var oldKeeper=window.StoryKeeperArt;window.StoryKeeperArt={...oldKeeper,drawActor(g,x,y,t,talking,size){keeperPaint.push({talking,size});return oldKeeper.drawActor(g,x,y,t,talking,size)},drawCamp(...args){campPaint++;return oldKeeper.drawCamp(...args)}}");
const panels=createCanvas(780,844),g=panels.getContext("2d");g.imageSmoothingEnabled=true;
const lines=JSON.parse(r("JSON.stringify(CampaignStory.scene('m0-arrival').lines)"));
r("GuardianCinematic.updateDialogue(2000);GuardianCinematic.updateDialogue(6000)");
assert.equal(r("GuardianCinematic.dialogueDetails.speaker"),"keeper");assert.equal(r("GuardianCinematic.dialogueDetails.cam"),247);assert.equal(r("GuardianCinematic.dialogueDetails.zoom"),1.66);
assert.equal(a.get("storyTyped").textContent,lines[0][1]);assert(r("keeperPaint.some(v=>v.talking&&v.size===67)&&campPaint>0"));
assert.equal(a.get("storySceneCanvas").style.imageRendering,"auto");
const actual=a.get("storySceneCanvas"),first=createCanvas(390,844);first.getContext("2d").drawImage(actual,0,0,390,844);g.drawImage(first,0,0);
r("StoryUI.next();GuardianCinematic.updateDialogue(7000);GuardianCinematic.updateDialogue(11000)");
assert.equal(r("GuardianCinematic.dialogueDetails.speaker"),"hero");assert.equal(r("GuardianCinematic.dialogueDetails.cam"),113);assert.equal(a.get("storyTyped").textContent,lines[1][1]);assert(r("keeperPaint.some(v=>!v.talking&&v.size===67)"));
g.drawImage(a.get("storySceneCanvas"),390,0,390,844);
r("StoryUI.prev();GuardianCinematic.updateDialogue(12000);GuardianCinematic.updateDialogue(16000)");
assert.equal(a.get("storyTyped").textContent,lines[0][1]);assert.equal(r("JSON.stringify({time,gold,kills,hp:p.hp,save})"),before);
assert.equal(JSON.stringify([...a.storage.entries()]),storageBefore);
r("window.StoryKeeperArt=oldKeeper;StoryUI.skip()");
assert.equal(r("state"),"play");assert(r("save.story.seen['m0-arrival']"));
const fallbackCode=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const fallback=new Function("require","__dirname",fallbackCode+";return load;")(require,__dirname)(root,[390,844]);
fallback.run("enterOpening();map=0;hero=0;delete save.story.seen['m0-arrival'];startStoryRun();updateRunIntroduction(3.7)");
assert.equal(fallback.run("StoryUI.active"),"m0-arrival");assert.equal(fallback.run("StoryKeeperArt.actor(false)"),null);assert.equal(fallback.run("StoryPortraits.sprite('keeper').width"),48);assert.equal(fallback.run("StoryKeeperArt.campReady()"),false);
fallback.run("GuardianCinematic.updateDialogue(4000);StoryUI.skip()");assert.equal(fallback.run("state"),"play");
if(process.env.IVENA_PREVIEW){fs.writeFileSync(process.env.IVENA_PREVIEW,first.toBuffer("image/png"));fs.writeFileSync(process.env.IVENA_PREVIEW.replace(".png","-pan.png"),panels.toBuffer("image/png"));}
console.log("PASS actual index natural intro, IVENA 3 matching native raster assets/alpha, actual actor full-body render idle/talking, exact dialogue portrait, camera pan 247↔113 and timing, no game/save writes, realistic native camp plate, resume");
})().catch(err=>{console.error(err);process.exit(1)});
