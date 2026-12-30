const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),baseline=path.resolve(process.argv[2]||"");
if(!process.argv[2])throw Error("exact pre-change source checkout required");
const h=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
let comparisons=0,renderPairs=0,crowds=0,bounds=0,cacheChecks=0,maxPaintCalls=0,phaseChecks=0;
for(const hz of [22,60])for(const view of [[390,844],[844,390]]){
 const dt=1/hz,old=load(baseline,view),fresh=load(root,view),apps=[old,fresh];
 for(let m=0;m<8;m++){
  for(const a of apps){a.resetSeed();a.run(`main();hero=2;map=${m};level=0;save.campaign.unlocked[${m}]=true;start();gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=20000;p.crit=0;p.x=p.y=0;enemies=[];spawnCD=nextBoss=9999;time=1800;anim=1800;mx=my=0;var qaG=spawnFinalGuardian();if(!qaG)throw Error('real final spawn failed');var qaA=GuardianArena.snapshot();var qaN=36;
   for(let i=0;i<qaN;i++){spawn();const e=enemies[enemies.length-1],t=i*Math.PI*2/qaN;Object.assign(e,LocationGeometry.free(map,qaA.x+Math.cos(t)*260,qaA.y+Math.sin(t)*260,12));}
   Object.assign(p,LocationGeometry.free(map,qaA.x+390,qaA.y,12));Object.assign(qaG,LocationGeometry.free(map,p.x-112,p.y+45,24),{attack:1.0,phase:2,hp:qaG.max*.55});var qaState=()=>JSON.stringify({p,enemies,ar:GuardianArena.snapshot(),arenaGeo:LocationGeometry.query(map,qaA.x-600,qaA.y-600,qaA.x+600,qaA.y+600),time,gold,kills,state,save});`);}
  function same(){A.equal(old.run("qaState()"),fresh.run("qaState()"),"unchanged native state map "+m+" "+hz+" "+view.join("x"));comparisons++;}
  same();
  // Actual native counter-check: render never touches hero or geometry.
  for(const a of apps){const state=a.run("qaState()");a.run("render()");A.equal(a.run("qaState()"),state);}
  same();renderPairs++;
  const pre=fresh.run("LocationVisuals.cacheSize()");fresh.run("lights.length=0;FinalArenaVisuals.ground(qaA)");
  A(fresh.run("lights.length<=4&&FinalArenaVisuals.stageCacheSize()<=8&&LocationVisuals.stageCacheSize()<=24&&ArenaStageArt.cacheSize()<=7"));A.equal(fresh.run("LocationVisuals.cacheSize()"),pre);
  const calls=JSON.parse(fresh.capture(()=>fresh.run("lights.length=0;FinalArenaVisuals.ground(qaA);FinalArenaVisuals.overlay(qaA)")));
  maxPaintCalls=Math.max(maxPaintCalls,calls.length);A(calls.length<2800);A(calls.filter(z=>z[0]==="ellipse").every(z=>z.length===8));cacheChecks++;
  // Continuous outward controls run into the existing physical radius and
  // obstacles at identical positions. Live crowd and actual guardian attack
  // timers are stepped through both frame rates. Change phase mid-window.
  for(let i=0;i<Math.ceil(5/dt);i++){
   const phase=i<Math.ceil(2/dt)?2:3;
   for(const a of apps)a.run(`mx=1;my=0;keys={};if(qaG.phase!==${phase})qaG.hp=qaG.max*.25;anim+=${dt};update(${dt});`);
   same();
   if(i%Math.ceil(.4/dt)===0){for(const a of apps)a.run("render()");same();renderPairs++;}
  }
  A(fresh.run("dist(p,qaA)<=qaA.radius-12+1e-6&&p.hp>0"));bounds++;
  A(fresh.run("qaG.phase===3&&qaG.warn>=0&&qaG.hp>0"));phaseChecks++;
  A(fresh.run("enemies.length>=25&&enemies.some(e=>!e.big&&!e.dead)"));crowds++;
 }
}
console.log("PASS "+JSON.stringify({comparisons,renderPairs,crowds,bounds,cacheChecks,maxPaintCalls,phaseChecks,actualHz:[22,60],viewports:[[390,844],[844,390]]}));
