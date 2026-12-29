/* Native real Guardian spawn and current player movement. Controlled positions
   probe reachable arena geometry; no claim of an ordinary full run here. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),app=load(path.resolve(__dirname,"..")),r=app.run;
r(`let qaG,qaAr,qaHurt=0;
GameEvents.on("player:hurt",q=>{if(q.kind==="boss-special"&&q.sourceTitle===qaG?.bossTitle)qaHurt++});
function setup(x,y){
 main();map=0;hero=5;level=0;save.challengeHeroes[5]=true;startNormalRun(false);
 p.need=p.cool=1e9;p.hp=p.max=5000;p.crit=0;p.speed=70;p.inv=0;
 encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;enemies=[];
 Object.assign(p,LocationGeometry.free(0,x,y,12));
 time=1799.99;update(.04);qaG=guardianRun.enemy;qaAr=GuardianArena.snapshot();enemies=[qaG];qaHurt=0;
}
function legal(x,y){return Math.hypot(x-qaAr.x,y-qaAr.y)<=qaAr.radius-13&&!LocationGeometry.blocked(0,x,y,12);}
function geo(){return JSON.stringify(qaG.specialZones.map(({fired,...q})=>q));}
function pointIn(q){if(q.shape==="disc")return{x:q.x,y:q.y};if(q.shape==="strip")return{x:q.x+Math.cos(q.a)*q.len*.5,y:q.y+Math.sin(q.a)*q.len*.5};return{x:q.x+Math.cos(q.a)*(q.r-q.w*.5),y:q.y+Math.sin(q.a)*(q.r-q.w*.5)};}
function bossTick(dt){time+=dt;anim+=dt;BossTypes.update(qaG,dt,dist(p,qaG));}
function prep(phase,serial=1){qaG.phase=phase;qaG.hp=qaG.max*[.9,.55,.25][phase-1];qaG.warn=0;qaG.specialActive=0;qaG.forestSiege=null;qaG.guardianAttackSerial=serial;qaG.attack=0;beginGuardianWarning(qaG);}
function walkTo(at,dt){
 let dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);
 mx=n>1?dx/n*Math.min(1,n/(p.speed*dt)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*dt)):0;keys={};updatePlayer(dt);
}
function lock(dt){while(qaG.warn>0&&qaG.forestSiege&&!qaG.forestSiege.locked)bossTick(dt);}
`);
let plans=0,fallback=0,actualEscape=0,damaged=0,tracking=0,outer=0,phaseCounts={};
for(const hz of [22,60]){
 const dt=1/hz;
 // Four natural terrain origins, including stream/bridge cell edges.
 for(const [x,y] of [[0,0],[410,420],[860,940],[-500,-400]]){
  r(`setup(${x},${y})`);A(r('qaG?.finalGuardian&&qaAr.active&&qaAr.radius===470'));
  for(const phase of [1,2,3])for(const rad of [0,220,440])for(let i=0;i<8;i++){
   const a=i*Math.PI/4;r(`var at={x:qaAr.x+Math.cos(${a})*${rad},y:qaAr.y+Math.sin(${a})*${rad}};`);
   if(!r('legal(at.x,at.y)'))continue;
   r(`Object.assign(p,at);prep(${phase});`);
   if(!r('!!qaG.forestSiege')){fallback++;continue;}
   plans++;phaseCounts[phase]=(phaseCounts[phase]||0)+1;
   A(r('qaG.specialZones.some(q=>insideBossZone(q,p.x,p.y))'),'valid new threat at original current target');
   A(r('legal(qaG.forestSiege.safe.x,qaG.forestSiege.safe.y)&&!LocationGeometry.firstBlock(0,p.x,p.y,qaG.forestSiege.safe.x-p.x,qaG.forestSiege.safe.y-p.y,12)'));
   if(phase>=2)A(r(`qaG.specialZones.find(q=>q.forestBeat==="belt").w===470-${phase===2?365:330}`));
   r(`lock(${dt});var fixed=geo();var safe={...qaG.forestSiege.safe};var base=qaHurt;p.inv=0;`);
   // Real current engine movement, not an instant relocation. No dash.
   r(`while(qaG.warn>0){walkTo(safe,${dt});bossTick(${dt});if(geo()!==fixed)throw Error("post-lock homing");}while(qaG.specialActive>0){walkTo(safe,${dt});bossTick(${dt});if(geo()!==fixed)throw Error("active homing");}`);
   A(r('!qaG.specialHit&&qaHurt===base'),`ordinary walk escape ${phase} ${rad} ${i} ${hz}`);actualEscape++;
   A(r('dist(p,safe)<2&&dist(p,qaAr)<=qaAr.radius-12+1e-6'));
  }
  // Verified live move changes the preview before lock, then keeps it.
  for(const phase of [1,2,3]){
   r(`p.x=qaAr.x;p.y=qaAr.y;prep(${phase});var first=geo();var goal=null;for(let i=0;i<16&&!goal;i++){const a=i*Math.PI/8,x=p.x+Math.cos(a)*25,y=p.y+Math.sin(a)*25;if(legal(x,y)&&!LocationGeometry.firstBlock(0,p.x,p.y,x-p.x,y-p.y,12))goal={x,y};}if(!goal)throw Error("no legal small move");`);
   if(!r('!!qaG.forestSiege'))continue;
   r(`for(let i=0;i<4;i++){walkTo(goal,${dt});bossTick(${dt});}`);
   A(r('geo()!==first&&qaG.forestSiege'),"live preview follows player");tracking++;
   r(`lock(${dt});var fixed=geo();`);A(r('qaG.forestSiege?.locked'));
   // Standing within the genuinely active legal first disc/outer belt
   // accepts only the native damage event for this cast.
   r(`var z=qaG.specialZones.find(q=>legal(pointIn(q).x,pointIn(q).y));if(!z)throw Error("no legal hit probe");Object.assign(p,pointIn(z));var base=qaHurt;p.inv=0;
   while(qaG.warn>0){bossTick(${dt});if(geo()!==fixed)throw Error("post-lock changed");}while(qaG.specialActive>0){const next=Math.min(qaG.specialDuration,qaG.specialElapsed+${dt});const active=qaG.specialZones.find(q=>q.t<=next&&q.t+q.d>=qaG.specialElapsed&&legal(pointIn(q).x,pointIn(q).y));if(active)Object.assign(p,pointIn(active));p.inv=0;bossTick(${dt});if(geo()!==fixed)throw Error("active changed");}`);
   A(r('qaG.specialHit&&qaHurt===base+1'));damaged++;
  }
  // True outer pressure starts even when the guardian is too far for
  // its conventional 365-unit attack threshold; no new teleport.
  for(const serial of [0,1]){r(`var edge=null;for(let i=0;i<16&&!edge;i++){let b=i*Math.PI/8,x=qaAr.x+Math.cos(b)*440,y=qaAr.y+Math.sin(b)*440;if(legal(x,y))edge={x,y};}Object.assign(p,edge);Object.assign(qaG,LocationGeometry.free(0,qaAr.x-(edge.x-qaAr.x)*.5,qaAr.y-(edge.y-qaAr.y)*.5,24));qaG.phase=2;qaG.hp=qaG.max*.55;qaG.guardianAttackSerial=${serial};qaG.warn=0;qaG.specialActive=0;qaG.attack=0;var oldPos=[qaG.x,qaG.y];BossTypes.update(qaG,${dt},dist(p,qaG));`);
  if(r('qaG.forestSiege')){A(r('dist(p,qaG)>365&&qaG.x===oldPos[0]&&qaG.y===oldPos[1]'));outer++;}}
 }
}
A(plans>=180);A(actualEscape===plans);A(damaged>=20);A(tracking>=20);A(outer===16);
console.log(JSON.stringify({plans,fallback,actualEscape,damaged,tracking,outer,phaseCounts,realWalkNoDash:true,unchangedGeometryAfterLock:true,oneDamagePerCast:true},null,2));
