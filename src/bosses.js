// GRIMBORN | bosses
// Custom boss behavior remains registered independently; built-in recurring
// encounters follow a named archetype with its own three-phase attack set.
// Geometries are world-space and locked when the corresponding warning starts.
const RecurringBossProfiles=Object.freeze({
 0:{title:"КОСТЯНОЙ МАРШАЛ",color:"#e4d3a6",kind:"bones",names:["Костяной хребет","Раздвоенный хребет","Лес костей"],damage:30},
 1:{title:"ПРИЗРАЧНЫЙ АББАТ",color:"#84e7ef",kind:"spirits",names:["Шествие душ","Сбор призраков","Последняя литания"],damage:28},
 2:{title:"ПЕПЕЛЬНЫЙ ПАЛАЧ",color:"#ff6649",kind:"flame",names:["Волна пепла","Двойной пожар","Огненный прилив"],damage:30},
 3:{title:"ПАДШИЙ МАРШАЛ",color:"#b2bfdf",kind:"charge",names:["Таран щитом","Раскол строя","Клятва стали"],damage:31},
 4:{title:"ЛЕСНОЙ МУЧЕНИК",color:"#dc735d",kind:"roots",names:["Кровавые корни","Терновая клетка","Распятие леса"],damage:30},
 5:{title:"БАГРОВЫЙ СТРЕЛОК",color:"#efa950",kind:"volley",names:["Кровавый залп","Двойная очередь","Град стрел"],damage:28},
 6:{title:"МАГ ПЕЧАТЕЙ",color:"#b899ff",kind:"sigils",names:["Три печати","Сломанная руна","Печать затмения"],damage:30}
});
function recurringProfile(e){return RecurringBossProfiles[e.type]||RecurringBossProfiles[4];}
function initRecurringBoss(e,wave){
 const profile=recurringProfile(e);
 e.wave=Math.max(1,wave||1);e.phase=1;e.bossTitle=profile.title;
 e.specialColor=profile.color;e.specialName="";e.warnMax=0;
 e.specialOX=e.x;e.specialOY=e.y;e.attackAnim=0;e.specialZones=[];e.specialActive=0;e.bossMoveCycle=0;
}
function beginRecurringWarning(e){
 const profile=recurringProfile(e),phase=e.phase,rotation=(phase-1+Math.floor((e.wave-1)/6))%3;
 const scale=1+Math.min(.15,(e.wave-1)*.025);
 e.specialType=rotation+1;e.specialKind=profile.kind;e.specialName=profile.names[rotation];e.specialColor=profile.color;
 e.specialOX=e.x;e.specialOY=e.y;e.tx=p.x;e.ty=p.y;e.specialAngle=Math.atan2(p.y-e.y,p.x-e.x);
 e.specialDamage=profile.damage*diff[level][2]*(1+Math.min(.2,(e.wave-1)*.02));
 const ox=e.x,oy=e.y,angle=e.specialAngle,tx=p.x,ty=p.y,z=[];
 // All world-space primitives carry their actual activation time. The same
 // zones are rendered and tested; no retargeting or hidden secondary hitbox.
 const circle=(x,y,r,t=.0,d=.20)=>z.push({shape:"disc",x,y,r:r*scale,t,d});
 const polar=(dist,a=angle)=>[ox+Math.cos(a)*dist*scale,oy+Math.sin(a)*dist*scale];
 const line=(x,y,a,len,w,t=.0,d=.20)=>z.push({shape:"strip",x,y,a,len:len*scale,w:w*scale,t,d});
 const wave=(r,t,a=angle,arc=.84)=>z.push({shape:"sector",x:ox,y:oy,a,r:r*scale,w:23*scale,arc,t,d:.18});
 if(profile.kind==="bones"){
  for(let k=1;k<=8;k++){const a=rotation===0?[angle]:rotation===1?[angle-.18,angle+.18]:[angle-.27,angle,angle+.27];for(const dir of a){const [x,y]=polar(k*30,dir);circle(x,y,18,(k-1)*.075);}}
 }else if(profile.kind==="spirits"){
  // Procession of ghosts in offset lanes; opposite directions in phase III.
  for(let k=0;k<6;k++){for(let j=0;j<2+(rotation===2?1:0);j++){const dir=angle+Math.PI/2+j*Math.PI*2/(2+(rotation===2?1:0));const a=dir+Math.PI/2;const x=tx+Math.cos(dir)*((k-2.5)*34)+Math.cos(a)*(rotation===1?52:35),y=ty+Math.sin(dir)*((k-2.5)*34)+Math.sin(a)*(rotation===1?52:35);circle(x,y,20,k*.10,.24);}}
 }else if(profile.kind==="flame"){
  for(let k=1;k<=6;k++)wave(k*27,(k-1)*.085,angle,.72+rotation*.12);
  if(rotation>0)for(let k=1;k<=5;k++)wave(k*27,.48+(k-1)*.085,angle+(rotation===1?Math.PI/2:Math.PI),.68);
 }else if(profile.kind==="charge"){
  // Shield rush traverses a locked path and stops at its telegraphed end.
  const len=rotation===0?215:rotation===1?245:260;
  for(let k=0;k<8;k++){const [x,y]=polar(k*len/8);line(x,y,angle,len/8+4,25,k*.065,.12);}
  if(rotation>0){const [x,y]=polar(len);line(x,y,angle+Math.PI/2,80,18,.53);line(x,y,angle-Math.PI/2,80,18,.53);}
 }else if(profile.kind==="roots"){
  const count=3+rotation;for(let i=0;i<count;i++){const a=angle+i*Math.PI*2/count;const x=tx+Math.cos(a)*78,y=ty+Math.sin(a)*78;line(x,y,a+Math.PI,110,14,i*.1,.30);}
 }else if(profile.kind==="volley"){
  // Each locked trajectory is an advancing arrow head, never an instant ray.
  const count=3+rotation*2;
  for(let j=0;j<count;j++){const a=angle+(j-(count-1)/2)*.19;for(let k=0;k<6;k++){const [x,y]=polar(k*51,a);line(x,y,a,55,9,k*.09+(rotation===2?Math.abs(j-(count-1)/2)*.045:0),.12);}}
 }else{
  // Discrete runes, not a blanket circle: the gaps remain safe.
  const count=3+rotation;for(let j=0;j<count;j++){const a=angle+j*Math.PI*2/count;circle(tx+Math.cos(a)*60,ty+Math.sin(a)*60,29,j*.14,.25);}
  if(rotation===2)circle(tx,ty,24,.75,.22);
 }
 e.specialZones=z;e.specialDuration=Math.max(...z.map(q=>q.t+q.d));e.specialElapsed=0;e.specialActive=0;e.specialHit=false;e.coopBossHits=null;
 e.warnMax=Math.max(1.05,1.27-(phase-1)*.04);e.warn=e.warnMax;e.attackAnim=0;
 GameEvents.emit("boss:warn",e);
}
function insideBossZone(q,x,y){
 const dx=x-q.x,dy=y-q.y;
 if(q.shape==="disc")return dx*dx+dy*dy<q.r*q.r;
 if(q.shape==="strip"){const co=Math.cos(q.a),si=Math.sin(q.a),along=dx*co+dy*si;return along>=0&&along<=q.len&&Math.abs(-dx*si+dy*co)<q.w;}
 const d=Math.hypot(dx,dy),a=Math.atan2(dy,dx)-q.a;
 return d>=Math.max(0,q.r-q.w)&&d<=q.r&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<=q.arc;
}
function insideBossSpecial(e,x,y){return (e.specialZones||[]).some(q=>insideBossZone(q,x,y));}
function finishRecurringSpecial(e){
 e.warn=0;e.specialActive=e.specialDuration;e.specialElapsed=0;e.attackAnim=e.specialDuration;e.lunge=.16;e.attack=4.05-(e.phase-1)*.42;
 GameEvents.emit("boss:attack",e);
 advanceRecurringSpecial(e,0);
}
function advanceRecurringSpecial(e,dt){
 const from=e.specialElapsed,to=Math.min(e.specialDuration,from+dt);
 for(const q of e.specialZones){
  if(q.t>to||q.t+q.d<from)continue;
  if(!q.fired){q.fired=true;const x=q.shape==="strip"?q.x+Math.cos(q.a)*q.len*.5:q.x,y=q.shape==="strip"?q.y+Math.sin(q.a)*q.len*.5:q.y;particle(x,y,e.specialColor,2);}
  if(window.CampaignCoop?.active){CampaignCoop.bossZone(e,q);}else if(!e.specialHit&&insideBossZone(q,p.x,p.y)){e.specialHit=true;takeDamage(e.specialDamage,{sourceType:e.type,sourceTitle:e.bossTitle||(e.morbiusBoss?"МОРБИУС":null),sourceBig:true,x:e.specialOX,y:e.specialOY,kind:"boss-special",sourceBoss:e});}
 }
 e.specialElapsed=to;e.specialActive=Math.max(0,e.specialDuration-to);e.attackAnim=e.specialActive;
 // Actual shield movement is cosmetic-position consistent with its strip.
 if(e.specialKind==="charge"){const last=e.specialZones[7],len=Math.hypot(last.x-e.specialOX,last.y-e.specialOY)*8/7,progress=Math.min(1,to/.52);e.x=e.specialOX+Math.cos(e.specialAngle)*len*progress;e.y=e.specialOY+Math.sin(e.specialAngle)*len*progress;}
}
function updateMartyrBoss(e,dt,n){
 if(!e.phase)initRecurringBoss(e,bossSpawnCount||1);
 if(e.dead||e.frozen>0)return;
 e.lunge=Math.max(0,(e.lunge||0)-dt);
 const phase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 if(phase!==e.phase){
  e.phase=phase;e.warn=0;e.attack=.8;e.attackAnim=0;e.lunge=0;e.specialActive=0;
  GameEvents.emit("boss:phase",e);
  toast(e.bossTitle+" · ФАЗА "+phase);particle(e.x,e.y,e.specialColor,24);
 }
 if(e.warn>0){e.warn-=dt;if(e.warn<=0)finishRecurringSpecial(e);return;}
 if(e.specialActive>0){advanceRecurringSpecial(e,dt);return;}
 e.attack-=dt;
 if(e.attack<=0&&n<370)beginRecurringWarning(e);
}

