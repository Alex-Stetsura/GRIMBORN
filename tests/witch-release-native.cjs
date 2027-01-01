/*
 * Pair exact TEST.142 and candidate with real primary casts/impacts.
 * QA_WIDTH=390 or 844 node tests/witch-release-native.cjs <TEST.142 dir> [proof]
 * The casting-hand attachment is presentation only, never a new collision position.
 */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.142 baseline");
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),old=load(baseline,view),app=load(root,view);
const pix=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash("sha256").update(pix(cv)).digest("hex");
for(const e of [false,true])A.equal(hash(app.run(`WeaponArtV2.projectileAsset("hex",${e})`)),hash(old.run(`WeaponArtV2.projectileAsset("hex",${e})`)),"approved 96px spell unchanged");
for(const d of [0,1,2,3])for(const frame of [0,6,7,8,9,16,17])A.equal(hash(app.run(`HeroMotion.action(6,${d},${frame})`)),hash(old.run(`HeroMotion.action(6,${d},${frame})`)),"approved 160px body pose unchanged");
const setup=`let hexCasts=[],hexHits=[],hexSpreads=[],hexDamage=[];
GameEvents.on("weapon:cast",v=>{if(v.hero===6&&v.baseKind==="hex")hexCasts.push(v);});
GameEvents.on("weapon:cast",v=>{if(v.hero===6&&v.kind==="hex"&&v.radius>0)hexSpreads.push(v);});
GameEvents.on("analytics:damage-dealt",v=>{if(v.hero===6&&v.baseKind==="hex")hexDamage.push({x:v.enemy.x,y:v.enemy.y,damage:v.appliedDamage});});
GameEvents.on("weapon:impact",v=>{if(v.baseKind==="hex"||v.kind==="hex")hexHits.push(v);});
function hexClean(dx,dy,evo=false,multi=1,dashShot=false,distance=75){
 main();save.challengeHeroes={4:true,5:true,6:true};hero=6;map=0;level=0;start({cinematic:false});
 if(hero!==6||!heroUnlocked(6)||!HeroMotion.has(6))throw Error("QA-only unlocked Witch did not start");
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=0;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p.multi=multi;p.evoMulti=evo;
 enemies=[{type:0,x:distance*dx,y:distance*dy,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999}];anim=time=0;hexCasts=[];hexHits=[];hexSpreads=[];hexDamage=[];
 p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};AnimationState.updateMovement();
 if(dashShot)dash();
 updateWeapons(0);AnimationState.updateMovement();
}
function hexSnap(){return JSON.stringify({p,enemies,shots,time,state,hexCasts,hexHits,hexSpreads,hexDamage,gold,kills});}
function hexTick(dt){time+=dt;anim+=dt;updatePlayerShots(dt);AnimationState.updateMovement();}
`;
for(const a of [old,app])a.run(setup);
const ctx=app.nativeGame.getContext("2d"),draw=ctx.drawImage.bind(ctx);let actual=[];
ctx.drawImage=function(s,...d){if(s?.width===96&&d.length===4&&(Math.abs(d[2]-22)<.01||Math.abs(d[2]-22*1.12)<.01)){const t=ctx.getTransform();actual.push({hash:hash(s),alpha:ctx.globalAlpha,x:t.e,y:t.f,size:d[2],d});}return draw(s,...d);};
const board=createCanvas(1500,930),g=board.getContext("2d");
g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(s,x,y,n=17){g.font="bold "+n+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(s,x,y);}
label("GRIMBORN / Ведьма — одно настоящее проклятие, выпуск из руки",18,30,22);
label("Исходные 160px позы и 96px сгусток не изменены. Убраны ложный летящий треугольник и лишние осколки.",18,56);
function scene(a,x,y,w=230,dy=0){
 const cv=a.nativeGame,r=a.run,sz=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),halfH=dy?92:52,x0=Math.max(0,cx-88),y0=Math.max(0,cy-halfH),sw=Math.min(r("W")-x0,176),sh=Math.min(r("H")-y0,dy?120:104);
 g.drawImage(cv,x0*sz,y0*sy,sw*sz,sh*sy,x,y,w,w*sh/sw);
}
const cases=[[1,0,1,"Вправо"],[-1,0,3,"Влево"],[0,-1,2,"Вверх"],[0,1,0,"Вниз"]];
let comparisons=0,visuals=0,hits=0,converged=0,launches=0;
function paired(code){for(const a of [old,app])a.run(code);A.equal(old.run("hexSnap()"),app.run("hexSnap()"));comparisons++;}
function capture(){
 actual=[];for(const z of [old,app])z.run("render()");A.equal(app.run("hexSnap()"),old.run("hexSnap()"),"renderer is read-only");
 return actual.slice();
}
function verifyDraws(evo){
 const shots=JSON.parse(app.run("JSON.stringify(shots.map(b=>({x:X(b.x),y:Y(b.y)-12,offset:WeaponVisuals.primaryShotOffset(b),kind:b.kind,life:b.life})))"));
 const arr=actual.slice();A.equal(arr.length,shots.length,"one approved spell per actual shot");
 const nativeW=app.nativeGame.width/app.run("W"),nativeH=app.nativeGame.height/app.run("H"),wanted=hash(app.run(`WeaponArtV2.projectileAsset("hex",${evo})`));
 for(let j=0;j<arr.length;j++){const row=arr[j],b=shots[j];
  A.equal(row.hash,wanted);A.equal(row.alpha,1);
  A(Math.abs(row.x-(b.x+(b.offset?.x||0))*nativeW)<.05&&Math.abs(row.y-(b.y+(b.offset?.y||0))*nativeH)<.05,"actual native draw matches visual source and native trajectory");
 }visuals+=arr.length;return shots;
}
for(const [i,[dx,dy,dir,name]] of cases.entries())for(const [j,dt] of [.045,1/60].entries()){
 const evo=j===1;for(const a of [old,app])a.resetSeed();
 paired(`hexClean(${dx},${dy},${evo})`);
 A(app.run("hexCasts.length===1&&hexHits.length===0&&shots.length===1&&shots[0].x===p.x&&shots[0].y===p.y"),"identical native source");
 A.equal(app.run("WeaponVisuals.active"),0,"no additional imaginary spell cast");A(app.run("WeaponVisuals.witchPrimaryPose()"),"body duplicate disabled only on primary");
 A(old.run("WeaponVisuals.active")>0,"old cast overlay present");
 let k=0,flat=false,last=-Infinity;const proof=width===390&&!j&&(i===0||i===2);
 while(app.run("shots.length>0&&hexHits.length===0")&&k<100){
  const ds=app.run("Math.hypot(shots[0].x-p.x,shots[0].y-p.y)");
  const drawNow=k===0||k===1||k===2||!flat&&ds>=24||(proof&&k===4);
  if(drawNow){
   capture();const projected=verifyDraws(evo)[0],expected=app.run(`JSON.stringify(HeroMotion.castHand(6,${dir},0,false))`),at=JSON.parse(expected);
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
  paired(`hexTick(${dt})`);k++;
 }
 A(flat,"native spell converges well before this real target");A(app.run("hexHits.length===1&&enemies[0].hp<1000"),"actual impact");
 A(app.run("hexHits[0].x===enemies[0].x&&hexHits[0].y===enemies[0].y"),"same actual target");
 if(proof){const row=i===0?0:1,xx=12+5*246,yy=row===0?108:484;
  for(const [m,z] of [old,app].entries()){z.run("render()");label((m?"После":"До")+" · урон "+z.run("(1000-enemies[0].hp).toFixed(1)"),xx,yy+m*174,15);scene(z,xx,yy+18+m*174,230,dy);}
 }
 hits++;
}
// Real evolved fan (three native spells) and real dash release; all start
// at the same measured visible casting hand and retain every native shot/timer.
for(const [dx,dy,dir] of cases){
 for(const a of [old,app])a.resetSeed();
 paired(`hexClean(${dx},${dy},true,3,true)`);A(app.run("p.burst>0&&shots.length===3&&hexCasts.length===1"));
 capture();const v=verifyDraws(true),hand=JSON.parse(app.run(`JSON.stringify(HeroMotion.castHand(6,${dir},0,true))`));
 A(v.every(s=>s.offset?.x===hand.x&&s.offset?.y===hand.y+12),"real dash shot fan releases at the actual dash casting pose");
 for(let i=0;i<30&&app.run("hexHits.length===0");i++)paired("hexTick(.045)");
 A(app.run("hexHits.length>0&&enemies[0].hp<1000"));launches+=3;
}
// Point-blank hit during blend: actual collision position, then reset pool.
for(const a of [old,app])a.resetSeed();
paired("hexClean(1,0,false,1,false,15)");capture();verifyDraws(false);paired("hexTick(.045)");
A(app.run("hexHits.length===1&&enemies[0].hp<1000&&(!shots.length||WeaponVisuals.primaryShotOffset(shots[0])===null)"),"point blank accepted impact owns final rendered position");
paired("recycleExpired(shots,shotPool);enemies[0].x=p.x-75;enemies[0].hp=1000;p.cool=0;hexHits=[];updateWeapons(0);AnimationState.updateMovement()");
capture();const next=verifyDraws(false);A(next.length===1&&next[0].offset?.x===-11,"pooled projectile reattaches to new left-facing spell; no stale metadata");
// Only secondary fire cast must retain its old body and independent cast cue.
for(const a of [old,app])a.resetSeed();
paired("hexClean(1,0);hexHits=[];clearProjectiles();p.cool=999;p.fire=1;p.fireCD=0;updateWeapons(0);AnimationState.updateMovement()");
A(app.run('shots.length===1&&shots[0].kind==="fire"&&!WeaponVisuals.witchPrimaryPose()&&WeaponVisuals.active===1'),"secondary fire retains its existing independent presentation");
A.equal(app.run("WeaponVisuals.active"),old.run("WeaponVisuals.active")-1,"only the prior primary cue was removed");
// Separate true-hex splash with one nearby and one out-of-radius enemy.
for(const a of [old,app])a.resetSeed();
paired('hexClean(1,0);enemies.push({...enemies[0],x:75,y:15},{...enemies[0],x:75,y:60});');
for(let i=0;i<60&&app.run("!hexHits.length");i++)paired("hexTick(1/60)");
A(app.run("hexSpreads.length===1&&hexSpreads[0].origin.x===75&&hexSpreads[0].origin.y===0&&hexSpreads[0].radius===weaponRadius(p.hexRadius||30)"),"native splash event/actual footprint retained");
A(app.run("hexDamage.length===2&&enemies[0].hp===970&&enemies[1].hp===989.5&&enemies[2].hp===1000"),"actual direct and splash damage with outsider excluded");
A(app.run("p.classTrait.id===6&&p.classTrait.impact===2"),"two actual unique curse marks preserved");
A.equal(app.run("WeaponVisuals.active"),3,"direct impact, actual splash and nearby impact all retained");
while(app.run("anim<.50"))paired("hexTick(1/60)");
capture();A.equal(old.run("WeaponVisuals.active"),app.run("WeaponVisuals.active"),"old imaginary projectile expired; all real impact cues remain");
A.equal(hash(app.nativeGame),hash(old.nativeGame),"actual native full screen identical once the false cast has expired; retained splash and impact art");
if(width===390){
 const sheet=createCanvas(850,420),g2=sheet.getContext("2d");g2.fillStyle="#20232a";g2.fillRect(0,0,sheet.width,sheet.height);g2.font="bold 20px sans-serif";g2.fillStyle="#e9ddc9";g2.fillText("Ведьма: настоящее проклятие и распространение на соседнюю цель",14,24);
 for(const [j,z] of [old,app].entries()){const xx=14+j*414,cv=z.nativeGame,r=z.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),x0=cx-25,y0=cy-55,sw=122,sh=120;g2.font="bold 16px sans-serif";g2.fillText(j?"После":"До",xx,48);g2.drawImage(cv,x0*sx,y0*sy,sw*sx,sh*sy,xx,57,398,326);}
 g2.font="bold 16px sans-serif";g2.fillText("Урон 30 / 10,5 / 0. Две настоящие метки класса. Кадр совпадает попиксельно.",14,406);fs.writeFileSync("/tmp/gb-witch-splash.png",sheet.toBuffer("image/png"));
}
label("Вправо / обычное заклинание",18,85,19);
label("Вверх / обычное заклинание",18,455,19);
label("Тот же урон, дальность, скорость полёта и источник в симуляции. Только визуальный выпуск из руки.",18,865,17);
label("Подтверждённые заклинания: "+launches+" выпусков; "+hits+" одиночных попаданий; "+comparisons+" точных пар состояний.",18,891,17);
if(width===390)fs.writeFileSync(process.argv[3]||"/tmp/gb-witch-release.png",board.toBuffer("image/png"));
console.log("PASS",view.join("x"),comparisons,"exact paired authoritative snapshots,",launches,"actual anchored spell releases,",visuals,"native weapon draws,",hits,"exact individual impacts,",converged,"convergences before hit; all 4 cardinal dash fans and point-blank/pool reuse unchanged; original source hashes exact.");
