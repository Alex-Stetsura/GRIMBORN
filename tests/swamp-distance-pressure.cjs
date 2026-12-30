/* Native Swamp Guardian spawn, real player movement and live mob pursuit. Controlled positions
   probe reachable arena geometry; no claim of an ordinary full run here. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),app=load(path.resolve(__dirname,"..")),r=app.run;
r(`let qaG,qaAr,qaHurt=0;
GameEvents.on("player:hurt",q=>{if(q.kind==="boss-special"&&q.sourceTitle===qaG?.bossTitle)qaHurt++});
function setup(x,y){
 main();map=3;hero=5;level=0;save.challengeHeroes[5]=true;startNormalRun(false);
 p.need=p.cool=1e9;p.hp=p.max=5000;p.crit=0;p.speed=70;p.inv=0;p.nightSlowUntil=2000;
 encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;enemies=[];
 Object.assign(p,LocationGeometry.free(3,x,y,12));
 time=1799.99;update(.04);qaG=guardianRun.enemy;qaAr=GuardianArena.snapshot();enemies=[qaG];qaHurt=0;
}
function legal(x,y){return Math.hypot(x-qaAr.x,y-qaAr.y)<=qaAr.radius-13&&!LocationGeometry.blocked(3,x,y,12);}
function geo(){return JSON.stringify(qaG.specialZones.map(({fired,...q})=>q));}
function pointIn(q){if(q.shape==="disc")return{x:q.x,y:q.y};if(q.shape==="strip")return{x:q.x+Math.cos(q.a)*q.len*.5,y:q.y+Math.sin(q.a)*q.len*.5};return{x:q.x+Math.cos(q.a)*(q.r-q.w*.5),y:q.y+Math.sin(q.a)*(q.r-q.w*.5)};}
function bossTick(dt){time+=dt;anim+=dt;BossTypes.update(qaG,dt,dist(p,qaG));}
function prep(phase,serial=1){qaG.phase=phase;qaG.hp=qaG.max*[.9,.55,.25][phase-1];qaG.warn=0;qaG.specialActive=0;qaG.swampPressure=null;qaG.guardianAttackSerial=serial;qaG.attack=0;beginGuardianWarning(qaG);}
function walkTo(at,dt){
 let dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);
 mx=n>1?dx/n*Math.min(1,n/(p.speed*nightSlowFactor()*CursedVows.movement()*dt)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*nightSlowFactor()*CursedVows.movement()*dt)):0;keys={};updatePlayer(dt);
}
function lock(dt){while(qaG.warn>0&&qaG.swampPressure&&!qaG.swampPressure.locked)bossTick(dt);}
`);

let plans=0,escaped=0,damaged=0,tracked=0,far=0,close=0,dense=0,rowHits=0,cancelled=0;
for(const hz of [22,60]){
 const dt=1/hz;
 for(const [x,y] of [[0,0],[410,420],[860,940],[-500,-400]]){
  r(`setup(${x},${y});Object.assign(qaG,LocationGeometry.free(3,qaAr.x,qaAr.y,24));`);
  for(const phase of [2,3])for(const rad of [225,280,400])for(let i=0;i<8;i++){
   const a=i*Math.PI/4;r(`var at={x:qaG.x+Math.cos(${a})*${rad},y:qaG.y+Math.sin(${a})*${rad}};`);
   if(!r('legal(at.x,at.y)'))continue;
   r(`Object.assign(p,at,{dx:Math.cos(${a}),dy:Math.sin(${a})});prep(${phase});`);
   if(!r('qaG.swampPressure')){cancelled++;continue;}
   plans++;
   A(r('qaG.specialZones.length===2&&qaG.specialZones[0].mudBeat===0&&qaG.specialZones[1].mudBeat===1'));
   A(r('qaG.specialZones[0].x===p.x&&qaG.specialZones[0].y===p.y'));
   A(r('qaG.specialDamage===qaG.guardianProfile.damage*(1+(qaG.phase-1)*.12)'));
   r(`lock(${dt});var fixed=geo();var safe={...qaG.swampPressure.safe};var base=qaHurt;p.inv=0;`);
   r(`while(qaG.warn>0){walkTo(safe,${dt});bossTick(${dt});if(geo()!==fixed)throw Error("lock drift");}while(qaG.specialActive>0){walkTo(safe,${dt});bossTick(${dt});if(geo()!==fixed)throw Error("impact drift");}`);
   A(r('!qaG.specialHit&&qaHurt===base&&dist(p,safe)<2'),`walk escape ${phase} ${rad} ${i} ${hz}`);escaped++;
   if(i%2===0){
    r(`Object.assign(p,at,{dx:Math.cos(${a}),dy:Math.sin(${a})});prep(${phase});lock(${dt});var fixed=geo();var base=qaHurt;p.inv=0;while(qaG.warn>0){bossTick(${dt});if(geo()!==fixed)throw Error("lock drift");}while(qaG.specialActive>0){p.inv=0;bossTick(${dt});}`);
    A(r('qaG.specialHit&&qaHurt===base+1'),r('JSON.stringify({hit:qaG.specialHit,qaHurt,base,hp:p.hp,kind:qaG.specialKind,at,p:[p.x,p.y],z:qaG.specialZones})'));damaged++;
   }
  }
  for(const phase of [2,3]){
   r(`var options=[];for(let i=0;i<32;i++){const a=i*Math.PI/16,x=qaG.x+Math.cos(a)*225,y=qaG.y+Math.sin(a)*225;if(legal(x,y))options.push({x,y,a});}var ok=null;for(const z of options){Object.assign(p,z,{dx:Math.cos(z.a),dy:Math.sin(z.a)});prep(${phase});if(qaG.swampPressure){ok=z;break;}}`);
   if(!r('!!ok'))continue;
   r(`var initial=geo();var goal={x:p.x+Math.cos(ok.a)*20,y:p.y+Math.sin(ok.a)*20};for(let i=0;i<4;i++){walkTo(goal,${dt});bossTick(${dt});}`);
   if(r('qaG.swampPressure&&geo()!==initial')){tracked++;r(`lock(${dt});var fixed=geo();var safe={...qaG.swampPressure.safe};while(qaG.warn>0){walkTo(safe,${dt});bossTick(${dt});if(geo()!==fixed)throw Error("lock drift");}while(qaG.specialActive>0){walkTo(safe,${dt});bossTick(${dt});}`);A(r('!qaG.specialHit'));}
   r(`var outer=null;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=qaG.x+Math.cos(a)*400,y=qaG.y+Math.sin(a)*400;if(legal(x,y)){Object.assign(p,{x,y,dx:Math.cos(a),dy:Math.sin(a)});if(SwampPatriarch.pressurePlan(qaG,p,1,a)){outer={x,y};break;}}}if(outer){qaG.phase=${phase};qaG.hp=qaG.max*(${phase}===2?.55:.25);qaG.warn=qaG.specialActive=0;qaG.attack=0;BossTypes.update(qaG,${dt},dist(p,qaG));}`);
   if(r('outer')){A(r('qaG.swampPressure&&dist(qaG,p)>365'));far++;}

   // Running blindly down the committed route can take the delayed row;
   // that row is not cosmetic. Find an uninterrupted native straight path.
   r(`var straight=null;for(let i=0;i<32&&!straight;i++){const a=i*Math.PI/16,x=qaG.x+Math.cos(a)*225,y=qaG.y+Math.sin(a)*225;if(!legal(x,y))continue;Object.assign(p,{x,y,dx:Math.cos(a),dy:Math.sin(a)});const q=SwampPatriarch.pressurePlan(qaG,p,1,a),row=q?.zones[1];if(row&&Math.abs(row.a-a)<.01&&!LocationGeometry.firstBlock(3,x,y,Math.cos(a)*140,Math.sin(a)*140,12))straight={x,y,a};}if(straight){Object.assign(p,straight,{dx:Math.cos(straight.a),dy:Math.sin(straight.a)});prep(${phase});lock(${dt});var base=qaHurt,past=0;p.inv=0;var row=qaG.specialZones[1],goal={x:row.x+Math.cos(row.a)*row.len*.5,y:row.y+Math.sin(row.a)*row.len*.5};while(qaG.warn>0||qaG.specialActive>0){walkTo(goal,${dt});bossTick(${dt});if(qaG.specialHit&&past===0)past=qaG.specialElapsed;}}`);
   if(r('straight')){A(r('qaG.specialHit&&qaHurt===base+1&&past>=row.t-1e-6'));rowHits++;}
   // Close dive untouched, both phases.
   r(`var near=null;for(let i=0;i<32&&!near;i++){const a=i*Math.PI/16,x=qaG.x+Math.cos(a)*105,y=qaG.y+Math.sin(a)*105;if(legal(x,y))near={x,y};}if(near){Object.assign(p,near);prep(${phase},0);}`);
   if(r('near&&qaG.swampDive')){A(r('qaG.specialKind==="guardianSwampDive"&&qaG.swampDive.len<=166&&qaG.specialZones.length===1'));close++;}
  }
  // Real engine mobs with live pursuit and native contact; no dash or boss teleport.
  r(`qaG.phase=3;qaG.hp=qaG.max*.25;var target=null;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=qaG.x+Math.cos(a)*225,y=qaG.y+Math.sin(a)*225;if(legal(x,y)){Object.assign(p,{x,y,dx:Math.cos(a),dy:Math.sin(a)});if(SwampPatriarch.pressurePlan(qaG,p,1,a)){target={x,y};break;}}}if(target){enemies=[qaG];for(let i=0;i<24;i++)spawn(false,21+i%2);for(let i=1;i<enemies.length;i++){const a=i*Math.PI/12;Object.assign(enemies[i],LocationGeometry.free(3,p.x+Math.cos(a)*(72+i%4*10),p.y+Math.sin(a)*(72+i%4*10),13));}prep(3);}`);
  if(r('target&&qaG.swampPressure')){
   r(`while(qaG.warn>0&&qaG.swampPressure&&!qaG.swampPressure.locked){time+=${dt};updateEnemies(${dt});}if(qaG.swampPressure){var safe={...qaG.swampPressure.safe};var fixed=geo();while(qaG.warn>0||qaG.specialActive>0){walkTo(safe,${dt});time+=${dt};updateEnemies(${dt});if(geo()!==fixed)throw Error("dense drift");}}`);
   if(r('qaG.swampPressure')){A(r('!qaG.specialHit&&enemies.length>=20&&dist(p,safe)<2'));dense++;}
  }
 }
}
A(plans>50&&plans===escaped&&damaged>10&&tracked>5&&far>5&&close>5&&dense>1&&rowHits>5);
console.log(JSON.stringify({plans,escaped,damaged,tracked,far,close,dense,rowHits,cancelled,realWalk:true,lockedGeometry:true},null,2));
