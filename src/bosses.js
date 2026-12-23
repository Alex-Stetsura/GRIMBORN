// GRIMBORN | bosses
// Custom boss behavior remains registered independently; built-in recurring
// encounters follow a named archetype with its own three-phase attack set.
// Geometries are world-space and locked when the corresponding warning starts.
const RecurringBossProfiles=Object.freeze({
 0:{title:"КОСТЯНОЙ МАРШАЛ",color:"#e4d3a6",moves:[
  {type:1,name:"Костяной обвал",radius:49,damage:30,warn:1.28},
  {type:2,name:"Пронзающий хребет",radius:240,width:21,damage:30,warn:1.12},
  {type:5,name:"Костяной крест",radius:110,width:19,damage:32,warn:1.22}]},
 1:{title:"ПРИЗРАЧНЫЙ АББАТ",color:"#84e7ef",moves:[
  {type:3,name:"Обряд пустоты",radius:120,inner:61,damage:25,warn:1.28},
  {type:1,name:"Холод могилы",radius:54,damage:31,warn:1.22},
  {type:4,name:"Вой заблудших",radius:174,arc:.55,damage:30,warn:1.15}]},
 2:{title:"ПЕПЕЛЬНЫЙ ПАЛАЧ",color:"#ff6649",moves:[
  {type:4,name:"Горящая пасть",radius:148,arc:.65,damage:29,warn:1.18},
  {type:1,name:"Расплавленная печать",radius:55,damage:32,warn:1.27},
  {type:3,name:"Кольцо пекла",radius:138,inner:55,damage:30,warn:1.28}]},
 3:{title:"ПАДШИЙ МАРШАЛ",color:"#b2bfdf",moves:[
  {type:2,name:"Смертный выпад",radius:255,width:23,damage:29,warn:1.16},
  {type:4,name:"Тёмный замах",radius:126,arc:1.03,damage:31,warn:1.24},
  {type:5,name:"Чёрная клятва",radius:115,width:21,damage:32,warn:1.22}]},
 4:{title:"ЛЕСНОЙ МУЧЕНИК",color:"#dc735d",moves:[
  {type:1,name:"Кровавый знак",radius:53,damage:32,warn:1.25},
  {type:2,name:"Проклятый удар",radius:255,width:24,damage:29,warn:1.15},
  {type:3,name:"Огненное кольцо",radius:112,inner:50,damage:25,warn:1.25}]},
 5:{title:"БАГРОВЫЙ СТРЕЛОК",color:"#efa950",moves:[
  {type:2,name:"Кровавая стрела",radius:305,width:15,damage:27,warn:1.1},
  {type:5,name:"Перекрёстный обстрел",radius:125,width:17,damage:29,warn:1.20},
  {type:1,name:"Залп в землю",radius:56,damage:31,warn:1.25}]},
 6:{title:"МАГ ПЕЧАТЕЙ",color:"#b899ff",moves:[
  {type:3,name:"Разлом оберега",radius:125,inner:57,damage:25,warn:1.28},
  {type:5,name:"Рунные лучи",radius:118,width:18,damage:30,warn:1.25},
  {type:4,name:"Проклятие печати",radius:190,arc:.66,damage:31,warn:1.18}]}
});
function recurringProfile(e){return RecurringBossProfiles[e.type]||RecurringBossProfiles[4];}
function initRecurringBoss(e,wave){
 const profile=recurringProfile(e);
 e.wave=Math.max(1,wave||1);e.phase=1;e.bossTitle=profile.title;
 e.specialColor=profile.color;e.specialName="";e.warnMax=0;
 e.specialOX=e.x;e.specialOY=e.y;e.specialRadius=0;e.specialLength=0;
 e.specialWidth=0;e.specialInner=0;e.specialArc=0;e.specialDamage=0;e.attackAnim=0;
 e.bossMoveCycle=0;
}
function beginRecurringWarning(e){
 const profile=recurringProfile(e);
 // Each archetype has one signature move per health phase. On following
 // cycles of the six archetypes, rotate which move opens the encounter.
 const rotation=Math.floor((e.wave-1)/6)%3;
 const move=profile.moves[(e.phase-1+rotation)%3];
 const scale=1+Math.min(.15,(e.wave-1)*.025);
 e.specialType=move.type;e.specialName=move.name;e.specialColor=profile.color;
 e.specialOX=e.x;e.specialOY=e.y;
 e.specialRadius=move.radius*scale;e.specialLength=e.specialRadius;
 e.specialWidth=(move.width||0)*scale;e.specialInner=(move.inner||0)*scale;e.specialArc=move.arc||0;
 e.specialAngle=Math.atan2(p.y-e.y,p.x-e.x);
 if(move.type===1||move.type===5){e.tx=p.x;e.ty=p.y;}
 else if(move.type===2){e.tx=e.x+Math.cos(e.specialAngle)*e.specialRadius;e.ty=e.y+Math.sin(e.specialAngle)*e.specialRadius;}
 else{e.tx=e.x;e.ty=e.y;}
 e.specialDamage=move.damage*diff[level][2]*(1+Math.min(.2,(e.wave-1)*.02));
 // All attacks maintain a readable wind-up, even at low HP/later waves.
 e.warnMax=Math.max(1.05,move.warn-(e.phase-1)*.04);
 e.warn=e.warnMax;e.attackAnim=0;
 GameEvents.emit("boss:warn",e);
}
function insideBossSpecial(e,x,y){
 const dx=x-e.specialOX,dy=y-e.specialOY;
 const cx=x-e.tx,cy=y-e.ty;
 if(e.specialType===1)return cx*cx+cy*cy<e.specialRadius*e.specialRadius;
 if(e.specialType===2){
  const cos=Math.cos(e.specialAngle),sin=Math.sin(e.specialAngle);
  const along=dx*cos+dy*sin,across=-dx*sin+dy*cos;
  return along>0&&along<e.specialRadius&&Math.abs(across)<e.specialWidth;
 }
 if(e.specialType===3){
  const d2=cx*cx+cy*cy;
  return d2>e.specialInner*e.specialInner&&d2<e.specialRadius*e.specialRadius;
 }
 if(e.specialType===4){
  const d2=dx*dx+dy*dy;
  if(d2>=e.specialRadius*e.specialRadius)return false;
  const a=Math.atan2(dy,dx)-e.specialAngle;
  return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<e.specialArc;
 }
 if(e.specialType===5){
  return Math.abs(cx)<e.specialRadius&&Math.abs(cy)<e.specialWidth||
         Math.abs(cy)<e.specialRadius&&Math.abs(cx)<e.specialWidth;
 }
 return false;
}
function finishRecurringSpecial(e){
 e.warn=0;e.attackAnim=.42;e.lunge=.16;e.attack=4.05-(e.phase-1)*.42;
 GameEvents.emit("boss:attack",e);
 if(insideBossSpecial(e,p.x,p.y))takeDamage(e.specialDamage,{sourceType:e.type,sourceBig:true,x:e.specialOX,y:e.specialOY,kind:"boss-special"});
 // Small bursts illustrate the actual impact shapes; bounded per attack,
 // and particle() itself respects the user's graphics/particles settings.
 const color=e.specialColor;
 if(e.specialType===1){particle(e.tx,e.ty,color,24);}
 else if(e.specialType===2){
  for(let k=1;k<=5;k++){const t=k/5;particle(e.specialOX+(e.tx-e.specialOX)*t,e.specialOY+(e.ty-e.specialOY)*t,color,5);}
 }else if(e.specialType===3){
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const r=(e.specialInner+e.specialRadius)*.5;particle(e.tx+Math.cos(a)*r,e.ty+Math.sin(a)*r,color,4);}
 }else if(e.specialType===4){
  for(let i=-2;i<=2;i++){const a=e.specialAngle+i*e.specialArc/2;particle(e.specialOX+Math.cos(a)*e.specialRadius*.72,e.specialOY+Math.sin(a)*e.specialRadius*.72,color,5);}
 }else if(e.specialType===5){
  particle(e.tx,e.ty,color,8);
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])particle(e.tx+Math.cos(a)*e.specialRadius*.7,e.ty+Math.sin(a)*e.specialRadius*.7,color,6);
 }
}
function updateMartyrBoss(e,dt,n){
 if(!e.phase)initRecurringBoss(e,bossSpawnCount||1);
 if(e.dead||e.frozen>0)return;
 e.lunge=Math.max(0,(e.lunge||0)-dt);
 const phase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 if(phase!==e.phase){
  e.phase=phase;e.warn=0;e.attack=.8;e.attackAnim=0;e.lunge=0;
  GameEvents.emit("boss:phase",e);
  toast(e.bossTitle+" · ФАЗА "+phase);particle(e.x,e.y,e.specialColor,24);
 }
 if(e.warn>0){
  e.warn-=dt;
  if(e.warn<=0)finishRecurringSpecial(e);
  return;
 }
 e.attack-=dt;
 // Start signature attack within reach; targets do not retarget during windup.
 if(e.attack<=0&&n<370)beginRecurringWarning(e);
}

