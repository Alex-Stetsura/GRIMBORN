/* Pair the actual hammer simulation with a baseline, and verify physical
   model count, locked radius and impact-layer semantics via recording canvas. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(root),old=baseline&&load(baseline);
const setup=(app,evo,rank,area,wall,graphics,particles)=>{
 app.resetSeed();
 app.run(`main();hero=2;map=${wall?4:0};level=0;start();gameSettings.graphics="${graphics}";gameSettings.particles=${particles};p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p.hammer=${rank};p.hammerCD=0;p.areaRank=${area};p.curseArea=1.07;if(${evo}){p.hammer=5;p.giantRank=3;evolveRunWeapon("hammer");}
 var radius=weaponRadius((47+p.hammer*6)*(isWeaponEvolved("hammer")?1.14:1)),tx=55,ty=0;
 var dumm=(x,y)=>({type:0,x,y,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0});
 if(${wall}){var block=LocationGeometry.cell(4,1,0).blocks.find(o=>o.kind==="fortWall");tx=block.x+block.w/2;ty=block.y+block.h+10;Object.assign(p,{x:tx,y:ty+30});}
 var target=dumm(tx,ty),edge=dumm(tx+radius-.04,ty),outside=dumm(tx+radius+.04,ty),echo=dumm(tx+radius*1.35-.04,ty),outEcho=dumm(tx+radius*1.35+.04,ty),shadow=${wall}?dumm(tx,block.y-6):dumm(tx,ty-radius-.1);
 enemies=[target,edge,outside,echo,outEcho,shadow]; time=5;anim=5;var casts=[],damageEvents=[],rngCalls=0;
 if(typeof installedHammerTrace==="undefined"){var installedHammerTrace=true;GameEvents.on("weapon:cast",v=>{if(v.kind==="hammer")casts.push({at:time,r:v.radius,origin:v.origin,target:v.target,a:v.angle,evo:v.evolution})});GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="hammer")damageEvents.push({at:time,damage:v.appliedDamage,x:v.enemy.x,y:v.enemy.y})});var originalRandom=Math.random;Math.random=()=>{rngCalls++;return originalRandom()}}
 `);
};
const trace=app=>app.run('JSON.stringify({time,anim,p,zone:weaponZones.map(z=>({...z})),casts,damageEvents,rngCalls,hp:enemies.map(e=>e.hp),fx,kills,gold,save})');
const commands=(app,expr)=>JSON.parse(app.capture(()=>app.run(expr)));
const imageCount=c=>c.filter(q=>q[0]==="drawImage").length;
const exactEllipse=(c,r)=>c.some(q=>q[0]==="ellipse"&&Math.abs(q[3]-r)<1e-6&&Math.abs(q[4]-r*.72)<1e-6);
let configs=0,frames=0;
for(const wall of [false,true])for(const evo of [false,true])for(const rank of evo?[5]:[1,3,5])for(const area of [0,4])for(const steps of [[1/60],[1/22],[.019,.044,.027,.039,.011]])for(const graphics of ["high","low"])for(const particles of [false,true]){
 for(const app of [a,old].filter(Boolean))setup(app,evo,rank,area,wall,graphics,particles);
 const r=a.run,radius=r('radius');
 if(wall)assert(r('LocationGeometry.firstBlock(map,tx,ty,shadow.x-tx,shadow.y-ty,0)!==null&&dist(target,shadow)<=radius'));
 let first=-1,second=-1,seenWarning=false,seenEcho=false;
 // Full original weapon update, rather than fabricating any VFX event.
 for(let f=0;f<60;f++){
  const dt=steps[f%steps.length],step='time+='+dt+';anim+='+dt+';updateWeapons('+dt+')';
  for(const app of [a,old].filter(Boolean))app.run(step);
  if(old){assert.equal(trace(a),trace(old),"native combat event or state changed");frames++;}
  const phase=r('weaponZones[0]?.kind||"none"'),hit=r('damageEvents.length'),numCasts=r('casts.length');
  const pending=commands(a,'drawRunWeaponZones()'),impact=commands(a,'WeaponVisuals.drawHammer()');
  // Drawing itself must not consume RNG or alter simulation. Asset cache is
  // intentionally not part of game state.
  const before=trace(a);r('drawRunWeaponZones();WeaponVisuals.drawHammer();WeaponVisuals.draw()');assert.equal(trace(a),before);
  if(phase==="hammer"){
   seenWarning=true;assert.equal(hit,0);assert.equal(numCasts,1);assert.equal(imageCount(pending),1,"must draw only the armed hammer");assert.equal(imageCount(impact),0);
   assert(exactEllipse(pending,radius),"locked exact native radius");
  }
  if(hit>0&&first===-1){
   first=f;assert(r('target.hp<target.max&&edge.hp<edge.max&&outside.hp===outside.max&&echo.hp===echo.max&&outEcho.hp===outEcho.max'));
   assert.equal(numCasts,2);
   assert.equal(imageCount(impact),1,"one model at actual initial contact even if particles disabled");
   assert(exactEllipse(impact,radius),"full real radius visible at contact");
   assert(wall?r('shadow.hp<shadow.max'):r('shadow.hp===shadow.max'),"native cover semantics unchanged");
  }
  if(phase==="hammerShock"){
   seenEcho=true;assert.equal(imageCount(pending),0,"the second pressure warning must not spawn another hammer");
   assert(exactEllipse(pending,radius*1.35),"second radius is the actual evolved zone size");
  }
  if(evo&&numCasts===3&&second===-1){
   second=f;assert(first!==-1&&second>first);assert(r('outside.hp<outside.max&&echo.hp<echo.max&&outEcho.hp===outEcho.max'));
   assert.equal(imageCount(impact),0,"the evolved pressure strike must never spawn a second model");
   assert(exactEllipse(impact,radius*1.35),"actual second radius visible at real hit");
  }
  if(first!==-1&&(!evo||second!==-1)&&f>Math.max(first,second)+3)break;
 }
 assert(seenWarning&&first!==-1);
 assert.equal(seenEcho,evo);assert.equal(second!==-1,evo);
 assert(r('casts.filter(v=>v.target===null).length')===(evo?2:1));
 configs++;
}
console.log("PASS",configs,"actual native cast configurations,",frames,"paired exact simulation frames; varied dt/area/cover/rank/particle settings, one contact model and no second evolved fall");
