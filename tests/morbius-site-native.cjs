/*
 * Native before/after of the discoverable Morbius (not the boss model).
 * Source is the approved hero's existing 160px idle/thumbnail, already
 * available before unlocking that hero. No mock sprite or extra asset load.
 * Run: node tests/morbius-site-native.cjs /path/to/TEST.139 /tmp/proof.png
 */
const fs=require("node:fs"),path=require("node:path"),A=require("node:assert/strict"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.139 baseline required");
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,")
 // Actual browser does not execute non-JS motion script tags until the hero
 // is selected and loading is requested. Simulate an unlocked Huntress run
 // with only Morbius's locked full pose packs never loaded.
 .replace("  const src=match[1].match", "  if(/data-motion-id=\"(?:3|90)\"/.test(match[1]))continue;\n  const src=match[1].match");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const pixels=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data;
const digest=cv=>crypto.createHash("sha256").update(pixels(cv)).digest("hex");
const proof=createCanvas(1440,980),g=proof.getContext("2d");
g.fillStyle="#20232a";g.fillRect(0,0,proof.width,proof.height);g.fillStyle="#e9ddc9";g.font="bold 21px sans-serif";
g.fillText("GRIMBORN · реальный Морбиус до дуэли (TEST.139 → кандидат)",18,30);
g.font="17px sans-serif";g.fillText("Три исходные карты. Размер модели 42 логических пикселя; камера, триггер и механика прежние.",18,56);
const setup=`function auditSite(m){main();hero=2;map=m;level=0;save.campaign.unlocked.fill(true);save.morbiusHero=false;start({cinematic:false});gameSettings.graphics="high";gameSettings.shake=false;gameSettings.particles=false;gameSettings.lighting=true;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;enemies=[];p.x=morbiusPoint.x+59;p.y=morbiusPoint.y;anim=0;}
function auditSnapshot(){return JSON.stringify({hp:p.hp,max:p.max,xy:[p.x,p.y],save,encounterPlan,point:morbiusPoint,done:morbiusEncounterDone,fight:morbiusFight,boss:boss?{x:boss.x,y:boss.y,hp:boss.hp,max:boss.max,phase:boss.phase,type:boss.type}:null,time,state,gold,kills});}
`;
const titles=["Лес","Пещера","Деревня"];
let cases=0,parity=0;
for(const view of [[390,844],[844,390]]){
 const old=load(baseline,view),app=load(root,view);
 for(const a of [old,app])a.run(setup);
 A.equal(app.run("HeroMotion.has(3)"),false,"locked Morbius full pack deliberately absent");
 A.equal(app.run("HeroMotion.thumbnail(3).width"),160);
 const sprite=app.run("HeroMotion.thumbnail(3)"),hash=digest(sprite),ctx=app.nativeGame.getContext("2d"),draw=ctx.drawImage.bind(ctx);
 let draws=[];ctx.drawImage=function(s,...d){if(s===sprite)draws.push({d:[...d],alpha:ctx.globalAlpha,smooth:ctx.imageSmoothingEnabled});return draw(s,...d);};
 for(const m of [0,1,2,3]){
  for(const a of [old,app]){a.resetSeed();a.run(`auditSite(${m})`);}
  A.equal(app.run("auditSnapshot()"),old.run("auditSnapshot()"));
  draws=[];for(const a of [old,app])a.run("render()");
  A.equal(app.run("auditSnapshot()"),old.run("auditSnapshot()"),"no gameplay mutations");
  const x=app.run("X(morbiusPoint.x)"),y=app.run("Y(morbiusPoint.y)"),W=app.run("W"),H=app.run("H"),sx=app.nativeGame.width/W,sy=app.nativeGame.height/H;
  if(m===3){A.equal(draws.length,0);A.equal(digest(app.nativeGame),digest(old.nativeGame),"later map unchanged");continue;}
  A.deepEqual(draws,[{d:[x-9,y-39,42,42],alpha:1,smooth:true}],"full opaque authored native sprite, at same stable anchor");
  A.equal(app.run("morbiusFight"),false);
  const a=pixels(old.nativeGame),b=pixels(app.nativeGame),w=app.nativeGame.width;
  // Initial NPC-only proof allowed only the body/foot rectangle. The same
  // release intentionally corrects the actual blood-trail artwork too;
  // constrain all pixel changes to the NPC or the exact twenty projected
  // original trail locations, and independently require the same trail state.
  const trail=JSON.parse(app.run("JSON.stringify(MorbiusTrail.points.map(q=>({x:X(q.x),y:Y(q.y),size:q.size})))"));
  A.deepEqual(trail,JSON.parse(old.run("JSON.stringify(MorbiusTrail.points.map(q=>({x:X(q.x),y:Y(q.y),size:q.size})))")));
  let changed=0,npcChanged=0;
  for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3]){
   changed++; const xx=(i/4)%w,yy=Math.floor(i/4/w);
   const npc=xx>=Math.max(0,(x-10)*sx-2)&&xx<(x+35)*sx+2&&yy>(y-40)*sy-2&&yy<(y+5)*sy+2;
   if(npc)npcChanged++;
   const stain=trail.some(q=>Math.hypot(xx/sx-q.x,yy/sy-q.y)<=Math.max(q.size*1.65,q.size+10)+3);
   A(npc||stain,JSON.stringify({xx,yy,x,y,sx,sy}),"change confined to old NPC or actual blood trail");
  }
  A(changed>100&&npcChanged>100,"native NPC remains visibly corrected");
  if(view[0]===390){
   const mx=18+m*474,ty=82;g.fillStyle="#e9ddc9";g.font="bold 20px sans-serif";g.fillText(titles[m],mx,ty);
   for(const [j,z] of [old,app].entries()){
    const px=mx+j*235;
    g.font="16px sans-serif";g.fillText(j?"Новая поза":"Старая фигура",px,ty+24);
    // Actual rendered 390-wide viewport (scaled to fit), plus same native 2x
    // scene detail crop from each frame of the real player and discovered NPC.
    g.drawImage(z.nativeGame,px,ty+38,195,422);
    const left=Math.max(0,Math.floor((x-20)*sx)),top=Math.max(0,Math.floor((y-53)*sy)),cropW=Math.min(z.nativeGame.width-left,Math.ceil(126*sx)),cropH=Math.ceil(90*sy);
    g.drawImage(z.nativeGame,left,top,cropW,cropH,px,ty+481,225,225*cropH/cropW);
   }
  }
  draws=[];app.run("anim=1.5;render()");A.equal(digest(sprite),hash);A.deepEqual(draws,[{d:[x-9,y-39,42,42],alpha:1,smooth:true}],"stationary NPC has no walking or bobbing cycle");
  app.run("anim=0");
  // Move using real state updates; outside 48 means no duel; entering that
  // same radius starts the same encounter. One-time victory unlock preserved.
  for(const z of [old,app])z.run("keys={KeyA:true};mx=-1;my=0;update(.025);");
  A.equal(app.run("auditSnapshot()"),old.run("auditSnapshot()"));
  A.equal(app.run("morbiusFight"),false);
  for(let i=0;i<24&&!app.run("morbiusFight");i++){
   for(const z of [old,app])z.run("update(.025)");
   A.equal(app.run("auditSnapshot()"),old.run("auditSnapshot()"));
   parity++;
  }
  A(app.run("morbiusFight&&boss.morbiusBoss"),"same real approach starts Morbius duel");
  draws=[];app.run("render()");A.equal(draws.length,0,"NPC removed once duel starts");
  for(const z of [old,app])z.run('hit(boss,1e9,"ice")');
  A.equal(app.run("auditSnapshot()"),old.run("auditSnapshot()"));A(app.run("save.morbiusHero&&!morbiusFight&&morbiusEncounterDone"),"same one-time unlock");
  draws=[];app.run("render()");A.equal(draws.length,0,"no rediscovery after reward");
  cases++;
 }
}
g.font="bold 19px sans-serif";g.fillStyle="#e9ddc9";g.fillText("Эталон: существующая Охотница и авторская модель Морбиуса (оба 160px), без нового стиля",18,790);
const ref=load(root,[390,844]);for(const [i,id] of [2,3].entries()){const cv=ref.run(`HeroMotion.thumbnail(${id})`);g.drawImage(cv,20+180*i,803,150,150);g.drawImage(cv,380+90*i,870,42,42);}
g.font="14px sans-serif";g.fillText("Увеличенные исходные позы",18,970);g.fillText("42 px",380,930);
fs.writeFileSync(process.argv[3]||"/tmp/gb140-morbius-site-native.png",proof.toBuffer("image/png"));
console.log("PASS",cases,"native before/after sites, both orientations; same fixed pose from locked hero thumbnail, no changes beyond NPC, same",parity,"real approach snapshots and one-time victory; map 4 untouched.");
