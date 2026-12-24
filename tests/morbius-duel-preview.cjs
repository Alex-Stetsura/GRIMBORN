/* Native canvas preview: exact game entry and actual attack generation.
 * Writes a local contact sheet only; no assets or game saves changed. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const {createCanvas}=require("@napi-rs/canvas");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
const a=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas)(root,[390,844]),r=a.run;
const sheet=createCanvas(390*3,400*4),g=sheet.getContext("2d");g.imageSmoothingEnabled=false;
const seen=new Set(),patterns=[[1,0],[1,1],[2,0],[2,1],[3,0],[3,1]];
for(let i=0;i<patterns.length;i++){
 const [phase,index]=patterns[i],x=(i%3)*390,y=Math.floor(i/3)*800;
 r(`main();hero=2;level=0;map=0;start();morbiusEncounterDone=false;p.x=morbiusPoint.x;p.y=morbiusPoint.y;startMorbiusEncounter();boss.phase=${phase};boss.hp=boss.max*[1,.6,.25][${phase}-1];boss.x=p.x+54;boss.y=p.y-34;boss.mNextPattern=${index};boss.mTransition=0;morbiusBeginWarning(boss,Math.atan2(p.y-boss.y,p.x-boss.x));boss.mWarn=boss.mWarnMax*.55;render();`);
 const cv=a.get("game");assert(cv.width===195&&cv.height===422);
 const png=cv.toBuffer("image/png");assert(png.length>2000);seen.add(png.toString("base64"));
 g.drawImage(cv,0,111,195,200,x,y,390,400);g.fillStyle="#e9ddbd";g.font="13px Arial";g.fillText(r("boss.specialName"),x+8,y+18);
 r("morbiusFinishWarning(boss);advanceMorbiusAttack(boss,boss.mDuration*.42);anim+=.12;render();");
 const active=cv.toBuffer("image/png");assert(active.length>2000);seen.add(active.toString("base64"));
 g.drawImage(cv,0,111,195,200,x,y+400,390,400);
}
assert.equal(seen.size,12);
fs.writeFileSync(process.env.MORBIUS_PREVIEW||"/tmp/grimborn-morbius-duel.png",sheet.toBuffer("image/png"));
console.log("PASS actual native canvas: all six Morbius warnings and active attacks rendered as 12 unique frames, 390x844.");
