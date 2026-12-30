/* Optional real native Canvas2D check and pixel contact sheet. No synthetic
   replacements: loads the real index, native guardian death and scene hook. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const {createCanvas}=require("@napi-rs/canvas");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
// Instrument the scene payload only inside the VM: ensure the actual
// guardian capture contains opaque pixels (a unique scene background alone
// would not prove the guardian model was visible).
h=h.replace("run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);","let text=src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2];if(src&&src[1].includes('seal-cinematics'))text=text.replace('return show(q);','globalThis.__shot=q.sprite;return show(q);');run(text);");
const load=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas);
const a=load(root,[390,844]),r=a.run;
const sheet=createCanvas(6*220,8*300),g=sheet.getContext("2d");g.imageSmoothingEnabled=false;
const keys=new Set();
for(let m=0;m<8;m++){
 r("main();save.forest=true;save.ashlands=true;save.campaign.unlocked.fill(true);save.campaign.cleared["+m+"]=false;map="+m+";hero="+(m%3)+";start();time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);if(guardianRun.arm&&!guardianRun.arm.dead)hit(guardianRun.arm,1e9);completeGuardianVictory()");
 assert.equal(r("GuardianCinematic.active"),"seal");const shot=r("globalThis.__shot");assert(shot&&shot.width>=64);const pixels=shot.getContext("2d").getImageData(0,0,shot.width,shot.height).data;let opaque=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])opaque++;assert(opaque>800,"guardian captured as visible pixels: "+m+" ("+opaque+")");
 for(const [j,t] of [0,650,2100,3650,4900,7400].entries()){
  r("GuardianCinematic.update("+String(t+10000)+")");
  const v=a.get("gcCanvas"); const bytes=v.toBuffer("image/png");assert(bytes.length>2000);keys.add(bytes.toString("base64"));g.drawImage(v,220*j,300*m);
 }
 r("GuardianCinematic.skip()");
}
assert.equal(keys.size,48,"all narrative frames should be unique real renders");
const portraits=createCanvas(8*96,130),pg=portraits.getContext("2d");pg.imageSmoothingEnabled=false;pg.fillStyle="#15151c";pg.fillRect(0,0,portraits.width,portraits.height);
for(const [i,key] of ["keeper","scribe","warden","child","echo","king","regent","hero"].entries()){
 const img=key==="hero"?r("GraphicsPacks.heroSprite(2,0,0,-1)"):r("StoryPortraits.sprite('"+key+"')");
 assert(img&&img.width>0);pg.drawImage(img,i*96,12,96,96);pg.font="11px serif";pg.fillStyle="#e5cda9";pg.textAlign="center";pg.fillText(key,i*96+48,122);
}
fs.writeFileSync(process.env.SEAL_CINEMATIC_PREVIEW||"/tmp/grimborn-seals.png",sheet.toBuffer("image/png"));
fs.writeFileSync(process.env.STORY_PORTRAIT_PREVIEW||"/tmp/grimborn-portraits.png",portraits.toBuffer("image/png"));
console.log("PASS native Canvas2D 48 real cutscene frames across all eight actual victories and eight native story portraits");
