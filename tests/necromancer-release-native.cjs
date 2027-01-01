/*
 * Pair exact TEST.141 and candidate with real primary casts/impacts.
 * QA_WIDTH=390 or 844 node tests/necromancer-release-native.cjs <TEST.141 dir> [proof]
 * The casting-hand attachment is presentation only, never a new collision position.
 */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.141 baseline");
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),old=load(baseline,view),app=load(root,view);
const pix=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash("sha256").update(pix(cv)).digest("hex");
for(const e of [false,true])A.equal(hash(app.run(`WeaponArtV2.projectileAsset("magic",${e})`)),hash(old.run(`WeaponArtV2.projectileAsset("magic",${e})`)),"approved 96px spell unchanged");
for(const d of [0,1,2,3])for(const frame of [0,6,7,8,9,16,17])A.equal(hash(app.run(`HeroMotion.action(1,${d},${frame})`)),hash(old.run(`HeroMotion.action(1,${d},${frame})`)),"approved 160px body pose unchanged");
const setup=`let magicCasts=[],magicHits=[];
GameEvents.on("weapon:cast",v=>{if(v.hero===1&&(v.kind==="magic"||v.baseKind==="magic"))magicCasts.push(v);});
GameEvents.on("weapon:impact",v=>{if(v.baseKind==="magic"||v.kind==="magic")magicHits.push(v);});
function magicClean(dx,dy,evo=false,multi=1,dashShot=false,distance=75){
 main();hero=1;map=0;level=0;start({cinematic:false});
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=0;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p.multi=multi;p.evoMulti=evo;
 enemies=[{type:0,x:distance*dx,y:distance*dy,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999}];anim=time=0;magicCasts=[];magicHits=[];
 p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};AnimationState.updateMovement();
 if(dashShot)dash();
 updateWeapons(0);AnimationState.updateMovement();
}
function magicSnap(){return JSON.stringify({p,enemies,shots,time,state,magicCasts,magicHits,gold,kills});}
function magicTick(dt){time+=dt;anim+=dt;updatePlayerShots(dt);AnimationState.updateMovement();}
`;
for(const a of [old,app])a.run(setup);
const ctx=app.nativeGame.getContext("2d"),draw=ctx.drawImage.bind(ctx);let actual=[];
ctx.drawImage=function(s,...d){if(s?.width===96&&d.length===4&&(Math.abs(d[2]-22)<.01||Math.abs(d[2]-22*1.12)<.01)){const t=ctx.getTransform();actual.push({hash:hash(s),alpha:ctx.globalAlpha,x:t.e,y:t.f,size:d[2],d});}return draw(s,...d);};
const board=createCanvas(1500,930),g=board.getContext("2d");
g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(s,x,y,n=17){g.font="bold "+n+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(s,x,y);}
label("GRIMBORN / Некромант — один настоящий сгусток, выпуск из руки",18,30,22);
label("Исходные 160px позы и 96px сгусток не изменены. Убран только ложный летящий ромб и лишние осколки.",18,56);
function scene(a,x,y,w=230,dy=0){
 const cv=a.nativeGame,r=a.run,sz=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),halfH=dy?92:52,x0=Math.max(0,cx-88),y0=Math.max(0,cy-halfH),sw=Math.min(r("W")-x0,176),sh=Math.min(r("H")-y0,dy?120:104);
 g.drawImage(cv,x0*sz,y0*sy,sw*sz,sh*sy,x,y,w,w*sh/sw);
}
const cases=[[1,0,1,"Вправо"],[-1,0,3,"Влево"],[0,-1,2,"Вверх"],[0,1,0,"Вниз"]];
let comparisons=0,visuals=0,hits=0,converged=0,launches=0;
function paired(code){for(const a of [old,app])a.run(code);A.equal(old.run("magicSnap()"),app.run("magicSnap()"));comparisons++;}
function capture(){
 actual=[];for(const z of [old,app])z.run("render()");A.equal(app.run("magicSnap()"),old.run("magicSnap()"),"renderer is read-only");
 return actual.slice();
}
function verifyDraws(evo){
 const shots=JSON.parse(app.run("JSON.stringify(shots.map(b=>({x:X(b.x),y:Y(b.y)-12,offset:WeaponVisuals.primaryShotOffset(b),kind:b.kind,life:b.life})))"));
 const arr=actual.slice();A.equal(arr.length,shots.length,"one approved spell per actual shot");
 const nativeW=app.nativeGame.width/app.run("W"),nativeH=app.nativeGame.height/app.run("H"),wanted=hash(app.run(`WeaponArtV2.projectileAsset("magic",${evo})`));
 for(let j=0;j<arr.length;j++){const row=arr[j],b=shots[j];
  A.equal(row.hash,wanted);A.equal(row.alpha,1);
  A(Math.abs(row.x-(b.x+(b.offset?.x||0))*nativeW)<.05&&Math.abs(row.y-(b.y+(b.offset?.y||0))*nativeH)<.05,"actual native draw matches visual source and native trajectory");
 }visuals+=arr.length;return shots;
}
for(const [i,[dx,dy,dir,name]] of cases.entries())for(const [j,dt] of [.045,1/60].entries()){
 const evo=j===1;for(const a of [old,app])a.resetSeed();
 paired(`magicClean(${dx},${dy},${evo})`);
 A(app.run("magicCasts.length===1&&magicHits.length===0&&shots.length===1&&shots[0].x===p.x&&shots[0].y===p.y"),"identical native source");
 A.equal(app.run("WeaponVisuals.active"),0,"no additional imaginary spell cast");A(app.run("WeaponVisuals.necromancerPrimaryPose()"),"body duplicate disabled only on primary");
 A(old.run("WeaponVisuals.active")>0,"old cast overlay present");
 let k=0,flat=false,last=-Infinity;const proof=width===390&&!j&&(i===0||i===2);
 while(app.run("shots.length>0&&magicHits.length===0")&&k<100){
  const ds=app.run("Math.hypot(shots[0].x-p.x,shots[0].y-p.y)");
  const drawNow=k===0||k===1||k===2||!flat&&ds>=24||(proof&&k===4);
  if(drawNow){
   capture();const projected=verifyDraws(evo)[0],expected=app.run(`JSON.stringify(HeroMotion.castHand(1,${dir},0,false))`),at=JSON.parse(expected);
   if(k===0){
    A(projected.offset&&Math.abs(projected.offset.x-at.x)<.001&&Math.abs(projected.offset.y-(at.y+12))<.001,"real first visible shot sits at authored casting hand");launches++;
   }
   if(ds>=24){A.equal(projected.offset,null);if(!flat){converged++;flat=true;}}
   const along=((actual[0].x/(app.nativeGame.width/app.run("W")))-(app.run("X(p.x)")))*dx+((actual[0].y/(app.nativeGame.height/app.run("H")))-(app.run("Y(p.y)-12")))*dy;
   A(along>=last-.001,"spell never visibly moves backwards");last=along;
   if(proof&&[0,1,2,3,4].includes(k)){
    const row=i===0?0:1,xx=12+k*246,yy=row===0?108:484;
    for(const [m,z] of [old,app].entries()){label((m?"После":"До")+" · t="+z.run("time.toFixed(3)")+"с",xx,yy+m*174,15);scene(z,xx,yy+18+m*174,230,dy);}
   }
  }
  paired(`magicTick(${dt})`);k++;
 }
 A(flat,"native spell converges well before this real target");A(app.run("magicHits.length===1&&enemies[0].hp<1000"),"actual impact");
 A(app.run("magicHits[0].x===enemies[0].x&&magicHits[0].y===enemies[0].y"),"same actual target");
 if(proof){const row=i===0?0:1,xx=12+5*246,yy=row===0?108:484;
  for(const [m,z] of [old,app].entries()){z.run("render()");label((m?"После":"До")+" · урон "+z.run("(1000-enemies[0].hp).toFixed(1)"),xx,yy+m*174,15);scene(z,xx,yy+18+m*174,230,dy);}
 }
 hits++;
}
// Real evolved fan (three native spells) and real dash release; all start
// at the same measured visible casting hand and retain every native shot/timer.
for(const [dx,dy,dir] of cases){
 for(const a of [old,app])a.resetSeed();
 paired(`magicClean(${dx},${dy},true,3,true)`);A(app.run("p.burst>0&&shots.length===3&&magicCasts.length===1"));
 capture();const v=verifyDraws(true),hand=JSON.parse(app.run(`JSON.stringify(HeroMotion.castHand(1,${dir},0,true))`));
 A(v.every(s=>s.offset?.x===hand.x&&s.offset?.y===hand.y+12),"real dash shot fan releases at the actual dash casting pose");
 for(let i=0;i<30&&app.run("magicHits.length===0");i++)paired("magicTick(.045)");
 A(app.run("magicHits.length>0&&enemies[0].hp<1000"));launches+=3;
}
// Point-blank hit during blend: actual collision position, then reset pool.
for(const a of [old,app])a.resetSeed();
paired("magicClean(1,0,false,1,false,15)");capture();verifyDraws(false);paired("magicTick(.045)");
A(app.run("magicHits.length===1&&enemies[0].hp<1000&&(!shots.length||WeaponVisuals.primaryShotOffset(shots[0])===null)"),"point blank accepted impact owns final rendered position");
paired("recycleExpired(shots,shotPool);enemies[0].x=p.x-75;enemies[0].hp=1000;p.cool=0;magicHits=[];updateWeapons(0);AnimationState.updateMovement()");
capture();const next=verifyDraws(false);A(next.length===1&&next[0].offset?.x===-13,"pooled projectile reattaches to new left-facing spell; no stale metadata");
// Only secondary fire cast must retain its old body and independent cast cue.
for(const a of [old,app])a.resetSeed();
paired("magicClean(1,0);magicHits=[];clearProjectiles();p.cool=999;p.fire=1;p.fireCD=0;updateWeapons(0);AnimationState.updateMovement()");
A(app.run('shots.length===1&&shots[0].kind==="fire"&&!WeaponVisuals.necromancerPrimaryPose()&&WeaponVisuals.active===1'),"secondary fire retains its existing independent presentation");
A.equal(app.run("WeaponVisuals.active"),old.run("WeaponVisuals.active")-1,"only the prior primary cue was removed");
label("Вправо / обычное заклинание",18,85,19);
label("Вверх / обычное заклинание",18,455,19);
label("Тот же урон, дальность, скорость полёта и источник в симуляции. Только визуальный выпуск из руки.",18,865,17);
label("Подтверждённые заклинания: "+launches+" выпусков; "+hits+" одиночных попаданий; "+comparisons+" точных пар состояний.",18,891,17);
if(width===390)fs.writeFileSync(process.argv[3]||"/tmp/gb-necromancer-release.png",board.toBuffer("image/png"));
console.log("PASS",view.join("x"),comparisons,"exact paired authoritative snapshots,",launches,"actual anchored spell releases,",visuals,"native weapon draws,",hits,"exact individual impacts,",converged,"convergences before hit; all 4 cardinal dash fans and point-blank/pool reuse unchanged; original source hashes exact.");
