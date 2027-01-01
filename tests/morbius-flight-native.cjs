/*
 * Real paired primary / duel attack and blood-trail frames, after the
 * TEST.139 discovery-body correction. No new combat or content fixtures.
 * Run: node tests/morbius-flight-native.cjs /path/to/previous-checkout [/tmp/proof-prefix]
 */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact previous visual checkout required");
const out=process.argv[3]||"/tmp/gb-morbius-flight";
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=locked=>new Function("require","__dirname",(locked?h.replace("  const src=match[1].match","  if(/data-motion-id=\"(?:3|90)\"/.test(match[1]))continue;\n  const src=match[1].match"):h)+";return load;")(require,__dirname);
const pix=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash("sha256").update(pix(cv)).digest("hex");
function board(w,h){const cv=createCanvas(w,h),c=cv.getContext("2d");c.fillStyle="#20232a";c.fillRect(0,0,w,h);c.fillStyle="#e9ddc9";return [cv,c];}
function label(g,s,x,y,n=18){g.font="bold "+n+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(s,x,y);}
const [attack,ag]=board(1500,950);
label(ag,"GRIMBORN / Морбиус: реальная атака, та же механика",18,30,23);
label(ag,"Шесть кадров: старый боковой спрайт → авторские крылья 160px. Справа в каждой ячейке игровой масштаб 31px.",18,56,17);
const [site,sg]=board(1440,930);
label(sg,"GRIMBORN / след крови и дуэль: реальные кадры, прежние координаты и урон",18,30,22);
label(sg,"След до встречи не является атакой: это двадцать неподвижных наземных меток.",18,57,17);
function scene(a,g,x,y,w=235,halfW=86,halfH=68){
 const cv=a.nativeGame,r=a.run,sz=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),srcX=Math.max(0,(cx-halfW)*sz),srcY=Math.max(0,(cy-halfH)*sy),srcW=Math.min(cv.width-srcX,2*halfW*sz),srcH=Math.min(cv.height-srcY,2*halfH*sy);g.drawImage(cv,srcX,srcY,srcW,srcH,x,y,w,w*srcH/srcW);
}
const setup=`let flightCasts=[],flightHits=[];
GameEvents.on("weapon:cast",v=>{if(v.hero===3&&(v.kind==="bat"||v.baseKind==="bat"))flightCasts.push(v);});
GameEvents.on("weapon:impact",v=>{if(v.baseKind==="bat"||v.kind==="bat")flightHits.push(v);});
function flightSetup(dx,dy,phase,evo=false,multi=1){
 main();hero=3;map=0;level=0;save.morbiusHero=true;start({cinematic:false});
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=0;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p.multi=multi;p.evoMulti=evo;
 enemies=[{type:0,x:75*dx,y:75*dy,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999}];time=0;anim=phase/15;flightCasts=[];flightHits=[];updateWeapons(0);AnimationState.updateMovement();
}
function flightSnap(){return JSON.stringify({p,enemies,shots,time,state,flightCasts,flightHits,gold,kills});}
function flightTick(dt){time+=dt;anim+=dt;updatePlayerShots(dt);AnimationState.updateMovement();}
`;
const mode=process.env.QA_PART||"attack",width=Number(process.env.QA_WIDTH)||390;
let comparisons=0,poses=new Set(),hits=0,bodyFrames=0;
if(mode==="attack")for(const [v,view] of [[390,844],[844,390]].entries()){
 if(view[0]!==width)continue;
 const old=load(false)(baseline,view),app=load(false)(root,view);
 for(const a of [old,app])a.run(setup);
 const ctx=app.nativeGame.getContext("2d"),draw=ctx.drawImage.bind(ctx);let actual=[];
 ctx.drawImage=function(s,...d){if(s?.width===160&&s?.height===160&&d.length===4&&(Math.abs(d[2]-31)<.01||Math.abs(d[2]-31*1.12)<.01)){const t=ctx.getTransform();actual.push({hash:hash(s),alpha:ctx.globalAlpha,x:t.e,y:t.f,size:d[2],d});}return draw(s,...d);};
 if(!v)for(let f=0;f<6;f++){
  const x=12+f*246;label(ag,"Кадр "+(f+1),x,82,16);
  for(const [j,z] of [old,app].entries()){const cv=z.run(`WeaponArtV2.projectileAsset("bat",false,${f})`);ag.drawImage(cv,x,90+j*112,110,110);ag.drawImage(cv,x+126,125+j*112,31,31);}
 }
 for(const [i,[dx,dy]] of [[1,0],[0,1],[-1,0],[0,-1]].entries())for(const [j,dt] of [.045,1/60].entries()){
  const phase=(v*3+i*2+j)%6,evo=j===1;
  for(const a of [old,app]){a.resetSeed();a.run(`flightSetup(${dx},${dy},${phase},${evo})`);}
  A.equal(old.run("flightSnap()"),app.run("flightSnap()"));
  A(app.run("shots.length===1&&flightCasts.length===1&&flightCasts[0].origin.x===p.x&&flightCasts[0].origin.y===p.y&&shots[0].x===p.x&&shots[0].y===p.y"));
  const seen=new Set(),startHP=app.run("enemies[0].hp");
  let shotTick=0;
  while(app.run("shots.length>0&&flightHits.length===0")&&shotTick<110){
   const drawNow=shotTick===0||shotTick===3||(!v&&i===0&&!j&&[2,4,6].includes(shotTick));
   if(drawNow){
   actual=[];for(const z of [old,app])z.run("render()");
   A.equal(old.run("flightSnap()"),app.run("flightSnap()"),"read-only visual change");
   const wanted=app.run(`WeaponArtV2.morbiusFlightAsset(Math.floor(anim*15),${evo})`),at=app.run("JSON.stringify({x:X(shots[0].x),y:Y(shots[0].y)-12,w:W,h:H})"),pos=JSON.parse(at),sx=app.nativeGame.width/pos.w,sy=app.nativeGame.height/pos.h;
   const source=actual.filter(q=>q.hash===hash(wanted));
   const visible=app.run("weaponVisible(X(shots[0].x),Y(shots[0].y)-12,32)");
   A.equal(source.length,visible?1:0,JSON.stringify({message:"exactly one authored visible projectile; no duplicate cast-bat or offscreen draw",v,i,j,shotTick,actual}));
   if(visible){A(source[0].alpha===1&&Math.abs(source[0].x-pos.x*sx)<.05&&Math.abs(source[0].y-pos.y*sy)<.05,"model at authoritative projectile position");
    poses.add(app.run("Math.floor(anim*15)%6"));bodyFrames++;}
   if(!v&&i===0&&!j&&[0,2,4,6].includes(shotTick)){
    const col=[0,2,4,6].indexOf(shotTick),x=12+col*246;
    for(const [k,z] of [old,app].entries()){label(ag,(k?"После":"До")+" · t="+z.run("time.toFixed(3)")+"с",x,353+k*223,15);scene(z,ag,x,370+k*223);}
    seen.add(shotTick);
   }}
   for(const z of [old,app])z.run(`flightTick(${dt})`);
   A.equal(old.run("flightSnap()"),app.run("flightSnap()"));comparisons++;shotTick++;
  }
  A(app.run("enemies[0].hp")<startHP&&app.run("flightHits.length===1"),"actual one impact");
  A(app.run("flightHits[0].x===enemies[0].x&&flightHits[0].y===enemies[0].y"),"same real target impact coordinates");
  if(!v&&i===0&&!j){const x=12+4*246;for(const [k,z] of [old,app].entries()){z.run("render()");label(ag,(k?"После":"До")+" · "+z.run("(1000-enemies[0].hp).toFixed(1)")+" урона",x,353+k*223,15);scene(z,ag,x,370+k*223);}
   label(ag,"Тот же источник, траектория и цель",18,820,20);
   label(ag,"HP до / после: "+startHP.toFixed(1)+" → "+app.run("enemies[0].hp.toFixed(1)")+" · столкновение t="+app.run("time.toFixed(3)")+" с",18,851,18);
  }
  hits++;
 }
}
if(mode==="attack"){
 A.equal(poses.size,6,"all six frames visibly used in actual primary rendering");
 label(ag,"Проверка: "+bodyFrames+" реальных кадров летящей мыши, "+comparisons+" точных пар состояний, "+hits+" одиночных попаданий",18,883,17);
 label(ag,"Модель при ударе с прежним рукописным силуэтом героя; никаких новых снарядов или изменения дальности.",18,911,17);
 if(width===390)fs.writeFileSync(out+"-attack.png",attack.toBuffer("image/png"));
 console.log("PASS",width,"viewport,",bodyFrames,"actual 160px projectile draws, all six flight poses,",comparisons,"exact paired travel states,",hits,"actual impacts.");
}
if(mode==="duel")(async()=>{
 const old=load(true)(baseline,[390,844]),app=load(true)(root,[390,844]);
 A.equal(app.run("HeroMotion.has(3)||HeroMotion.has(90)"),false,"locked hero/full bat pack absent during duel");
 const atlas=await loadImage(path.join(root,"art/source-raster/morbius-bat-motion-160.png"));
 const originals=new Set();
 for(let f=0;f<6;f++){
  const source=createCanvas(160,160);source.getContext("2d").drawImage(atlas,f*160,0,160,160,0,0,160,160);
  const a=pix(source),b=pix(app.run(`WeaponArtV2.morbiusFlightAsset(${f})`));
  for(let i=0;i<a.length;i+=4){A.equal(a[i+3],b[i+3]);if(a[i+3]===255)A.deepEqual(a.slice(i,i+4),b.slice(i,i+4));}
  originals.add(hash(app.run(`WeaponArtV2.morbiusFlightAsset(${f})`)));
 }
 A.equal(originals.size,6);
 const setupSite=`function sceneSetup(m){main();hero=2;map=m;save.morbiusHero=false;start({cinematic:false});gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.x=morbiusPoint.x+59;p.y=morbiusPoint.y;spawnCD=nextBoss=9999;p.need=1e9;enemies=[];anim=time=0;}
 function duelSetup(phase,pattern){sceneSetup(0);p.x=morbiusPoint.x;p.y=morbiusPoint.y+(pattern===3?49:0);p.hp=p.max=2000;p.inv=0;startMorbiusEncounter();boss.phase=phase;boss.x=p.x-65;boss.y=p.y;boss.mNextPattern=MorbiusDuel.phases[phase-1].patterns.indexOf(pattern);boss.mTransition=0;morbiusBeginWarning(boss,0);}
 function duelSnap(){return JSON.stringify({p,boss,shots,enemyShots,time,state,save});}`;
 for(const z of [old,app])z.run(setupSite);
 const names=["Лес","Пещера","Деревня"];
 for(let m=0;m<3;m++){
  for(const z of [old,app]){z.resetSeed();z.run(`sceneSetup(${m});render()`);}
  A.equal(app.run("JSON.stringify(MorbiusTrail.points)"),old.run("JSON.stringify(MorbiusTrail.points)"));
  A.notEqual(hash(old.nativeGame),hash(app.nativeGame));A.equal(app.run("shots.length+enemyShots.length"),0);
  const x=12+m*470;label(sg,names[m],x,87,20);
  for(const [j,z] of [old,app].entries()){label(sg,j?"После":"До",x+j*230,113,16);scene(z,sg,x+j*230,126,222,90,54);}
  const c=app.nativeGame.getContext("2d");c.clearRect(0,0,app.nativeGame.width,app.nativeGame.height);app.run("MorbiusTrail.drawWorld()");const mark=hash(app.nativeGame);c.clearRect(0,0,app.nativeGame.width,app.nativeGame.height);app.run("anim=1.5;MorbiusTrail.drawWorld()");A.equal(mark,hash(app.nativeGame),"marks remain still");
 }
 let duelPairs=0,bossHits=0;
 // Actual locked duel phase II: flock lanes; phase I: actual body charge, and
 // blood jets. All warning zones and accepted player damage unchanged.
 for(const [i,[phase,pattern]] of [[2,3],[1,0],[1,1]].entries()){
  for(const z of [old,app]){z.resetSeed();z.run(`duelSetup(${phase},${pattern});render()`);}
  A.equal(app.run("duelSnap()"),old.run("duelSnap()"));A.equal(app.run("boss.mPattern"),pattern);
  const x=12+i*470;label(sg,["Рой из склепа","Кровавый бросок","Веер крови"][i],x,330,19);
  for(const [j,z] of [old,app].entries()){label(sg,j?"После, импульс":"До, импульс",x+j*230,351,15);}
  for(const z of [old,app])z.run("morbiusFinishWarning(boss)");
  let captured=false;
  for(let j=0;j<90&&app.run("boss.mActive>0");j++){
   for(const z of [old,app])z.run("time+=.025;anim+=.025;advanceMorbiusAttack(boss,.025)");
   A.equal(app.run("duelSnap()"),old.run("duelSnap()"));duelPairs++;
   if(!captured&&app.run(pattern===3?"boss.mElapsed>=.46":pattern===0?"boss.mElapsed>=.18":"boss.mElapsed>=.22")){
    for(const [k,z] of [old,app].entries()){z.run("render()");scene(z,sg,x+k*230,367,222,90,76);}
    captured=true;
   }
  }
  A(captured);const lost=app.run("2000-p.hp");A(lost>0,"actual one boss hit on committed player lane");
  label(sg,"HP "+app.run("p.hp.toFixed(1)")+" · одинаковый урон "+lost.toFixed(1),x,578,15);bossHits++;
 }
 label(sg,"Реальный дуэльный Морбиус: бой не меняется; новые крылья в рое используют ту же арку попадания.",18,626,18);
 label(sg,"20 координат следа сохранены. "+duelPairs+" точных пар состояний дуэли. "+bossHits+" настоящих принятых ударов.",18,654,18);
 for(let f=0;f<6;f++){const cv=app.run(`WeaponArtV2.morbiusFlightAsset(${f},true)`);sg.drawImage(cv,18+f*235,690,158,158);sg.drawImage(cv,183+f*235,750,36,36);}
 label(sg,"Авторские кадры усиленного роя — исходная 160px форма, доступная даже до открытия героя.",18,880,17);
 fs.writeFileSync(out+"-trail-duel.png",site.toBuffer("image/png"));
 console.log("PASS",duelPairs,"paired duel states,",bossHits,"confirmed boss hits; all 20 coordinates and three stationary ground sites identical. Locked hero flight source opaque pixels match original atlas.");
})().catch(err=>{console.error(err);process.exit(1);});
