/* Pair the authoritative native .30/.64 lantern simulation with the
   physical-only pulse. Original hit/cast/audio/analytics/state stay exact. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(root),old=baseline&&load(baseline),apps=[a,old].filter(Boolean);
const setup=(app,evo,rank,wall,graphics,particles,area)=>{
 app.resetSeed();
 app.run(`main();hero=2;map=${wall?4:0};level=0;start();gameSettings.graphics="${graphics}";gameSettings.particles=${particles};p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p.funeralLantern=${rank};p.funeralLanternCD=0;p.areaRank=${area};if(${evo}){p.funeralLantern=5;p.crowdGuard=3;if(!evolveRunWeapon("funeralLantern"))throw Error("evolution not legal");}
 var radius=weaponRadius((38+p.funeralLantern*4)*(${evo}?1.18:1)),blocked=null;
 if(${wall}){var block=LocationGeometry.cell(4,1,0).blocks.find(o=>o.kind==="fortWall");Object.assign(p,{x:block.x+block.w/2,y:block.y+block.h+10});}
 var dumm=(dx,dy,i,big=false)=>({i,type:0,x:p.x+dx,y:p.y+dy,hp:10000,max:10000,dead:false,big,speed:0,damage:0,inv:0,hit:0,attackAnim:0});
 var center=dumm(72,0,0),d1=dumm(75,10,1),d2=dumm(75,-12,2),d3=dumm(78,20,3),d4=dumm(81,-22,4),d5=dumm(90,14,5),d6=dumm(90,-15,6),d7=dumm(96,0,7),d8=dumm(100,5,8),edge=dumm(72+radius+.01,0,9),bigEdge=dumm(72+radius+7,2,10,true);enemies=[center,d1,d2,d3,d4,d5,d6,d7,d8,edge,bigEdge];
 if(${wall}){blocked=dumm(84,block.y-6-p.y,11);enemies.push(blocked);}
 // Exactly the same actual registered weapon fire, selected legal target.
 time=5;anim=5;var casts=[],visuals=[],hits=[],impacts=[],rngCalls=0,sounds=[];
 if(typeof lanternTraceInstalled==="undefined"){
  var lanternTraceInstalled=true,originalRnd=Math.random;
  Math.random=()=>{rngCalls++;return originalRnd();};
  GameEvents.on("weapon:cast",v=>{if(v.kind==="funeralLantern")casts.push(JSON.parse(JSON.stringify(v)));});
  GameEvents.on("weapon:impact",v=>{if(v.kind==="funeralLantern")impacts.push(JSON.parse(JSON.stringify(v)));});
  GameEvents.on("weapon:lanternVisual",v=>visuals.push({at:time,...v}));
  GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="funeralLantern")hits.push({at:time,i:v.enemy.i,damage:v.appliedDamage,x:v.enemy.x,y:v.enemy.y});});
  soundtrack.playSfx=(...args)=>sounds.push(args);
 }
 weaponDefinitions.get("funeralLantern").fire(center);
 `);
};
const trace=app=>app.run('JSON.stringify({time,anim,p,zones:weaponZones.map(z=>({...z})),casts,hits,impacts,sounds,rngCalls,enemies:enemies.map(e=>({i:e.i,hp:e.hp,x:e.x,y:e.y,dead:e.dead,type:e.type,ghostPhase:e.ghostPhase})),fx,kills,gold,save})');
const commands=(app,expr)=>JSON.parse(app.capture(()=>app.run(expr)));
const modelLayers=cmd=>cmd.filter(q=>q[0]==="drawImage"&&Math.abs(q.at(-2)-q.at(-1))<1e-8);
let configs=0,frames=0;
for(const wall of [false,true])for(const evo of [false,true])for(const rank of evo?[5]:[1,3,5])for(const steps of [[1/60],[1/22],[.019,.044,.027,.039,.011]])for(const graphics of ["high","low"])for(const particles of [false,true])for(const area of [0,4]){
 for(const app of apps)setup(app,evo,rank,wall,graphics,particles,area);
 const r=a.run,initial=r("JSON.stringify(weaponZones[0])");
 assert(r("casts.length===1&&visuals.length===0&&hits.length===0&&WeaponVisuals.active===0"));
 const placed=commands(a,"WeaponVisuals.drawLantern();drawRunWeaponZones();WeaponVisuals.draw()");
 assert.equal(modelLayers(placed).length,1,"one physical closed reliquary, no placement wave");
 if(old){assert.equal(trace(a),trace(old),"native placement changed");frames++;}
 let lastPulse=0,quiet=0;
 for(let f=0;f<220;f++){
  const dt=steps[f%steps.length];
  const move=f===12?'d1.x+=100;d2.y+=100;d3.type=1;d3.ghostPhase=.9;d4.dead=true;edge.x=center.x+radius*.8;':'';
  const step=move+'time+='+dt+';anim+='+dt+';mx=0;my=-1;updatePlayer('+dt+');updateWeaponZones('+dt+')';
  for(const app of apps)app.run(step);
  if(old){assert.equal(trace(a),trace(old),"native combat/cooldown/move/event changed");frames++;}
  const n=r("visuals.length");
  assert(r("casts.length===visuals.length+1&&visuals.every((v,i)=>{const a=casts[i+1];return a.origin.x===v.x&&a.origin.y===v.y&&a.radius===v.radius&&a.evolution===v.evolution})"));
  const state=trace(a),d=commands(a,"WeaponVisuals.drawLantern();drawRunWeaponZones();WeaponVisuals.draw()");
  assert.equal(trace(a),state,"draw mutated simulation");
  assert(r("WeaponVisuals.active<=1"),"bounded real pulse, no target glyphs");
  if(n>lastPulse){
   assert.equal(n,lastPulse+1);
   const v=JSON.parse(r("JSON.stringify(visuals.at(-1))"));assert.equal(v.radius,JSON.parse(initial).radius);assert.equal(v.final,n===(evo?5:4));
   assert.equal(modelLayers(d).filter(q=>q.at(-1)>=44).length,1,"one physical reliquary even on final closing pulse");
   assert(r("visuals.at(-1).hitOffsets.length===hits.filter(h=>h.at===visuals.at(-1).at&&h.damage>0).length"),"fissures only target actual accepted damage");
   assert(d.some(q=>q[0]==="lineTo"&&Math.abs(Math.hypot(q[1],q[2])-v.radius)<1e-7),"fissure touches exact native field boundary on hit tick");
   lastPulse=n;
  }else if(!r("WeaponVisuals.active"))quiet++;
  if(!r("weaponZones.length")&&r("WeaponVisuals.active===0")&&n){assert.equal(n,evo?5:4);assert(quiet>0);break;}
  if(f===219)assert.fail("lantern never expired");
 }
 configs++;
}
// Native real empty pulse still draws one wave; no hit or reward magically
// appears when a placed zone is empty. Ghost/cap/renderer fallbacks preserved.
for(const app of apps)setup(app,true,5,false,"high",false,0);
for(const app of apps)app.run("for(const e of enemies){e.x+=400;e.y+=400;}time+=.31;anim+=.31;updateWeaponZones(.31)");
assert(a.run("visuals.length===1&&casts.length===2&&hits.length===0&&impacts.length===0&&WeaponVisuals.active===1"));
if(old)assert.equal(trace(a),trace(old));
const empty=commands(a,"WeaponVisuals.drawLantern();drawRunWeaponZones();WeaponVisuals.draw()");assert(empty.some(q=>q[0]==="lineTo"&&Math.abs(Math.hypot(q[1],q[2])-a.run("radius"))<1e-7));assert(a.run("visuals[0].hitOffsets.length===0"));
console.log("PASS",configs,"actual native lantern configs,",frames,"paired exact simulation frames; original targets/ghosts/cap/cover/timing/area/RNG/casts/impacts/audio/HP, one real pulse and physical rooted model; empty wave still visible.");
