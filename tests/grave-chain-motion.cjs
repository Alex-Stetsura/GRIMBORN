/* Pair actual legacy simulation events and the visual-only immutable chain
   endpoints; exercise ranks, walls, movement, echo cancellation and low VFX. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(root),old=baseline&&load(baseline);
const setup=(app,evo,rank,wall,graphics,particles)=>{
 app.resetSeed();
 app.run(`main();hero=2;map=${wall?4:0};level=0;start();gameSettings.graphics="${graphics}";gameSettings.particles=${particles};p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p.graveChain=${rank};p.graveChainCD=0;if(${evo}){p.graveChain=5;p.closeOath=3;evolveRunWeapon("graveChain");}
 var radius=105+p.graveChain*5,blocked=null;
 if(${wall}){var block=LocationGeometry.cell(4,1,0).blocks.find(o=>o.kind==="fortWall");Object.assign(p,{x:block.x+block.w/2,y:block.y+block.h+10});}
 var dumm=(dx,dy,i)=>({i,type:0,x:p.x+dx,y:p.y+dy,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0});
 var d0=dumm(25,12,0),d1=dumm(47,20,1),d2=dumm(-45,20,2),d3=dumm(74,38,3),d4=dumm(-78,38,4),d5=dumm(91,45,5),out=dumm(radius+.04,0,6);
 enemies=[d0,d1,d2,d3,d4,d5,out];
 if(${wall}){blocked=dumm(0,block.y-6-p.y,7);enemies.push(blocked);}
 time=5;anim=5;var casts=[],visuals=[],damageEvents=[],rngCalls=0;
 if(typeof installedChainTrace==="undefined"){var installedChainTrace=true;GameEvents.on("weapon:cast",v=>{if(v.kind==="graveChain")casts.push({at:time,r:v.radius,origin:v.origin,target:v.target,a:v.angle,evo:v.evolution})});GameEvents.on("weapon:chainVisual",v=>visuals.push({at:time,origin:v.origin,target:v.target,evo:v.evolution,echo:v.echo}));GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="graveChain")damageEvents.push({at:time,damage:v.appliedDamage,x:v.enemy.x,y:v.enemy.y})});var originalRandom=Math.random;Math.random=()=>{rngCalls++;return originalRandom()}}
 `);
};
const trace=app=>app.run('JSON.stringify({time,anim,p,zones:weaponZones.map(z=>({...z,target:z.target?.i??null})),casts,damageEvents,rngCalls,enemies:enemies.map(e=>({i:e.i,hp:e.hp,x:e.x,y:e.y,dead:e.dead,slow:e.chainSlowUntil,type:e.type,ghostPhase:e.ghostPhase})),fx,kills,gold,save})');
const commands=(app,expr)=>JSON.parse(app.capture(()=>app.run(expr)));
const hooks=c=>c.filter(q=>q[0]==="drawImage"&&q.at(-2)>q.at(-1)*1.5);
const eventCheck=app=>app.run(`visuals.length===casts.length&&visuals.every((v,i)=>{const a=casts[i];return a.at===v.at&&a.origin.x===v.origin.x&&a.origin.y===v.origin.y&&a.target.x===v.target.x&&a.target.y===v.target.y&&a.evo===v.evo;})`);
let configs=0,frames=0;
for(const wall of [false,true])for(const evo of [false,true])for(const rank of evo?[5]:[1,3,5])for(const steps of [[1/60],[1/22],[.019,.044,.027,.039,.011]])for(const graphics of ["high","low"])for(const particles of [false,true]){
 for(const app of [a,old].filter(Boolean))setup(app,evo,rank,wall,graphics,particles);
 const r=a.run,radius=r('radius');
 if(wall)assert(r('LocationGeometry.firstBlock(map,p.x,p.y,blocked.x-p.x,blocked.y-p.y,0)!==null&&dist(p,blocked)<radius'));
 const initial='updateWeapons('+steps[0]+')';
 for(const app of [a,old].filter(Boolean))app.run(initial);
 if(old){assert.equal(trace(a),trace(old),"native combat event or state changed");frames++;}
 const n=r('casts.length');assert(n>0&&n<=r('2+Math.floor(p.graveChain/2)+(isWeaponEvolved("graveChain")?1:0)'));
 assert(r('out.hp===out.max&&(!blocked||blocked.hp===blocked.max)&&casts.every(v=>v.r<=radius)'));
 assert(r('visuals.every(v=>!v.echo)'));assert(eventCheck(a));
 const draw=commands(a,'WeaponVisuals.draw()'),first=hooks(draw);
 assert.equal(first.length,n,"one physical hook per actual accepted initial cast");
 // At age 0 the hook's rightmost tip is at the projected native target.
 const spans=JSON.parse(r('JSON.stringify(casts.map(v=>Math.hypot(X(v.target.x)-X(v.origin.x),Y(v.target.y)-Y(v.origin.y))))'));
 assert(first.every((q,i)=>Math.abs(q.at(-4)+q.at(-2)-spans[i])<1e-6),"hook tip is anchored at actual accepted target");
 const before=trace(a);r('WeaponVisuals.draw()');assert.equal(trace(a),before);
 // The player moves during the delay; the hook retracts without another
 // damage event, then later echo must use the caster's actual new position.
 let seenQuiet=false,echo=0;
 for(let f=1;f<80;f++){
  const dt=steps[f%steps.length],step='time+='+dt+';anim+='+dt+';mx=0;my=-1;updatePlayer('+dt+');updateWeapons('+dt+')';
  for(const app of [a,old].filter(Boolean))app.run(step);
  if(old){assert.equal(trace(a),trace(old),"native combat or movement changed");frames++;}
  const draws=commands(a,'WeaponVisuals.draw()'),modelCount=hooks(draws).length;
  echo=r('visuals.filter(v=>v.echo).length');assert(eventCheck(a));
  if(!echo&&r('time-5>.28')&&!seenQuiet){assert.equal(modelCount,0,"no lingering first hook across the native echo delay");seenQuiet=true;}
  if(echo){
   assert(seenQuiet);assert.equal(modelCount,echo,"one separate physical hook per actual earned echo, no stale first web");
   assert(r('visuals.filter(v=>v.echo).every(v=>v.origin.y!==visuals[0].origin.y||v.origin.x!==visuals[0].origin.x)'));
   break;
  }
  if(!evo&&seenQuiet)break;
 }
 assert.equal(!!echo,evo);assert(seenQuiet);
 configs++;
}
// Native echo eligibility remains exact: dead, phased or moved beyond
// radius targets do not produce a phantom echo/display; blockers retain
// their original initial path and echo behavior.
for(const app of [a,old].filter(Boolean))setup(app,true,5,false,"high",false);
for(const app of [a,old].filter(Boolean))app.run('updateWeapons(.01);d0.dead=true;d1.type=1;d1.ghostPhase=.9;d2.x=p.x+180;time+=.43;anim+=.43;updateWeaponZones(.43)');
assert(rSafe('visuals.filter(v=>v.echo).length===2&&casts.length===7'));
assert(eventCheck(a));if(old)assert.equal(trace(a),trace(old));
const damage=rSafe('damageEvents.filter(v=>v.at>5).length');assert.equal(damage,2);
assert.equal(hooks(commands(a,'WeaponVisuals.draw()')).length,2);
function rSafe(code){return a.run(code)}
console.log("PASS",configs,"actual native configurations,",frames,"paired exact simulation frames; original targets/cover/RNG/movement/echo, exact physical hook endpoints, no stale chain and no phantom echo.");
