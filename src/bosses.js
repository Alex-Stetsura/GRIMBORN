// GRIMBORN | bosses
function startMorbiusEncounter(){
 if(morbiusFight||morbiusEncounterDone)return;morbiusFight=true;enemies=[];clearProjectiles();poisonPools=[];boss=null;
 const buildPower=1+Math.max(0,p.lv-1)*.035+Math.max(0,p.fire+p.bolt+p.blades+p.multi-4)*.07+(p.spear+p.poison+p.ice+p.gust+p.dragon)*.04+(p.evoFire?.12:0)+(p.evoBolt?.12:0)+(p.evoBlades?.12:0)+(p.evoMulti?.12:0);
 const base=(1900+p.damage*46+p.max*3.2)*diff[level][1]*buildPower;const e={x:morbiusPoint.x+38,y:morbiusPoint.y,hp:base,max:base,type:7,big:true,morbiusBoss:true,bossKind:"morbius",phase:1,speed:p.speed*.92+18,damage:(18+p.max*.025+p.damage*.08)*diff[level][2],dead:false,hit:0,bladeCD:0,mAttackCD:1.4,mWarn:0,mAnim:0,mPattern:0,mMove:0};
 enemies.push(e);boss=e;spawnCD=999;soundtrack.setMode("boss");toast("☠ МОРБИУС ПРОСНУЛСЯ · ДУЭЛЬ НАЧАЛАСЬ");
}
function updateMorbiusBoss(e,dt,n){
 const nextPhase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;if(nextPhase!==e.phase){e.phase=nextPhase;e.mAttackCD=.65;e.mWarn=0;e.mMove=0;toast(nextPhase===2?"МОРБИУС · ВТОРАЯ КРОВЬ":"МОРБИУС · ИСТИННЫЙ ОБЛИК");particle(e.x,e.y,nextPhase===3?"#ff3159":"#a94b92",35);}
 const dx=p.x-e.x,dy=p.y-e.y,angle=Math.atan2(dy,dx);e.mAnim=Math.max(0,(e.mAnim||0)-dt);e.mAttackCD-=dt;
 if(e.mWarn>0){e.mWarn-=dt;if(e.mWarn<=0){e.mWarn=0;e.mAnim=.48;
  if(e.mPattern===0){e.mMove=.28;if(dist(e,p)<58)takeDamage((e.phase===3?38:27)*diff[level][2]);particle(e.x,e.y,"#d92e59",24);}
  else if(e.mPattern===1){for(let i=-1;i<=1;i++){const a=angle+i*.24;addEnemyShot({x:e.x,y:e.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,life:2.5,damage:(e.phase===3?17:12)*diff[level][2]});}}
  else{if(dist(e,p)<145){takeDamage((e.phase===3?35:25)*diff[level][2]);p.x-=Math.cos(angle)*45;p.y-=Math.sin(angle)*45;}particle(p.x,p.y,"#a82a50",28);}
  e.mAttackCD=e.phase===1?2.45:e.phase===2?1.85:1.35;
 }}else if(e.mAttackCD<=0){e.mPattern=e.phase===1?Math.floor(Math.random()*2):Math.floor(Math.random()*3);e.mWarn=e.phase===3?.48:.72;if(e.mPattern===0)e.mDashAngle=angle;}
 if(e.mMove>0){const speed=e.phase===3?e.speed*3.4:e.speed*2.7;e.x+=Math.cos(e.mDashAngle)*speed*dt;e.y+=Math.sin(e.mDashAngle)*speed*dt;e.mMove=Math.max(0,e.mMove-dt);if(dist(e,p)<28){takeDamage((e.phase===3?34:24)*diff[level][2]);e.mMove=0;}}
 else{const gap=e.phase===1?82:e.phase===2?105:125;if(n>gap){e.x+=dx/(n||1)*e.speed*dt;e.y+=dy/(n||1)*e.speed*dt;}else if(n<gap-18){e.x-=dx/(n||1)*e.speed*.55*dt;e.y-=dy/(n||1)*e.speed*.55*dt;}}
}
function updateMartyrBoss(e,dt,n){
 e.attackAnim=Math.max(0,(e.attackAnim||0)-dt);
 e.lunge=Math.max(0,(e.lunge||0)-dt);
 e.attack-=dt;
if(e.attack<=0&&!e.warn){
 e.specialType=(Math.floor(Math.random()*3)+1);
 e.warn=1.15;
 e.attack=4.7;
 e.attackAnim=0;
 if(e.specialType===1){
  e.tx=p.x;e.ty=p.y;
 }else if(e.specialType===2){
  e.specialAngle=Math.atan2(p.y-e.y,p.x-e.x);
  e.tx=e.x+Math.cos(e.specialAngle)*255;
  e.ty=e.y+Math.sin(e.specialAngle)*255;
 }else{
  e.tx=e.x;e.ty=e.y;
 }
}
if(e.warn>0){
 e.warn-=dt;
 if(e.warn<=0){
  e.warn=0;e.attackAnim=.42;e.lunge=.16;
  if(e.specialType===1){
   if(Math.hypot(p.x-e.tx,p.y-e.ty)<58)takeDamage(32*diff[level][2]);
   particle(e.tx,e.ty,"#fc4949",32);
  }else if(e.specialType===2){
   const dx=p.x-e.x,dy=p.y-e.y;
   const along=dx*Math.cos(e.specialAngle)+dy*Math.sin(e.specialAngle);
   const across=Math.abs(-dx*Math.sin(e.specialAngle)+dy*Math.cos(e.specialAngle));
   if(along>0&&along<255&&across<24)takeDamage(29*diff[level][2]);
   particle(e.x+Math.cos(e.specialAngle)*125,e.y+Math.sin(e.specialAngle)*125,"#ff694f",24);
  }else{
   if(Math.hypot(p.x-e.x,p.y-e.y)<112)takeDamage(25*diff[level][2]);
   particle(e.x,e.y,"#ff594e",38);
  }
 }
}
 }
function updateMorbiusWithBounds(e,dt,n){
 updateMorbiusBoss(e,dt,n);const bx=e.x-morbiusPoint.x,by=e.y-morbiusPoint.y,bd=Math.hypot(bx,by)||1,limit=morbiusArenaRadius-35;
 if(bd>limit){e.x=morbiusPoint.x+bx/bd*limit;e.y=morbiusPoint.y+by/bd*limit;}
}
const BossTypes=(()=>{
 const defs=new Map([["martyr",updateMartyrBoss],["morbius",updateMorbiusWithBounds]]);
 return Object.freeze({
  register(id,update){if(defs.has(id)||typeof update!=="function")throw Error("Invalid boss: "+id);defs.set(id,update);},
  update(e,dt,n){const fn=defs.get(e.bossKind||(e.morbiusBoss?"morbius":"martyr"));if(fn)fn(e,dt,n);}
 });
})();
