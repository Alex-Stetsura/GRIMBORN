/*
 * The owner's map 1/2 art acceptance lock. Read-only by default: a new art
 * release must compare against these actual native gameplay references,
 * not silently rebaseline against its own output. A deliberate approved
 * reference change requires visual review and explicit --record.
 */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),file=path.join(__dirname,"style-reference-lock.json"),record=process.argv.includes("--record"),out=process.env.STYLE_REFERENCE_PROOF||"/tmp/grimborn-style-reference-current.png";
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
const actual={},remember=(key,cv)=>{A(cv&&cv.width>0&&cv.height>0,key+" is not loaded");actual[key]={size:[cv.width,cv.height],rgba:hash(cv)};};
const board=createCanvas(1600,1300),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";
const label=(t,x,y)=>{g.fillStyle="#e9ddc9";g.font="bold 20px sans-serif";g.fillText(t,x,y);};
label("GRIMBORN / actual Forest & Cave reference — native game render",20,30);
for(const [v,w] of [390,844].entries()){
 const view=w===390?[390,844]:[844,390],a=load(root,view),r=a.run;
 for(const m of [0,1])for(const gfx of ["high","medium","low"]){
  a.resetSeed();r(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics="${gfx}";gameSettings.shake=false;gameSettings.particles=false;gameSettings.lighting=true;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;enemies=[];var anchor=LocationGeometry.query(map,0,0,800,800,false).find(o=>o.kind===${JSON.stringify(m===0?"tree":"caveWall")});if(!anchor)throw Error("missing original map anchor");Object.assign(p,LocationGeometry.free(map,anchor.x+anchor.w*.5,anchor.y+anchor.h+28,12));anim=0;render();`);
  remember(`world/${m}/${w}/${gfx}`,a.nativeGame);
  if(gfx==="high"){const x=v*790+m*395;label((m===0?"Forest":"Cave")+" · "+view.join("×"),x+14,63);const n=Math.min(380/a.nativeGame.width,380/a.nativeGame.height);g.drawImage(a.nativeGame,x+9,77,a.nativeGame.width*n,a.nativeGame.height*n);}
 }
 if(v===0){
  label("Approved characters — 106px boss, 40px Huntress (native pixels stored)",20,485);
  let i=0;
  for(const id of ["0","4","8","9"]){
   for(const phase of [1,2,3])for(const d of [0,1,2,3])for(const [f,action] of [[0,0],[2,0],[0,1]])remember(`boss/${id}/${phase}/${d}/${f}/${action}`,r(`BossArtV2.sprite("${id}",${phase},${d},${f},${action})`));
   const cv=r(`BossArtV2.sprite("${id}",1,0,0,0)`);g.drawImage(cv,30+i*245,510,106,106);g.drawImage(cv,15+i*245,625,192,192);label("Boss "+id,25+i*245,840);i++;
  }
  for(const d of [0,1,2,3])for(const slot of [0,1,3,6,8,16,17])remember(`huntress/${d}/${slot}`,r(`HeroMotion.action(2,${d},${slot})`));
  const hero=r("HeroMotion.action(2,0,0)");g.drawImage(hero,1020,548,40,40);g.drawImage(hero,990,625,192,192);label("Huntress",1000,840);
  label("Approved ordinary enemy style and weapon cards",20,895);
  i=0;
  for(const id of [0,1,2,3,5,6,8,9,13,14,15,16,17,18,20]){
   for(const d of [0,1,2,3])for(const [f,action] of [[0,0],[2,0],[0,1]])remember(`ordinary/${id}/${d}/${f}/${action}`,r(`MobArtV2.sprite(${id},${d},${f},${action})`));
   const cv=r(`MobArtV2.sprite(${id},0,0,0)`),sz=r(`MobArtV2.displaySize(${id})`);g.drawImage(cv,20+i*100,930,sz,sz);g.drawImage(cv,10+i*100,990,80,80);label(String(id),30+i*100,1090);i++;
  }
  for(const [j,id] of ["tollBell","starCompass","funeralLantern","hammer","graveChain"].entries())for(const e of [false,true]){
   const cv=r(`MenuIcons.icon("${e?"E":""}${id}")||ArsenalFX.icon("${id}")||WeaponArtV2.iconAsset("${id}",${e})`);remember(`weapon-card/${id}/${e?"evo":"base"}`,cv);g.drawImage(cv,18+j*310+(e?105:0),1138,90,90);
  }
 }
}
fs.writeFileSync(out,board.toBuffer("image/png"));
if(record){
 if(fs.existsSync(file)&&!process.argv.includes("--approved-reference-change"))throw Error("Refusing to overwrite an existing approved art reference. Review current proof first.");
 fs.writeFileSync(file,JSON.stringify({reference:"GRIMBORN TEST.117, 31 Dec 2026; existing Forest/Cave, Huntress and approved weapon art",canvasVersion:require("@napi-rs/canvas/package.json").version,entries:actual},null,2)+"\n");
}else{
 const expected=JSON.parse(fs.readFileSync(file,"utf8"));
 const fail=Object.keys(actual).filter(k=>JSON.stringify(actual[k])!==JSON.stringify(expected.entries[k]));
 for(const k of Object.keys(expected.entries))if(!actual[k])fail.push(k);
 if(fail.length){console.error("Reference changed:",fail.join(", "),"\nNative comparison:",out);process.exit(1);}
}
console.log("PASS",Object.keys(actual).length,"actual native map/art references;",out);
