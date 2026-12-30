// GRIMBORN | enemy-config
function ghostPhased(e){return !!e&&e.type===1&&!e.big&&(e.ghostPhase||0)>0;}
// The moving aim is a preparation, not a homing active attack. Reserve
// at least .435s for the final stationary warning even at 22Hz.
const OrdinaryAim=Object.freeze({
 lock:.48,
 tracking:left=>left>.48,
 reachable(e,target,range,cover=true){
  const dx=target.x-e.x,dy=target.y-e.y;
  return dx*dx+dy*dy<=range*range&&(!cover||!LocationGeometry.firstBlock(map,e.x,e.y,dx,dy,0));
 },
 retry:.45
});
const EnemyTypes = (()=>{
 const defs=new Map();
 const custom=[];
 const builtins=[ [27,25,8],[18,38,6],[46,33,12],[85,17,15],null,[58,14,7],[72,12,8] ];
 const bossNames=["КОСТЯНОЙ МАРШАЛ","ПРИЗРАЧНЫЙ АББАТ","ПЕПЕЛЬНЫЙ ПАЛАЧ","ПАДШИЙ МАРШАЛ","ЛЕСНОЙ МУЧЕНИК","БАГРОВЫЙ СТРЕЛОК","МАГ ПЕЧАТЕЙ"];
 builtins.forEach((v,i)=>defs.set(i,{stats:t=>v||[1200+t*2,22,24],boss:[0,1,2,3,5,6].includes(i),bossName:bossNames[i]}));
 defs.set(7,{stats:()=>[1900,18,18]});
 // Ghost hunting lunge: a special, limited and dodgeable movement, not an
 // increase to base speed or a multiplier from the player's speed/difficulty.
 const Pursuit=Object.freeze({warn:.68,duration:.52,length:230,cooldown:5.8,lead:.50,maxLead:48,rangeMin:95,rangeMax:265,maxActive:2});
 function movingPlayer(){return Math.hypot(mx,my)>.05||p.burst>0||keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS||keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown;}
 function pursuingCount(){return enemies.reduce((sum,o)=>sum+(!o.dead&&!o.big&&o.type===1&&(o.pursuitWarn>0||o.pursuitDash>0)?1:0),0);}
 // Ordinary ghosts visibly fade, pass through damage for .36s, then return.
 // The timer is independent of movement (including freezes) and never overlaps
 // the pursuit lunge. A staggered cooldown reuses the existing spawn roll.
 function tickGhostPhase(e,dt){
  if(e.big)return;
  if(e.ghostPhase>0){e.ghostPhase=Math.max(0,e.ghostPhase-dt);if(e.ghostPhase===0)e.ghostPhaseCD=4.0+(e.shootCD||1.5)*.8;return;}
  if(e.ghostPhaseWarn>0){e.ghostPhaseWarn=Math.max(0,e.ghostPhaseWarn-dt);if(e.ghostPhaseWarn===0){e.ghostPhase=.36;e.ghostPhaseCD=0;}return;}
  e.ghostPhaseCD=Math.max(0,(e.ghostPhaseCD??(2.2+(e.shootCD||1.5)*.9))-dt);
  if(e.ghostPhaseCD<=0&&!e.frozen&&!(e.pursuitWarn>0)&&!(e.pursuitDash>0))e.ghostPhaseWarn=.24;
 }
 function moveGhost(e,dt,n,vx,vy){
  if(e.big){if(n>24){e.x+=vx*e.speed*dt;e.y+=vy*e.speed*dt;}return;}
  if(e.pursuitDash>0){
   const elapsed=Math.min(Pursuit.duration,(e.pursuitElapsed||0)+dt);
   const fromX=e.x,fromY=e.y,f=elapsed/Pursuit.duration;
   const tx=e.pursuitOX+(e.pursuitTX-e.pursuitOX)*f,ty=e.pursuitOY+(e.pursuitTY-e.pursuitOY)*f;
   LocationGeometry.move(map,e,tx-e.x,ty-e.y,11);
   e.pursuitElapsed=elapsed;e.pursuitDash=Math.max(0,Pursuit.duration-elapsed);
   const dx=e.x-fromX,dy=e.y-fromY;
   const hitAt=clamp(((p.x-fromX)*dx+(p.y-fromY)*dy)/(dx*dx+dy*dy||1),0,1);
   if(!e.pursuitHit&&Math.hypot(p.x-fromX-dx*hitAt,p.y-fromY-dy*hitAt)<16){
    e.pursuitHit=true;
    takeDamage(e.damage*1.35,e);
   }
   if(e.pursuitDash<=0){
    e.pursuitCD=Pursuit.cooldown+(e.shootCD||1.5)*.8;
    e.attackAnim=.18;
   }
   return;
  }
  if(e.pursuitWarn>0){
   e.pursuitWarn=Math.max(0,e.pursuitWarn-dt);
   if(e.pursuitWarn<=0){
    e.pursuitDash=Pursuit.duration;e.pursuitElapsed=0;e.pursuitHit=false;
    e.attackAnim=Pursuit.duration;e.attackKind="pursuit";e.attackTX=e.pursuitTX;e.attackTY=e.pursuitTY;
    GameEvents.emit("enemy:attack",e);
   }
   return;
  }
  e.pursuitCD=Math.max(0,(e.pursuitCD??(2.2+(e.shootCD||1.5)))-dt);
  // Only trigger against a visibly fleeing target. The dash is aimed once and
  // has a fixed length; lead is clamped, so faster players still benefit.
  const away=vx*(p.dx||0)+vy*(p.dy||0);
  if(!ghostPhased(e)&&!(e.ghostPhaseWarn>0)&&e.pursuitCD<=0&&n>=Pursuit.rangeMin&&n<=Pursuit.rangeMax&&away>.35&&movingPlayer()&&pursuingCount()<Pursuit.maxActive){
   const lead=Math.min(Pursuit.maxLead,p.speed*Pursuit.lead);
   const angle=Math.atan2(p.y+(p.dy||0)*lead-e.y,p.x+(p.dx||0)*lead-e.x);
   e.pursuitAngle=angle;e.pursuitOX=e.x;e.pursuitOY=e.y;
   const vx=Math.cos(angle)*Pursuit.length,vy=Math.sin(angle)*Pursuit.length;
   const obstacle=LocationGeometry.firstBlock(map,e.x,e.y,vx,vy,11),travel=obstacle?Math.max(0,obstacle.t-.001):1;
   e.pursuitTX=e.x+vx*travel;e.pursuitTY=e.y+vy*travel;
   e.pursuitWarn=e.pursuitWarnMax=Pursuit.warn;
   e.attackAnim=Pursuit.warn;e.attackKind="pursuit-warning";e.attackTX=e.pursuitTX;e.attackTY=e.pursuitTY;
   GameEvents.emit("enemy:attack",e);
   return;
  }
  if(n>11)moveFlankingMelee(e,dt,n,vx,vy);
 }
 defs.get(1).move=moveGhost;
 defs.get(1).tick=tickGhostPhase;

 // Archers need individual firing lanes rather than a single glowing ball.
 // Repulsion is measured in projected screen units to account for isometric Y
 // compression. It is local and does not increase their fixed movement speed.
 function archerSpacing(e){
  let x=0,y=0;
  for(const other of enemies){
   if(other===e||other.dead||other.big||other.type!==5)continue;
   let dx=e.x-other.x,dy=e.y-other.y;
   let projected=Math.hypot(dx,dy*.72);
   if(projected>=34)continue;
   // Deterministic opposite directions for even perfectly overlapping spawns.
   if(projected<.001){dx=enemies.indexOf(e)<enemies.indexOf(other)?-1:1;dy=0;projected=1;}
   const world=Math.hypot(dx,dy)||1;
   const force=2.1*(1-projected/34);
   x+=dx/world*force;y+=dy/world*force;
  }
  return {x,y};
 }
 defs.get(5).move=(e,dt,n,vx,vy)=>{
  // Ranged bosses must expose themselves to melee between telegraphs. On
  // every difficulty, ranged bosses close to within the barbarian
  // melee reach; regular archers keep their original ranged behavior.
  const bp=balanceProfile(),close=e.big?bp.bossGap:245,retreat=e.big?bp.bossRetreat:155;
  const covered=!!LocationGeometry.projectileBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,1);
  if(e.big){
   // The Crimson Archer boss keeps its independently tuned movement.
   if(n>close){e.x+=vx*e.speed*dt;e.y+=vy*e.speed*dt;}
   else if(n<retreat){e.x-=vx*e.speed*.72*dt;e.y-=vy*e.speed*.72*dt;}
  }else{
   const radial=covered?.68:n>close?1:n<retreat?-.72:0;
   const spacing=archerSpacing(e),hasSpacing=Math.hypot(spacing.x,spacing.y)>.001;
   const dx=vx*radial*(hasSpacing?.55:1)+spacing.x,dy=vy*radial*(hasSpacing?.55:1)+spacing.y;
   const norm=Math.max(1,Math.hypot(dx,dy));
   e.x+=dx/norm*e.speed*dt;e.y+=dy/norm*e.speed*dt;
  }
  e.shootCD-=dt;
  if(e.shootWarn>0){
   // The basic arrow (ordinary or large archer) follows the visible target throughout
   // draw/release. The arrow remains a physical, non-homing projectile.
   {
    const dx=p.x-e.x,dy=p.y-e.y;
    if(dx*dx+dy*dy>=440*440||LocationGeometry.projectileBlock(map,e.x,e.y,dx,dy,1)){
     e.shootWarn=0;e.shootCD=OrdinaryAim.retry;return;
    }
    e.shotTX=p.x;e.shotTY=p.y;
   }
   e.shootWarn-=dt;
   if(e.shootWarn<=0){
    const dx=(e.shotTX??p.x)-e.x,dy=(e.shotTY??p.y)-e.y,len=Math.hypot(dx,dy)||1;
    addEnemyShot({x:e.x,y:e.y,vx:dx/len*142,vy:dy/len*142,life:3.1,damage:7*diff[level][2]*GuardianArena.damageFactor(e),sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:e.big,sourceX:e.x,sourceY:e.y,kind:"ranged"});
    e.shootCD=bp.arrowGap*(e.big?1:(e.archerCadence??1));e.attackAnim=.32;e.attackKind="ranged";e.attackTX=e.x+dx;e.attackTY=e.y+dy;GameEvents.emit("enemy:attack",e);
   }
  }else if(e.shootCD<=0&&n<440&&!covered){
   e.shootWarn=bp.arrowWarn;
   e.shotTX=p.x;e.shotTY=p.y;
  }
 };
 defs.get(6).move=(e,dt,n,vx,vy)=>{
  const bp=balanceProfile(),retreat=e.big?bp.guardRetreat:165,close=e.big?bp.bossGap:215;
  if(n<retreat){e.x-=vx*e.speed*.72*dt;e.y-=vy*e.speed*.72*dt;}
  else if(n>close){
   // The recurring Seal Mage has its own native boss speed. The .38
   // support-formation movement belongs only to ordinary shield casters.
   const factor=e.big&&e.bossKind==="martyr"&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge?1:.38;
   e.x+=vx*e.speed*factor*dt;e.y+=vy*e.speed*factor*dt;
  }
 };
 return Object.freeze({
  register(id,def){if(!Number.isInteger(id)||id<8||defs.has(id)||typeof def.stats!=="function")throw Error("Invalid enemy: "+id);const entry={...def};defs.set(id,entry);custom.push([id,entry]);},
  get(id){return defs.get(id);},
  bossPool(){return [...defs].filter(([,v])=>v.boss).map(([id])=>id);},
  chooseExtra(fallback,t){
   if(!custom.length)return fallback;
   const choices=custom.filter(([id,v])=>v.spawnChance>0&&t>=(v.minTime||0));
   if(!choices.length)return fallback;
   const roll=Math.random();let cumulative=0;
   for(const [id,v] of choices){cumulative+=v.spawnChance;if(roll<cumulative)return id;}
   return fallback;
  }
 });
})();