function startMorbiusEncounter(){
 if(morbiusFight||morbiusEncounterDone)return;morbiusFight=true;enemies=[];clearProjectiles();poisonPools=[];boss=null;
 const buildPower=1+Math.max(0,p.lv-1)*.035+Math.max(0,p.fire+p.bolt+p.blades+p.multi-4)*.07+(p.spear+p.poison+p.ice+p.gust+p.dragon)*.04+(p.evoFire?.12:0)+(p.evoBolt?.12:0)+(p.evoBlades?.12:0)+(p.evoMulti?.12:0);
 const base=(1900+p.damage*46+p.max*3.2)*diff[level][1]*buildPower;
 const e={x:morbiusPoint.x+38,y:morbiusPoint.y,hp:base,max:base,type:7,big:true,morbiusBoss:true,bossKind:"morbius",bossTitle:"МОРБИУС",wave:0,phase:1,speed:p.speed*.92+18,damage:(18+p.max*.025+p.damage*.08)*diff[level][2],dead:false,hit:0,bladeCD:0,mAttackCD:1.4,mWarn:0,mWarnMax:0,mAnim:0,mPattern:0,mMove:0,mNextPattern:0};
 enemies.push(e);boss=e;spawnCD=999;soundtrack.setMode("boss");toast("☠ МОРБИУС ПРОСНУЛСЯ · ДУЭЛЬ НАЧАЛАСЬ");GameEvents.emit("boss:spawn",e);
}
// Morbius's patterns also use fixed wind-ups rather than re-aiming at the
// player when the warning expires. The dash collision uses its swept path.
function morbiusBeginWarning(e,angle){
 const patterns=e.phase===1?[0,1]:e.phase===2?[1,0]:[2,1,0];
 e.mPattern=patterns[e.mNextPattern++%patterns.length];
 e.mWarnMax=e.phase===3?.85:e.phase===2?.90:1;
 e.mWarn=e.mWarnMax;e.mDashAngle=angle;
 e.mOriginX=e.x;e.mOriginY=e.y;e.mAimX=p.x;e.mAimY=p.y;
 e.mDashLength=e.speed*(e.phase===3?3.4:2.7)*.28;e.mDashWidth=28;
 e.mFanCount=e.phase===1?3:5;e.mFanSpacing=e.phase===1?.24:e.phase===2?.18:.22;
 e.specialName=["Кровавый бросок","Веер крови","Вампирский вихрь"][e.mPattern];
 e.specialColor="#ff365f";GameEvents.emit("boss:warn",e);
}
function morbiusFinishWarning(e){
 e.mWarn=0;e.mAnim=.48;GameEvents.emit("boss:attack",e);
 if(e.mPattern===0){
  e.mMove=.28;e.mDashHit=false;particle(e.x,e.y,"#d92e59",24);
 }else if(e.mPattern===1){
  for(let i=0;i<e.mFanCount;i++){const a=e.mDashAngle+(i-(e.mFanCount-1)/2)*e.mFanSpacing;addEnemyShot({x:e.x,y:e.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,life:2.5,damage:(e.phase===3?17:12)*diff[level][2],sourceType:e.type,sourceBig:true,sourceX:e.x,sourceY:e.y,kind:"ranged"});}
 }else{
  const dx=p.x-e.mOriginX,dy=p.y-e.mOriginY,len=Math.hypot(dx,dy);
  if(len<145){takeDamage((e.phase===3?35:25)*diff[level][2],{sourceType:e.type,sourceBig:true,x:e.mOriginX,y:e.mOriginY,kind:"boss-special"});if(len>.01){p.x-=dx/len*45;p.y-=dy/len*45;}}
  for(let i=0;i<8;i++)particle(e.mOriginX+Math.cos(i*Math.PI/4)*112,e.mOriginY+Math.sin(i*Math.PI/4)*112,"#a82a50",4);
 }
 e.mAttackCD=e.phase===1?2.45:e.phase===2?1.85:1.35;
}
function updateMorbiusBoss(e,dt,n){
 if(e.dead||e.frozen>0)return;
 const nextPhase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 if(nextPhase!==e.phase){
  e.phase=nextPhase;e.mAttackCD=.75;e.mWarn=0;e.mMove=0;e.mNextPattern=0;
  GameEvents.emit("boss:phase",e);
  toast(nextPhase===2?"МОРБИУС · ВТОРАЯ КРОВЬ":"МОРБИУС · ИСТИННЫЙ ОБЛИК");particle(e.x,e.y,nextPhase===3?"#ff3159":"#a94b92",35);
 }
 const dx=p.x-e.x,dy=p.y-e.y,angle=Math.atan2(dy,dx);
 e.mAnim=Math.max(0,(e.mAnim||0)-dt);
 if(e.mWarn>0){
  e.mWarn-=dt;if(e.mWarn<=0)morbiusFinishWarning(e);return;
 }
 if(e.mMove>0){
  const speed=e.phase===3?e.speed*3.4:e.speed*2.7;
  const step=Math.min(dt,e.mMove)*speed,ox=e.x,oy=e.y,cos=Math.cos(e.mDashAngle),sin=Math.sin(e.mDashAngle);
  e.x+=cos*step;e.y+=sin*step;e.mMove=Math.max(0,e.mMove-dt);
  const along=Math.max(0,Math.min(step,(p.x-ox)*cos+(p.y-oy)*sin));
  if(!e.mDashHit&&Math.hypot(p.x-(ox+along*cos),p.y-(oy+along*sin))<e.mDashWidth){
   e.mDashHit=true;takeDamage((e.phase===3?34:24)*diff[level][2],{sourceType:e.type,sourceBig:true,x:ox,y:oy,kind:"boss-special"});
  }
  return;
 }
 e.mAttackCD-=dt;
 if(e.mAttackCD<=0){morbiusBeginWarning(e,angle);return;}
 const gap=e.phase===1?82:e.phase===2?105:125;
 if(n>gap){e.x+=dx/(n||1)*e.speed*dt;e.y+=dy/(n||1)*e.speed*dt;}
 else if(n<gap-18){e.x-=dx/(n||1)*e.speed*.55*dt;e.y-=dy/(n||1)*e.speed*.55*dt;}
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