// The enemy array is the sole source of truth for live bosses. Keep the
// historical pointer as a convenience for mods and older game code.
let suspendedRecurringBosses=[];
function activeBosses(){return enemies.filter(e=>e.big&&!e.dead);}
function refreshBossPointer(){
 const live=activeBosses();boss=live.length?live[live.length-1]:null;
 soundtrack.setMode(live.length?"boss":"ambient");
}
function resetBossEncounter(){suspendedRecurringBosses=[];boss=null;}
function resumeRecurringBosses(){
 const held=suspendedRecurringBosses;suspendedRecurringBosses=[];
 // Restore the same boss objects/HP/phase without dragging old mobs into
 // the arena or leaving bosses several screens behind the player.
 for(let i=0;i<held.length;i++){
  const e=held[i],a=i*Math.PI*2/Math.max(1,held.length)+Math.PI/4;
  const r=enemySpawnDistance(a,true);
  e.x=p.x+Math.cos(a)*r;e.y=p.y+Math.sin(a)*r;
  e.warn=0;e.specialActive=0;e.attackAnim=0;e.lunge=0;e.attack=2.2;
  e.shootWarn=0;e.shootCD=2.2;e.immortalBy=null;e.shieldTarget=null;e.pendingShield=e.type===6;
  enemies.push(e);
 }
 spawnCD=.1;refreshBossPointer();
}
function startMorbiusEncounter(){
 if(morbiusFight||morbiusEncounterDone||(typeof guardianRun!=="undefined"&&guardianRun.spawned))return;morbiusFight=true;suspendedRecurringBosses=activeBosses().filter(e=>!e.morbiusBoss);enemies=[];clearProjectiles();poisonPools=[];boss=null;
 const buildPower=1+Math.max(0,p.lv-1)*.035+Math.max(0,p.fire+p.bolt+p.blades+p.multi-4)*.07+(p.spear+p.poison+p.ice+p.gust+p.dragon)*.04+(p.evoFire?.12:0)+(p.evoBolt?.12:0)+(p.evoBlades?.12:0)+(p.evoMulti?.12:0);
 const base=(1900+p.damage*46+p.max*3.2)*diff[level][1]*buildPower;
 const e={x:morbiusPoint.x+38,y:morbiusPoint.y,hp:base,max:base,type:7,big:true,morbiusBoss:true,bossKind:"morbius",bossTitle:"МОРБИУС",wave:0,phase:1,speed:90,damage:(18+p.max*.025+p.damage*.08)*diff[level][2],dead:false,hit:0,bladeCD:0,mAttackCD:1.4,mWarn:0,mWarnMax:0,mAnim:0,mPattern:0,mMove:0,mNextPattern:0};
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
  for(let i=0;i<e.mFanCount;i++){const a=e.mDashAngle+(i-(e.mFanCount-1)/2)*e.mFanSpacing;addEnemyShot({x:e.x,y:e.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,life:2.5,damage:(e.phase===3?17:12)*diff[level][2],sourceType:e.type,sourceTitle:e.bossTitle||(e.morbiusBoss?"МОРБИУС":null),sourceBig:true,sourceX:e.x,sourceY:e.y,kind:"ranged"});}
 }else{
  const dx=p.x-e.mOriginX,dy=p.y-e.mOriginY,len=Math.hypot(dx,dy);
  if(len<145){takeDamage((e.phase===3?35:25)*diff[level][2],{sourceType:e.type,sourceTitle:e.bossTitle||(e.morbiusBoss?"МОРБИУС":null),sourceBig:true,x:e.mOriginX,y:e.mOriginY,kind:"boss-special",reviewWarned:true,attackTitle:e.specialName});if(len>.01){LocationGeometry.move(map,p,-dx/len*45,-dy/len*45,12);}}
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
   e.mDashHit=true;takeDamage((e.phase===3?34:24)*diff[level][2],{sourceType:e.type,sourceTitle:e.bossTitle||(e.morbiusBoss?"МОРБИУС":null),sourceBig:true,x:ox,y:oy,kind:"boss-special",reviewWarned:true,attackTitle:e.specialName});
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
