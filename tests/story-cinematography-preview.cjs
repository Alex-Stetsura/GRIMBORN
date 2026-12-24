/* Native canvas preview with the real index and real story event path. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const {createCanvas}=require("@napi-rs/canvas");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
const a=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas)(root,[390,844]),r=a.run;
const sheet=createCanvas(4*180,8*200),g=sheet.getContext("2d");g.imageSmoothingEnabled=false;
const seen=new Set();
for(let m=0;m<8;m++){
 for(let j=0;j<2;j++){
  const id="m"+m+(j?"-clear":"-arrival");
  r("main();hero="+(m%10)+";CampaignStory.emitScene("+JSON.stringify(id)+",'solo','qa');");
  for(let k=0;k<2;k++){
   if(k)r("StoryUI.next()");
   r("GuardianCinematic.updateDialogue(4000);GuardianCinematic.updateDialogue(6000)");
   const cv=a.get("storySceneCanvas");const png=cv.toBuffer("image/png");assert(png.length>2000);seen.add(png.toString("base64"));
   // Top part is the photographed stage (the mobile panel is DOM).
   g.drawImage(cv,0,0,cv.width,Math.floor(cv.height*.52),180*(j*2+k),200*m,180,200);
   g.fillStyle="#e9ddbd";g.font="12px Arial";g.fillText(r("CampaignStory.voices[GuardianCinematic.dialogueDetails.speaker].name").split(" · ")[0],180*(j*2+k)+5,200*m+15);
  }
  r("StoryUI.skip()");
 }
}
assert.equal(seen.size,32);
fs.writeFileSync("/tmp/grimborn-dialogue-camera.png",sheet.toBuffer("image/png"));
console.log("PASS real 32 native canvas actor-focused story frames from 16 chapter scenes, 390x844");
