// Cave-only creatures, with explicit locked warnings and bounded world hazards.
const CaveEnemyRules=Object.freeze({
 13:{kind:"rock",name:"Каменный голем-метатель",stats:[62,43,9],range:200,warn:1.04,cool:4.5},
 14:{kind:"dive",name:"Пещерная горгулья",stats:[41,64,8],range:155,warn:.88,cool:4.2},
 15:{kind:"web",name:"Пещерный паук",stats:[33,58,7],range:145,warn:.83,cool:4.8},
 16:{kind:"hunt",name:"Слепой охотник",stats:[42,60,9],range:180,warn:.94,cool:4.3},
 17:{kind:"beam",name:"Кристальный страж",stats:[55,42,10],range:220,warn:1.12,cool:5.2},
 18:{kind:"spore",name:"Грибной заразитель",stats:[48,42,7],range:130,warn:1.0,cool:5.6},
 20:{kind:"heal",name:"Грибной шаман-целитель",stats:[52,44,6],range:140,warn:1.15,cool:6.0}
});
const CaveHazards=[];
let caveSporeCD=0,caveNoiseUntil=0,caveNoiseX=0,caveNoiseY=0;
function resetCaveHazards(){CaveHazards.length=0;caveSporeCD=0;caveNoiseUntil=0;caveNoiseX=0;caveNoiseY=0;if(p)p.caveWebUntil=0;}
GameEvents.on("run:beforeStart",resetCaveHazards);
GameEvents.on("boss:spawn",e=>{if(e.morbiusBoss)resetCaveHazards();});
function caveNoise(){if(map!==1||morbiusFight)return;caveNoiseUntil=time+.42;caveNoiseX=p.x;caveNoiseY=p.y;}
GameEvents.on("weapon:cast",caveNoise);GameEvents.on("player:dash",caveNoise);
function caveMobType(roll,elapsed){
 if(elapsed>=420){if(roll<.025)return 20;roll=(roll-.025)/.975;}
 // Keep the initial cave familiar; introduce one new behavior at a time.
 const unlocked=[13,14,15,16,17,18].filter((_,i)=>elapsed>=[40,75,110,155,205,255][i]);
 const newShare=Math.min(.70,unlocked.length*.13);
 if(!unlocked.length||roll>=newShare)return (roll-newShare)/(1-newShare)<.5?8:9;
 return unlocked[Math.min(unlocked.length-1,Math.floor(roll/newShare*unlocked.length))];
}
function capCaveSpawn(type){
 if(type===20)return enemies.some(e=>!e.dead&&e.type===20)?8:20;
 // Combined ranged and persistent-control roles share a finite population
 // budget, replacing a rejected slot with the original cave frontline.
 const ranged=type===13||type===17,control=type===15||type===18;
 if(!ranged&&!control)return type;
 let total=0,count=0;
 for(const e of enemies){if(e.dead||e.big)continue;total++;if(ranged?(e.type===13||e.type===17):(e.type===15||e.type===18))count++;}
 const cap=Math.min(6+level*2,Math.max(1,Math.floor((total+1)*(ranged?.14:.16))));
 return count>=cap?(type%2?8:9):type;
}
function caveMovementNoise(){return Math.hypot(mx||0,my||0)>.05||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight||p.burst>0;}
// The blind Hunter may listen to current footsteps or to a recent actual
// weapon/dash event, never to the silent current position by itself.
function caveHeardPoint(){return caveMovementNoise()?{x:p.x,y:p.y}:time<caveNoiseUntil?{x:caveNoiseX,y:caveNoiseY}:null;}
function caveSlowFactor(){return map===1&&time<(p.caveWebUntil||0)&&!(p.burst>0)?.70:1;}
function cavePointSegment(x,y,a,b,c,d){const dx=c-a,dy=d-b,len=dx*dx+dy*dy;const t=clamp(((x-a)*dx+(y-b)*dy)/(len||1),0,1);return Math.hypot(x-a-dx*t,y-b-dy*t);}
// Use the true swept-box impact point, not the slightly recessed safety
// endpoint. At a corner, recessing by different distances can select the
// opposite wall normal for the marked ray and the physical stone.
function caveRockReflectX(hit,x,y,dx,dy,radius){
 const o=hit.o,ix=x+dx*hit.t,iy=y+dy*hit.t;
 const ex=Math.min(Math.abs(ix-o.x+radius),Math.abs(ix-o.x-o.w-radius)),ey=Math.min(Math.abs(iy-o.y+radius),Math.abs(iy-o.y-o.h-radius));
 // Numerical ties use the same deterministic Y-axis normal in both paths.
 return ex+1e-7<ey;
}
function caveRaySegments(x,y,angle,length=240,width=8,collisionRadius=0){
 const out=[];let dx=Math.cos(angle),dy=Math.sin(angle),left=length;
 for(let i=0;i<2&&left>1;i++){
  const hit=LocationGeometry.firstBlock(map,x,y,dx*left,dy*left,collisionRadius),step=hit?Math.max(0,hit.t*left-.05):left;
  const tx=x+dx*step,ty=y+dy*step;out.push({x,y,tx,ty,width});left-=step;
  if(!hit)break;
  const o=hit.o,ex=Math.min(Math.abs(tx-o.x+collisionRadius),Math.abs(tx-o.x-o.w-collisionRadius)),ey=Math.min(Math.abs(ty-o.y+collisionRadius),Math.abs(ty-o.y-o.h-collisionRadius));
  // Only the physical ricocheting stone needs this correction. The
  // beam already uses the same analytic ray for marking and instant damage.
  if(collisionRadius>0?caveRockReflectX(hit,x,y,dx*(left+step),dy*(left+step),collisionRadius):ex<ey)dx=-dx;else dy=-dy;
  x=tx+dx*.2;y=ty+dy*.2;left-=.2;
 }
 return out;
}
function caveAim(e,d,target){
 e.caveOX=e.x;e.caveOY=e.y;e.caveAimX=target.x;e.caveAimY=target.y;
 e.caveTX=target.x;e.caveTY=target.y;e.caveAngle=Math.atan2(target.y-e.y,target.x-e.x);
 e.caveRadius=d.kind==="web"?30:d.kind==="spore"?32:d.kind==="rock"?14:d.kind==="beam"?8:15;
 if(d.kind==="beam"||d.kind==="rock"){e.caveRays=d.kind==="rock"?caveRaySegments(e.x,e.y,e.caveAngle,128*2.55,14,10):caveRaySegments(e.x,e.y,e.caveAngle);const q=e.caveRays.at(-1);e.caveTX=q.tx;e.caveTY=q.ty;}
 else if(d.kind==="dive"||d.kind==="hunt"){
  const len=Math.min(d.kind==="dive"?155:145,Math.hypot(target.x-e.x,target.y-e.y)+12);
  e.caveTX=e.x+Math.cos(e.caveAngle)*len;e.caveTY=e.y+Math.sin(e.caveAngle)*len;
  if(d.kind==="hunt"){const hit=LocationGeometry.firstBlock(map,e.x,e.y,e.caveTX-e.x,e.caveTY-e.y,11);if(hit){const t=Math.max(0,hit.t-.002);e.caveTX=e.x+(e.caveTX-e.x)*t;e.caveTY=e.y+(e.caveTY-e.y)*t;}}
 }
 e.attackTX=e.caveTX;e.attackTY=e.caveTY;
}
function caveWarn(e,d,target){
 e.caveKind=d.kind;e.caveWarn=e.caveWarnMax=d.warn;caveAim(e,d,target);
 e.attackKind="cave-"+d.kind+"-warn";e.attackAnim=d.warn;GameEvents.emit("enemy:attack",e);
}
function caveAimReachable(e,d,target){
 // Ray and ricochet species intentionally use physical wall geometry;
 // flying dive already crosses terrain. Ground area spells require sight.
 return OrdinaryAim.reachable(e,target,d.range,!["rock","beam","dive","hunt"].includes(d.kind));
}
function caveAddHazard(q){if(CaveHazards.length>=28)CaveHazards.shift();CaveHazards.push(q);}
function caveCast(e,d){
 e.caveWarn=0;e.caveCD=d.cool;e.attackKind="cave-"+d.kind;e.attackAnim=.44;GameEvents.emit("enemy:attack",e);
 const damage=e.damage*(d.kind==="rock"?1.2:d.kind==="beam"?1.15:1);
 if(d.kind==="rock"){
  caveAddHazard({kind:"rock",x:e.caveOX,y:e.caveOY,radius:10,life:2.55,maxLife:2.55,vx:Math.cos(e.caveAngle)*128,vy:Math.sin(e.caveAngle)*128,bounces:1,damage});
 }else if(d.kind==="web"||d.kind==="spore"){
  const life=d.kind==="web"?3.7:3.3;
  caveAddHazard({kind:d.kind,x:e.caveTX,y:e.caveTY,radius:e.caveRadius,life,maxLife:life,damage:d.kind==="spore"?damage*.65:0});
 }else if(d.kind==="beam"){
  if(e.caveRays.some(q=>cavePointSegment(p.x,p.y,q.x,q.y,q.tx,q.ty)<q.width))takeDamage(damage,{sourceType:17,x:e.caveOX,y:e.caveOY,kind:"cave-beam"});
 }else{
  e.caveDashLength=Math.hypot(e.caveTX-e.caveOX,e.caveTY-e.caveOY);e.caveDashSpeed=e.speed*(d.kind==="dive"?2.9:2.65);
  e.caveDash=e.caveDashLength/e.caveDashSpeed;e.caveDashHit=false;
 }
}
function caveDashStep(e,dt,d){
 const step=Math.min(dt,e.caveDash)*e.caveDashSpeed,ox=e.x,oy=e.y,dx=Math.cos(e.caveAngle)*step,dy=Math.sin(e.caveAngle)*step;
 if(d.kind==="dive"){e.x+=dx;e.y+=dy;}else LocationGeometry.move(map,e,dx,dy,11);
 const vx=e.x-ox,vy=e.y-oy,at=clamp(((p.x-ox)*vx+(p.y-oy)*vy)/(vx*vx+vy*vy||1),0,1),hx=ox+vx*at,hy=oy+vy*at;
 if(!e.caveDashHit&&Math.hypot(p.x-hx,p.y-hy)<15&&(d.kind!=="hunt"||!LocationGeometry.firstBlock(map,hx,hy,p.x-hx,p.y-hy,0))){e.caveDashHit=true;takeDamage(e.damage*1.35,{sourceType:e.type,x:ox,y:oy,kind:"cave-"+d.kind});}
 e.caveDash=Math.max(0,e.caveDash-dt);
}
function moveCaveEnemy(e,dt,n,vx,vy){
 const d=CaveEnemyRules[e.type];if(!d||e.big||map!==1){localMove(e,dt,n,vx,vy);return;}
 e.caveKind=d.kind;
 if(e.caveDash>0){caveDashStep(e,dt,d);return;}
 if(e.caveWarn>0){
  // Early listening updates only on actual ongoing noise. Quiet movement
  // is never read by the blind Hunter; the final .48 s are a fixed lane.
  if(d.kind==="hunt"){
   const listening=OrdinaryAim.tracking(e.caveWarn-dt),heard=listening?caveHeardPoint():null;
   const moved=Math.hypot(e.x-e.caveOX,e.y-e.caveOY)>1.5;
   // If a committed caster is displaced, abandon its old ground lane.
   if((moved&&!heard)||(heard&&!caveAimReachable(e,d,heard))){e.caveWarn=0;e.attackAnim=0;e.caveCD=OrdinaryAim.retry;return;}
   if(heard&&(heard.x!==e.caveAimX||heard.y!==e.caveAimY||moved))caveAim(e,d,heard);
  }else if(OrdinaryAim.tracking(e.caveWarn)){
   if(!caveAimReachable(e,d,p)){e.caveWarn=0;e.attackAnim=0;e.caveCD=OrdinaryAim.retry;return;}
   if(e.caveAimX!==p.x||e.caveAimY!==p.y||e.caveOX!==e.x||e.caveOY!==e.y)caveAim(e,d,p);
  }
  e.caveWarn=Math.max(0,e.caveWarn-dt);if(e.caveWarn===0)caveCast(e,d);return;
 }
 e.caveCD=Math.max(0,(e.caveCD??(1.7+(e.shootCD||1.5)))-dt);
 const heard=d.kind==="hunt"?caveHeardPoint():p,noisy=!!heard,reach=d.kind==="hunt"?(heard?dist(e,heard):Infinity):n;
 if(e.caveCD<=0&&reach<d.range&&reach>22&&noisy&&caveAimReachable(e,d,heard)&&enemies.reduce((count,m)=>count+(!m.dead&&m.type===e.type&&(m.caveWarn>0||m.caveDash>0)?1:0),0)<2){
  caveWarn(e,d,heard);return;
 }
 if(d.kind==="dive"){
  // Irregular individual flight tacks (deterministic per spawn, never an
  // extra random call or speed increase). Dives remain fairly telegraphed.
  if(e.caveFlightNext===undefined){
   e.caveFlightSeed=hash(e.x*.13+(e.flankLane||0)*3,e.y*.17);e.caveFlightSerial=0;e.caveFlightSide=(e.flankLane||0)%2?1:-1;
   e.caveFlightNext=time+.36+.24*e.caveFlightSeed;
  }else if(time>=e.caveFlightNext){
   e.caveFlightSerial++;e.caveFlightSide*=-1;
   e.caveFlightNext=time+.36+.67*hash(e.caveFlightSeed*973+e.caveFlightSerial*17,e.caveFlightSerial+7);
  }
  const tangent=.68+.46*hash(e.caveFlightSeed*119+e.caveFlightSerial*23,3),side=e.caveFlightSide,radial=n>100?1:n<64?-.55:.14;
  const dx=vx*radial-vy*side*tangent,dy=vy*radial+vx*side*tangent,len=Math.hypot(dx,dy)||1;e.x+=dx/len*e.speed*dt;e.y+=dy/len*e.speed*dt;
 }else if(d.kind==="rock"||d.kind==="beam"){
  const gap=d.kind==="rock"?105:135,radial=n>gap?1:n<gap-28?-.62:0;
  e.x+=vx*e.speed*dt*radial;e.y+=vy*e.speed*dt*radial;
 }else if(d.kind==="hunt"&&!noisy){
  // Quiet players are not tracked magically. Search the last audible point.
  const dx=(e.caveTX??e.x)-e.x,dy=(e.caveTY??e.y)-e.y,len=Math.hypot(dx,dy);
  if(len>12){e.x+=dx/len*e.speed*dt*.65;e.y+=dy/len*e.speed*dt*.65;}
 }else localMove(e,dt,n,vx,vy);
}
function updateCaveHazards(dt){
 if(map!==1||morbiusFight){resetCaveHazards();return;}
 caveSporeCD=Math.max(0,caveSporeCD-dt);
 let write=0,spore=null;
 for(const q of CaveHazards){
  q.life-=dt;if(q.life<=0)continue;
  if(q.kind==="rock"){
   const ox=q.x,oy=q.y,dx=q.vx*dt,dy=q.vy*dt,hit=LocationGeometry.firstBlock(map,ox,oy,dx,dy,q.radius);
   if(hit){const f=Math.max(0,hit.t-.001);q.x+=dx*f;q.y+=dy*f;if(q.bounces<=0)q.life=0;else{q.bounces--;if(caveRockReflectX(hit,ox,oy,dx,dy,q.radius))q.vx=-q.vx;else q.vy=-q.vy;}}
   else{q.x+=dx;q.y+=dy;}
   if(cavePointSegment(p.x,p.y,ox,oy,q.x,q.y)<q.radius+4){takeDamage(q.damage,{sourceType:13,x:q.x,y:q.y,kind:"cave-rock"});q.life=0;}
  }else if(dist(p,q)<q.radius&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)){
   if(q.kind==="web")p.caveWebUntil=Math.max(p.caveWebUntil||0,time+.38);
   else if(!spore||q.damage>spore.damage)spore=q;
  }
  if(q.life>0)CaveHazards[write++]=q;
 }
 CaveHazards.length=write;
 if(spore&&caveSporeCD<=0&&p.inv<=0){caveSporeCD=.65;takeDamage(spore.damage,{sourceType:18,x:spore.x,y:spore.y,kind:"cave-spore"});}
}
// Single rare support unit, full restoration with finite charges. The
// target-wide limit is shared across successive shamans so replacing a
// healer cannot keep one enemy alive indefinitely. A shaman also has a
// finite lifetime budget; canceled channels do not consume either charge.
const CaveHealRules=Object.freeze({perTarget:2,perShaman:6,lock:5,cancelCD:2.2});
function caveHealCharges(e){return Math.max(0,CaveHealRules.perShaman-(e.caveHealsUsed||0));}
function caveHealTargetCharges(ally){return Math.max(0,CaveHealRules.perTarget-(ally.caveFullHeals||0));}
// Channel locks ally identity, not location; actual movement/LOS/range,
// freeze and death still interrupt the ritual.
function caveHealEligible(e,ally,range=140){
 return caveHealCharges(e)>0&&ally&&caveHealTargetCharges(ally)>0&&ally!==e&&!ally.dead&&!ally.big&&ally.type!==20&&!ally.encounterId&&
  (ally.type===8||ally.type===9||ally.type>=13&&ally.type<=18)&&
  ally.hp>0&&ally.hp<ally.max*.85&&time>=(ally.caveHealLockUntil||0)&&
  dist(e,ally)<=range&&!LocationGeometry.firstBlock(map,e.x,e.y,ally.x-e.x,ally.y-e.y,0);
}
function caveHealTarget(e,range=140){
 let best=null,ratio=Infinity;
 for(const ally of enemies)if(caveHealEligible(e,ally,range)){
  const q=ally.hp/ally.max;if(q<ratio){best=ally;ratio=q;}
 }
 return best;
}
function caveHealCancel(e){
 e.caveHealWarn=0;e.caveHealTarget=null;e.attackAnim=0;e.caveHealCD=CaveHealRules.cancelCD;
}
GameEvents.on("enemy:death",dead=>{
 if(dead.type===20&&dead.caveHealWarn>0)caveHealCancel(dead);
 for(const healer of enemies)if(healer.type===20&&healer.caveHealTarget===dead&&healer.caveHealWarn>0)caveHealCancel(healer);
});
function tickCaveHealer(e,dt){
 if(e.dead||e.big||map!==1||morbiusFight)return;
 e.caveKind="heal";e.caveHealCD=Math.max(0,(e.caveHealCD??2.5)-dt);
 e.caveHealFX=Math.max(0,(e.caveHealFX||0)-dt);
 if(e.caveHealWarn>0){
  const ally=e.caveHealTarget;
  if(e.frozen>0||!enemies.includes(ally)||!caveHealEligible(e,ally)){caveHealCancel(e);return;}
  e.caveHealTX=ally.x;e.caveHealTY=ally.y;
  e.caveHealWarn=Math.max(0,e.caveHealWarn-dt);
  if(e.caveHealWarn===0){
   const amount=ally.max-ally.hp;
   if(!(amount>0)){caveHealCancel(e);return;}
   // Actual full restoration, once per surviving eligible target up to the
   // two-per-target / six-per-caster budget. No fractional HP drift or over-heal.
   ally.hp=ally.max;ally.caveFullHeals=(ally.caveFullHeals||0)+1;e.caveHealsUsed=(e.caveHealsUsed||0)+1;
   ally.caveHealLockUntil=time+CaveHealRules.lock;e.caveHealCD=CaveEnemyRules[20].cool;e.caveHealFX=.45;
   e.attackAnim=.45;e.attackKind="cave-heal";e.attackTX=ally.x;e.attackTY=ally.y;
   GameEvents.emit("enemy:attack",e);GameEvents.emit("enemy:heal",{source:e,enemy:e,target:ally,amount,x:ally.x,y:ally.y,full:true,remainingTarget:caveHealTargetCharges(ally),remainingSource:caveHealCharges(e)});
  }
 }else if(!e.caveHealFX)e.caveHealTarget=null;
}
function moveCaveHealer(e,dt,n,vx,vy){
 if(e.big||map!==1){localMove(e,dt,n,vx,vy);return;}
 e.caveKind="heal";
 if(e.caveHealWarn>0)return;
 if(!caveHealCharges(e)){localMove(e,dt,n,vx,vy);return;} // exhausted support is a normal vulnerable mob
 if((e.caveHealCD??2.5)<=0){
  const ally=caveHealTarget(e);
  if(ally){
   e.caveHealTarget=ally;e.caveHealTX=ally.x;e.caveHealTY=ally.y;e.caveHealWarn=e.caveHealWarnMax=1.15;
   e.attackAnim=1.15;e.attackKind="cave-heal-warn";e.attackTX=ally.x;e.attackTY=ally.y;GameEvents.emit("enemy:attack",e);return;
  }
 }
 // Stay behind the frontline and approach wounded allies, not the player.
 const ally=caveHealTarget(e,220);
 if(ally&&dist(e,ally)>108){const dx=ally.x-e.x,dy=ally.y-e.y,len=Math.hypot(dx,dy)||1;e.x+=dx/len*e.speed*dt;e.y+=dy/len*e.speed*dt;}
 else if(n<100){e.x-=vx*e.speed*dt*.8;e.y-=vy*e.speed*dt*.8;}
 else if(n>145){e.x+=vx*e.speed*dt*.65;e.y+=vy*e.speed*dt*.65;}
}
const CaveEarlyStats=Object.freeze({13:[40,8],14:[29,6.5],15:[24,5.5],16:[30,7],17:[38,8],18:[32,5.5],20:[42,5]});
for(const [id,d] of Object.entries(CaveEnemyRules))EnemyTypes.register(Number(id),{stats:t=>{const f=clamp(t/900,0,1),a=CaveEarlyStats[id];return [a[0]+(d.stats[0]-a[0])*f,d.stats[1],a[1]+(d.stats[2]-a[1])*f];},move:Number(id)===20?moveCaveHealer:moveCaveEnemy,tick:Number(id)===20?tickCaveHealer:undefined});
