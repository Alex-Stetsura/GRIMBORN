// GRIMBORN | bosses
// Custom boss behavior remains registered independently; built-in recurring
// encounters follow a named archetype with its own three-phase attack set.
// Geometries are world-space and locked when the corresponding warning starts.
// A one-off phase turn can remain armed even while its boss resumes normal
// movement. Reserve one such turn for the whole field, not just one boss.
function RecurringTurnBusy(){
 return (typeof RecurringTurningPoints!=="undefined"&&RecurringTurningPoints.active())||
  (typeof RecurringBossShifts!=="undefined"&&RecurringBossShifts.active())||
  (typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.active())||
  (typeof RecurringLateTurns!=="undefined"&&RecurringLateTurns.active())||
  (typeof RecurringSiegeShell!=="undefined"&&RecurringSiegeShell.active())||
  (typeof RecurringDistinctTurns!=="undefined"&&RecurringDistinctTurns.active())||
  (typeof CryptRecurringTurns!=="undefined"&&CryptRecurringTurns.active())||
  (typeof LateRecurringPursuit!=="undefined"&&LateRecurringPursuit.active());
}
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
  // The original offset procession remains intact on alternate casts. Its
  // center is deliberately empty; the crossing version makes standing on
  // that same center unsafe without turning the whole field into a trap.
  const serial=e.spiritSerial||0;e.spiritSerial=serial+1;
  const crossing=serial%2===0?recurringSpiritPlan(e,null,Math.max(1.05,1.27-(phase-1)*.04),false):null;
  if(crossing){e.specialKind="spiritCrossing";e.specialName="ПЕРЕКРЁСТ ДУШ";e.tx=crossing.tx;e.ty=crossing.ty;e.specialAngle=crossing.angle;z.push(...crossing.z);}
  else for(let k=0;k<6;k++){for(let j=0;j<2+(rotation===2?1:0);j++){const dir=angle+Math.PI/2+j*Math.PI*2/(2+(rotation===2?1:0));const a=dir+Math.PI/2;const x=tx+Math.cos(dir)*((k-2.5)*34)+Math.cos(a)*(rotation===1?52:35),y=ty+Math.sin(dir)*((k-2.5)*34)+Math.sin(a)*(rotation===1?52:35);circle(x,y,20,k*.10,.24);}}
 }else if(profile.kind==="flame"){
  for(let k=1;k<=6;k++)wave(k*27,(k-1)*.085,angle,.72+rotation*.12);
  if(rotation>0)for(let k=1;k<=5;k++)wave(k*27,.48+(k-1)*.085,angle+(rotation===1?Math.PI/2:Math.PI),.68);
 }else if(profile.kind==="charge"){
  // The shield marshal is grounded. Lock a swept path at warning time,
  // stopping before solid terrain; its hit strips and movement share that path.
  const nominal=(rotation===0?215:rotation===1?245:260)*scale;
  const co=Math.cos(angle),si=Math.sin(angle),width=25*scale;
  const limit=(x,y,a,len,r)=>{
   const hit=LocationGeometry.firstBlock(map,x,y,Math.cos(a)*len,Math.sin(a)*len,r);
   return hit?Math.max(0,len*hit.t-.1):len;
  };
  const travel=limit(ox,oy,angle,nominal,Math.max(24,width));
  e.specialTravel=travel;e.specialNominal=nominal;
  if(travel<1){e.warn=0;e.specialZones=[];e.specialActive=0;e.attack=.55;return;}
  const segment=nominal/8;
  for(let k=0;k<8&&k*segment<travel;k++){
   const start=k*segment,len=Math.min(segment+4*scale,travel-start);
   z.push({shape:"strip",x:ox+co*start,y:oy+si*start,a:angle,len,w:width,t:k*.065,d:.12});
  }
  if(rotation>0){
   const x=ox+co*travel,y=oy+si*travel;
   for(const a of [angle+Math.PI/2,angle-Math.PI/2]){
    const len=limit(x,y,a,80*scale,18*scale);
    if(len>=1)z.push({shape:"strip",x,y,a,len,w:18*scale,t:.53,d:.20});
   }
  }
 }else if(profile.kind==="roots"){
  const count=3+rotation;for(let i=0;i<count;i++){const a=angle+i*Math.PI*2/count;const x=tx+Math.cos(a)*78,y=ty+Math.sin(a)*78;line(x,y,a+Math.PI,110,14,i*.1,.30);}
 }else if(profile.kind==="volley"){
  // Each locked trajectory is an advancing arrow head, never an instant ray.
  const count=3+rotation*2;
  for(let j=0;j<count;j++){
   const a=angle+(j-(count-1)/2)*.19,co=Math.cos(a),si=Math.sin(a),nominal=310*scale,width=9*scale,wall=LocationGeometry.projectileBlock(map,ox,oy,co*nominal,si*nominal,width),limit=wall?Math.max(0,nominal*wall.t-.1):nominal;
   for(let k=0;k<6;k++){const start=k*51*scale,len=Math.min(55*scale,limit-start);if(len<1)break;z.push({shape:"strip",x:ox+co*start,y:oy+si*start,a,len,w:width,t:k*.09+(rotation===2?Math.abs(j-(count-1)/2)*.045:0),d:.12});}
  }
  if(!z.length){e.warn=0;e.specialZones=[];e.specialActive=0;e.attack=.55;return;}
 }else{
  // Discrete runes, not a blanket circle: the gaps remain safe.
  const count=3+rotation;for(let j=0;j<count;j++){const a=angle+j*Math.PI*2/count;circle(tx+Math.cos(a)*60,ty+Math.sin(a)*60,29,j*.14,.25);}
  if(rotation===2)circle(tx,ty,24,.75,.22);
 }
 e.specialZones=z;e.specialDuration=Math.max(...z.map(q=>q.t+q.d));e.specialElapsed=0;e.specialActive=0;e.specialHit=false;
 e.warnMax=Math.max(1.05,1.27-(phase-1)*.04);e.warn=e.warnMax;e.attackAnim=0;
 GameEvents.emit("boss:warn",e);
}
// Four recurring archetypes can punish sustained straight retreat without a
// universal speed increase or arena. A single pressure action is allowed at a
// time; its committed warning and physical attack never retarget.
const RecurringPressure=Object.freeze({marshalWarn:.76,marshalDuration:.9,marshalMax:440,marshalRange:1600,archerWarn:.95,archerSpeed:560,archerMax:620,archerRange:440,mageWarn:1.04,mageRange:520,mageMax:650,spiritWarn:1.04,spiritRange:430,spiritMax:550,retreatTime:.52,lock:.50});
// A finite native reinforcement, not a second damaging boss zone.
const BoneMuster=Object.freeze({warn:1.04,rise:.70,lifetime:12,cap:3,maxRange:550});
function boneMusterOpen(){return map===0&&!window.CampaignCoop?.active&&!morbiusFight&&!portalMode&&!GuardianArena.active()&&!Expedition.active();}
function boneMusterReserved(except=null){return enemies.reduce((n,o)=>n+(o!==except&&!o.dead&&o.specialKind==="boneMuster"&&(o.warn>0||o.specialActive>0)?(o.specialZones||[]).filter(q=>!q.fired).length:0),0);}
GameEvents.on("guardian:arena",()=>{for(const g of enemies)if(g.boneGuard&&!g.dead)retireBoneGuard(g);});
GameEvents.on("enemy:death",caster=>{if(caster.big)for(const g of enemies)if(g.boneGuard&&!g.dead&&g.boneCaster===caster)retireBoneGuard(g);});
function boneMusterLive(){return enemies.filter(o=>!o.dead&&o.boneGuard).length;}
function boneMusterPlan(e,v,remaining){
 if(!boneMusterOpen()||!v||v.n<140||v.n>390||boneMusterLive()+boneMusterReserved(e)+2>BoneMuster.cap)return null;
 const cap=Math.min(130,Math.floor(balanceProfile().capStart+time/balanceProfile().capRamp));
 if(enemies.filter(o=>!o.dead).length+boneMusterReserved(e)+2>cap)return null;
 const m=Math.hypot(v.x,v.y),ux=v.x/m,uy=v.y/m,angle=Math.atan2(uy,ux),ox=e.x,oy=e.y;
 if(!pressureAllowed(e,angle))return null;
 const side=(e.wave%2?1:-1),lead=remaining+BoneMuster.rise+.25,z=[];
 for(const [offset,lateral,t] of [[0,0,0],[.28,side*46,.22]]){
  const n=Math.min(190,m*(lead+offset)),x=p.x+ux*n-uy*lateral,y=p.y+uy*n+ux*lateral;
  if(Math.hypot(x-ox,y-oy)>BoneMuster.maxRange||LocationGeometry.blocked(map,x,y,15)||LocationGeometry.firstBlock(map,p.x,p.y,x-p.x,y-p.y,12)||LocationGeometry.projectileBlock(map,ox,oy,x-ox,y-oy,1))return null;
  z.push({shape:"disc",x,y,r:15,t,d:BoneMuster.rise});
 }
 // Both sockets are on one side at most; retain a clear opposing escape lane.
 if(LocationGeometry.firstBlock(map,p.x,p.y,uy*side*70,-ux*side*70,12))return null;
 return {muster:true,charge:false,sigils:false,spirit:false,tx:z[0].x,ty:z[0].y,angle,travel:0,z,duration:.92,profile:recurringProfile(e),ox,oy};
}
function advanceBoneMuster(e,dt){
 if(e.dead||!boneMusterOpen()){e.specialActive=e.warn=0;return;}
 const to=Math.min(e.specialDuration,e.specialElapsed+dt);
 for(const q of e.specialZones)if(!q.fired&&q.t<=to){
  q.fired=true;
  const cap=Math.min(130,Math.floor(balanceProfile().capStart+time/balanceProfile().capRamp));
  if(boneMusterLive()<BoneMuster.cap&&enemies.filter(o=>!o.dead).length<cap&&!LocationGeometry.blocked(map,q.x,q.y,15))spawnBoneGuard(e,q.x,q.y);
 }
 e.specialElapsed=to;e.specialActive=Math.max(0,e.specialDuration-to);e.attackAnim=e.specialActive;
}
// A narrow expanding ember front, not the existing short paired flame waves.
// Sample the entire connected fan against real cover before marking it. The
// most restrictive ray ends the whole warning and damage geometry together.
const ExecutionerFront=Object.freeze({warn:1.04,max:420,steps:17,speed:475,arc:.19});
function executionerFrontPlan(e,v,warning){
 if(!v||v.n<140||v.n>350||window.CampaignCoop?.active||GuardianArena.active())return null;
 const r=ExecutionerFront,ox=e.x,oy=e.y,dx=p.x-ox,dy=p.y-oy;
 const lead=Math.min(warning+.62,180/Math.max(1,Math.hypot(v.x,v.y)));
 const tx=p.x+v.x*lead,ty=p.y+v.y*lead,angle=Math.atan2(ty-oy,tx-ox);
 if(!pressureAllowed(e,angle))return null;
 // The actual moving front catches retreaters only along its clearly marked
 // heading. Conservatively clip each tested angular ray before cover.
 let limit=r.max;
 for(let i=0;i<=12;i++){
  const a=angle-r.arc+i*2*r.arc/12,wall=LocationGeometry.firstBlock(map,ox,oy,Math.cos(a)*r.max,Math.sin(a)*r.max,4);
  if(wall)limit=Math.min(limit,Math.max(0,r.max*wall.t-.1));
 }
 if(limit<155||Math.hypot(tx-ox,ty-oy)>r.max+35)return null;
 const z=[],segment=r.max/r.steps;
 for(let k=0;k<r.steps&&k*segment<limit;k++){
  const start=k*segment,end=Math.min(limit,(k+1)*segment),w=end-start;
  if(w<.1)break;
  z.push({shape:"sector",x:ox,y:oy,a:angle,r:end,w,arc:r.arc,t:start/r.speed,d:.15});
 }
 if(z.length<7)return null;
 return {ember:true,charge:false,sigils:false,spirit:false,tx,ty,angle,travel:limit,z,duration:Math.max(...z.map(q=>q.t+q.d)),profile:recurringProfile(e),ox,oy};
}
function recurringPressureKind(e){return e.specialKind==="cryptChariotIntercept"||e.specialKind==="abyssKnightIntercept"||e.specialKind==="abyssEyeIntercept"||e.specialKind==="gargoyleIntercept"||e.specialKind==="acidColossusTrack"||e.specialKind==="emberFront"||e.specialKind==="boneMuster"||e.specialKind==="pursuitCharge"||e.specialKind==="interceptVolley"||e.specialKind==="interceptSigils"||e.specialKind==="spiritCrossing"||e.specialKind==="interceptSpirits";}
function recurringRetreat(e){
 // Use current controls, not stale last facing or invisible player state.
 let x=(typeof mx==="number"?mx:0)+(typeof keys!=="undefined"&&(keys.KeyD||keys.ArrowRight)?1:0)-(typeof keys!=="undefined"&&(keys.KeyA||keys.ArrowLeft)?1:0),
     y=(typeof my==="number"?my:0)+(typeof keys!=="undefined"&&(keys.KeyS||keys.ArrowDown)?1:0)-(typeof keys!=="undefined"&&(keys.KeyW||keys.ArrowUp)?1:0);
 const m=Math.hypot(x,y),dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy);
 if(m<.35||n<1||p.burst>0)return null;x/=Math.max(1,m);y/=Math.max(1,m);
 if((dx*x+dy*y)/n<.45)return null;
 // A stationary hero pressing against a solid wall is not a fleeing target.
 if(LocationGeometry.firstBlock(map,p.x,p.y,x*18,y*18,12))return null;
 return {x:x*p.speed,y:y*p.speed,n};
}
function pressureAllowed(e,angle){
 if(enemies.some(o=>o!==e&&!o.dead&&o.big&&recurringPressureKind(o)&&(o.warn>0||o.specialActive>0)))return false;
 // If both lateral escape points are already threatened by other visible
 // boss attacks, defer this extra threat instead of layering a closed lane.
 const nx=-Math.sin(angle)*62,ny=Math.cos(angle)*62;
 const danger=(x,y)=>enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,x,y)));
 return !(danger(p.x+nx,p.y+ny)&&danger(p.x-nx,p.y-ny));
}
function recurringSpiritPlan(e,v,warning,intercept){
 // The final arena already provides pressure. Keep its original offset
 // spirit pattern and never introduce the open-world crossing there.
 if(map!==0||e.type!==1||e.bossKind!=="martyr"||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss||typeof GuardianArena!=="undefined"&&GuardianArena.active()&&GuardianArena.boundBoss(e))return null;
 const r=RecurringPressure,profile=recurringProfile(e),scale=1+Math.min(.15,(e.wave-1)*.025),ox=e.x,oy=e.y,phase=e.phase;
 const count=phase===3?9:7,mid=(count-1)/2,spacing=28*scale,step=.12,radius=20*scale;
 let tx=p.x,ty=p.y,heading=Math.atan2(p.y-oy,p.x-ox);
 if(intercept){if(!v||v.n<140||v.n>r.spiritRange)return null;heading=Math.atan2(v.y,v.x);const lead=Math.min(warning+mid*step,165/Math.max(1,Math.hypot(v.x,v.y)));tx+=v.x*lead;ty+=v.y*lead;}
 const angle=Math.atan2(ty-oy,tx-ox),lane=heading+Math.PI/2+((e.spiritSerial||e.wave)%2?Math.PI:0),co=Math.cos(lane),si=Math.sin(lane),z=[];
 if(Math.hypot(tx-ox,ty-oy)>r.spiritMax||LocationGeometry.projectileBlock(map,ox,oy,tx-ox,ty-oy,1)||!pressureAllowed(e,lane))return null;
 // A real continuous procession: successive overlapping ghost-head discs
 // advance across one visible lateral lane, including the marked center.
 // Reject obstructed paths rather than showing an impossible half attack.
 for(let k=0;k<count;k++){
  const off=(k-mid)*spacing,x=tx+co*off,y=ty+si*off;
  if(Math.hypot(x-ox,y-oy)>r.spiritMax||LocationGeometry.projectileBlock(map,x,y,0,0,radius)||LocationGeometry.projectileBlock(map,ox,oy,x-ox,y-oy,1))return null;
  z.push({shape:"disc",x,y,r:radius,t:k*step,d:.20});
 }
 return {spirit:true,charge:false,sigils:false,tx,ty,angle,travel:0,z,duration:(count-1)*step+.20,profile,ox,oy};
}
function recurringPressurePlan(e,v,remaining){
 // These are open-world pursuit actions. The final arena already confines
 // both actors; its circular projection must never bend a locked dash lane.
 if(typeof GuardianArena!=="undefined"&&GuardianArena.active()&&GuardianArena.boundBoss(e))return false;
 if(!v||!(e.type===0||e.type===1||e.type===2||e.type===3||e.type===5||e.type===6)||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss||e.bossKind!=="martyr"||map!==0)return false;
 const profile=recurringProfile(e),scale=1+Math.min(.15,(e.wave-1)*.025),r=RecurringPressure,charge=e.type===3,sigils=e.type===6;
 if(e.type===0)return boneMusterPlan(e,v,remaining??BoneMuster.warn);
 if(e.type===2)return executionerFrontPlan(e,v,remaining??ExecutionerFront.warn);
 if(e.type===1)return recurringSpiritPlan(e,v,remaining??r.spiritWarn,true);
 if(v.n<(charge?145:155)||v.n>(charge?r.marshalRange:sigils?r.mageRange:r.archerRange))return false;
 const ox=e.x,oy=e.y,warning=remaining??(charge?r.marshalWarn:sigils?r.mageWarn:r.archerWarn),z=[];
 let tx=p.x,ty=p.y,travel=0,duration=0;
 if(charge){
  const lead=Math.min(warning+r.marshalDuration,190/Math.max(1,Math.hypot(v.x,v.y)));
  tx+=v.x*lead;ty+=v.y*lead;
 }else if(sigils){
  // First marked seal predicts the same actual movement that can be changed
  // during the initial preparation. Later beats form a short ground path.
  const lead=Math.min(warning+.08,200/Math.max(1,Math.hypot(v.x,v.y)));
  tx+=v.x*lead;ty+=v.y*lead;
 }else{
  // Solve the intercept for the existing finite advancing arrow speed.
  // The target may dodge in either direction during the long visible tell.
  const dx=p.x+v.x*warning-ox,dy=p.y+v.y*warning-oy,a=v.x*v.x+v.y*v.y-r.archerSpeed*r.archerSpeed,b=2*(dx*v.x+dy*v.y),cc=dx*dx+dy*dy;
  if(a>=0)return false;const t=(-b-Math.sqrt(Math.max(0,b*b-4*a*cc)))/(2*a);
  const lead=Math.min(warning+t,200/Math.max(1,Math.hypot(v.x,v.y)));
  tx+=v.x*lead;ty+=v.y*lead;
 }
 const angle=Math.atan2(ty-oy,tx-ox),co=Math.cos(angle),si=Math.sin(angle),distance=Math.hypot(tx-ox,ty-oy);
 if(!pressureAllowed(e,sigils?Math.atan2(v.y,v.x):angle))return false;
 if(charge){
  const width=25*scale,nominal=Math.min(r.marshalMax,Math.max(250,distance+25));
  const wall=LocationGeometry.firstBlock(map,ox,oy,co*nominal,si*nominal,Math.max(24,width));
  travel=wall?Math.max(0,nominal*wall.t-.1):nominal;
  // Ordinary pathfinding is preferable to a fake dash against a nearby wall.
  if(travel<150)return false;
  duration=r.marshalDuration;
  for(let i=0;i<8;i++){const start=travel*i/8;z.push({shape:"strip",x:ox+co*start,y:oy+si*start,a:angle,len:travel/8,w:width,t:duration*i/8,d:duration/8});}
 }else if(sigils){
  // Three separately telegraphed native-radius circles, deliberately not
  // a wall or encircling ring. Lateral escape remains open and each circle
  // must be on real accessible ground within the finite casting range.
  if(LocationGeometry.projectileBlock(map,ox,oy,p.x-ox,p.y-oy,1))return false;
  for(const t of [0,.42,.84]){
   const lead=Math.min(warning+t+.08,200/Math.max(1,Math.hypot(v.x,v.y))),x=p.x+v.x*lead,y=p.y+v.y*lead;
   if(Math.hypot(x-ox,y-oy)>r.mageMax||LocationGeometry.blocked(map,x,y,29*scale)||LocationGeometry.projectileBlock(map,ox,oy,x-ox,y-oy,1))continue;
   z.push({shape:"disc",x,y,r:29*scale,t,d:.25});
  }
  if(z.length<2||Math.hypot(z[0].x-z[z.length-1].x,z[0].y-z[z.length-1].y)<35)return false;
  duration=Math.max(...z.map(q=>q.t+q.d));
 }else{
  if(distance>r.archerMax-12||LocationGeometry.projectileBlock(map,ox,oy,p.x-ox,p.y-oy,1)||LocationGeometry.projectileBlock(map,ox,oy,tx-ox,ty-oy,9*scale))return false;
  const nominal=Math.max(310,Math.min(r.archerMax,distance+25)),segment=51*scale,width=9*scale;
  // Three individually timed arrows, not the original wide phase fan.
  for(const a of [angle-.13,angle,angle+.13]){const cx=Math.cos(a),cy=Math.sin(a),wall=LocationGeometry.projectileBlock(map,ox,oy,cx*nominal,cy*nominal,width),limit=wall?Math.max(0,nominal*wall.t-.1):nominal;
   for(let start=0;start<limit;start+=segment){const len=Math.min(segment+4*scale,limit-start);if(len<1)break;z.push({shape:"strip",x:ox+cx*start,y:oy+cy*start,a,len,w:width,t:start/r.archerSpeed,d:.12});}
  }
  if(!z.length)return false;duration=Math.max(...z.map(q=>q.t+q.d));
 }
 return {charge,sigils,tx,ty,angle,travel,z,duration,profile,ox,oy};
}
function commitRecurringPressurePlan(e,plan){
 e.specialOX=plan.ox;e.specialOY=plan.oy;e.tx=plan.tx;e.ty=plan.ty;e.specialAngle=plan.angle;e.specialTravel=plan.travel;
 e.specialZones=plan.z;e.specialDuration=plan.duration;
}
function beginRecurringPressure(e,v){
 const plan=recurringPressurePlan(e,v);if(!plan)return false;const {charge,sigils,spirit,muster,ember,profile}=plan,r=RecurringPressure;
 e.specialType=e.phase;e.specialKind=ember?"emberFront":muster?"boneMuster":charge?"pursuitCharge":sigils?"interceptSigils":spirit?"interceptSpirits":"interceptVolley";e.specialName=ember?"ПЕПЕЛЬНЫЙ ФРОНТ":muster?"ПОДЪЁМ КОСТЯНОЙ СТРАЖИ":charge?"ПРЕСЛЕДОВАНИЕ · ТАРАН":sigils?"ПЕЧАТИ НА ПЕРЕХВАТ":spirit?"ПЕРЕКРЁСТ ДУШ · ПЕРЕХВАТ":"ЗАЛП НА УПРЕЖДЕНИЕ";e.specialColor=profile.color;
 commitRecurringPressurePlan(e,plan);e.specialDamage=(muster?0:profile.damage)*diff[level][2]*(1+Math.min(.2,(e.wave-1)*.02));e.specialElapsed=0;e.specialActive=0;e.specialHit=false;
 e.warnMax=ember?ExecutionerFront.warn:muster?BoneMuster.warn:charge?r.marshalWarn:sigils?r.mageWarn:spirit?r.spiritWarn:r.archerWarn;e.warn=e.warnMax;e.attackAnim=0;e.pressureRetreat=0;GameEvents.emit("boss:warn",e);return true;
}
function updateRecurringPressureAim(e,dt){
 if(!recurringPressureKind(e)||e.warn<=RecurringPressure.lock)return;
 const remaining=Math.max(RecurringPressure.lock,e.warn-dt),retreat=recurringRetreat(e),plan=e.specialKind==="spiritCrossing"?recurringSpiritPlan(e,null,remaining,false):recurringPressurePlan(e,retreat,remaining);
 // A candidate that encounters newly intervening cover is abandoned; the
 // previous marked path stays legal. The final .50s cannot bend or retarget.
 if(plan)commitRecurringPressurePlan(e,plan);
}
function advanceRecurringPursuit(e,dt){
 const from=e.specialElapsed,to=Math.min(e.specialDuration,from+dt),co=Math.cos(e.specialAngle),si=Math.sin(e.specialAngle),length=e.specialTravel,
       ox=e.x,oy=e.y,tx=e.specialOX+co*length*to/e.specialDuration,ty=e.specialOY+si*length*to/e.specialDuration;
 // The warning was clipped using the grounded boss footprint. Sweep the
 // actual moving body's strip for this time slice; no remote instant damage.
 const dx=tx-ox,dy=ty-oy,wall=LocationGeometry.firstBlock(map,ox,oy,dx,dy,24),f=wall?Math.max(0,wall.t-.001):1;
 e.x=ox+dx*f;e.y=oy+dy*f;
 const along=(p.x-ox)*co+(p.y-oy)*si,perp=Math.abs(-(p.x-ox)*si+(p.y-oy)*co),len=Math.hypot(e.x-ox,e.y-oy);
 if(!e.specialHit&&len>0&&along>=0&&along<=len&&perp<e.specialZones[0].w&&!LocationGeometry.firstBlock(map,ox+co*along,oy+si*along,p.x-ox-co*along,p.y-oy-si*along,0)){
  e.specialHit=true;takeDamage(e.specialDamage,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:ox,y:oy,kind:"boss-special",sourceBoss:e});
 }
 for(const q of e.specialZones)if(q.t<=to&&q.t+q.d>=from)q.fired=true;
 e.specialElapsed=to;e.specialActive=Math.max(0,e.specialDuration-to);e.attackAnim=e.specialActive;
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
 if(recurringPressureKind(e)&&e.specialKind!=="spiritCrossing")e.attack=4.05; // preserve an actual recovery opportunity
 GameEvents.emit("boss:attack",e);
 advanceRecurringSpecial(e,0);
}
function advanceRecurringSpecial(e,dt){
 if(e.latePursuit&&typeof LateRecurringPursuit!=="undefined"){LateRecurringPursuit.advance(e,dt);return;}
 if(e.specialKind==="gargoyleIntercept"){GargoyleIntercept.advance(e,dt);return;}
 if(e.specialKind==="acidColossusTrack"){AcidColossus.advance(e,dt);return;}
 if(e.specialKind==="boneMuster"){advanceBoneMuster(e,dt);return;}
 if(e.specialKind==="pursuitCharge"){advanceRecurringPursuit(e,dt);return;}
 const from=e.specialElapsed,to=Math.min(e.specialDuration,from+dt);
 if(typeof SwampPatriarch!=="undefined"&&e.specialKind==="guardianSwampDive")SwampPatriarch.step(e,to);
 for(const q of e.specialZones){
  if(q.t>to||q.t+q.d<from)continue;
  if(!q.fired){q.fired=true;if(typeof CaveSupports!=="undefined")CaveSupports.zone(e,q);const x=q.shape==="strip"?q.x+Math.cos(q.a)*q.len*.5:q.x,y=q.shape==="strip"?q.y+Math.sin(q.a)*q.len*.5:q.y;particle(x,y,e.specialColor,2);}
  if(!e.specialHit&&insideBossZone(q,p.x,p.y)&&(e.specialKind!=="emberFront"||!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,1))&&!(map===4&&FortressSiege.blockedStrip(e.specialKind,q,e.specialOX,e.specialOY,p))){e.specialHit=true;if((typeof CaveSupports==="undefined"||!CaveSupports.protect(e,q))&&(typeof FortressRouteAid==="undefined"||!FortressRouteAid.protect(e,q)))takeDamage(e.specialDamage,{sourceType:e.type,sourceTitle:e.bossTitle||(e.morbiusBoss?"МОРБИУС":null),sourceBig:true,x:e.specialOX,y:e.specialOY,kind:"boss-special",sourceBoss:e});}
 }
 e.specialElapsed=to;e.specialActive=Math.max(0,e.specialDuration-to);e.attackAnim=e.specialActive;
 // Actual shield movement is cosmetic-position consistent with its strip.
 if(e.specialKind==="charge"){const len=Math.min(e.specialTravel,e.specialNominal*Math.min(1,to/.52));e.x=e.specialOX+Math.cos(e.specialAngle)*len;e.y=e.specialOY+Math.sin(e.specialAngle)*len;}
}
function updateMartyrBoss(e,dt,n){
 if(!e.phase)initRecurringBoss(e,bossSpawnCount||1);
 if(e.dead||e.frozen>0)return;
 e.lunge=Math.max(0,(e.lunge||0)-dt);
 const phase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 if(phase!==e.phase){
  e.phase=phase;e.warn=0;e.attack=.8;e.attackAnim=0;e.lunge=0;e.specialActive=0;e.pressureRetreat=0;
  GameEvents.emit("boss:phase",e);
  toast(e.bossTitle+" · ФАЗА "+phase);particle(e.x,e.y,e.specialColor,24);
 }
 if(e.specialKind==="boneMuster"&&(e.warn>0||e.specialActive>0)&&!boneMusterOpen()){e.warn=0;e.specialActive=0;e.attack=Math.max(e.attack,.8);e.pressureRetreat=0;}
 if(e.warn>0){updateRecurringPressureAim(e,dt);e.warn-=dt;if(e.warn<=0)finishRecurringSpecial(e);return;}
 if(e.specialActive>0){advanceRecurringSpecial(e,dt);return;}
 e.attack-=dt;
 if(map===0&&(e.type===0||e.type===1||e.type===2||e.type===3||e.type===5||e.type===6)&&e.bossKind==="martyr"&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge){
  const retreat=recurringRetreat(e);e.pressureRetreat=retreat?Math.min(RecurringPressure.retreatTime,(e.pressureRetreat||0)+dt):0;
  if(e.attack<=0&&e.pressureRetreat>=RecurringPressure.retreatTime&&beginRecurringPressure(e,retreat))return;
 }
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
// Morbius is a native three-act duel. Every timed danger uses the same
// world-space primitive for warning, activation and collision; no hidden aim.
// Phase rotations are intentionally short and deterministic so they are learnable.
const MorbiusDuel=Object.freeze({
 phases:Object.freeze([
  Object.freeze({name:"ВЛАДЫКА КРОВИ",color:"#e5a0ae",patterns:Object.freeze([0,1]),rest:1.55,gap:56,wind:1.18}),
  Object.freeze({name:"ПРОКЛЯТАЯ СТАЯ",color:"#f384c7",patterns:Object.freeze([2,3]),rest:1.25,gap:68,wind:1.22}),
  Object.freeze({name:"ИСТИННЫЙ ОБЛИК",color:"#ff526b",patterns:Object.freeze([4,5,0]),rest:1.05,gap:62,wind:1.14})
 ]),
 attacks:Object.freeze([
  Object.freeze({name:"Кровавый бросок",tip:"Покинь полосу",damage:25}),
  Object.freeze({name:"Веер крови",tip:"Уйди между струями",damage:19}),
  Object.freeze({name:"Печати багряной луны",tip:"Покинь круги",damage:27}),
  Object.freeze({name:"Рой из склепа",tip:"Займи свободный сектор",damage:24}),
  Object.freeze({name:"Крылья ночи",tip:"Уйди за спину",damage:31}),
  Object.freeze({name:"Пульс кровавой луны",tip:"Уходи в просветы между кольцами",damage:33})
 ])
});
function startMorbiusEncounter(){
 if(morbiusFight||morbiusEncounterDone||(typeof guardianRun!=="undefined"&&guardianRun.spawned))return;morbiusFight=true;suspendedRecurringBosses=activeBosses().filter(e=>!e.morbiusBoss);enemies=[];clearProjectiles();poisonPools=[];boss=null;
 const buildPower=1+Math.max(0,p.lv-1)*.035+Math.max(0,p.fire+p.bolt+p.blades+p.multi-4)*.07+(p.spear+p.poison+p.ice+p.gust+p.dragon)*.04+(p.evoFire?.12:0)+(p.evoBolt?.12:0)+(p.evoBlades?.12:0)+(p.evoMulti?.12:0);
 // Keep the existing scaling and unlock requirements; movement is no faster
 // between difficulties and attacks create a real recovery window to punish.
 const base=(1900+p.damage*46+p.max*3.2)*diff[level][1]*buildPower;
 const e={x:morbiusPoint.x+38,y:morbiusPoint.y,hp:base,max:base,type:7,big:true,morbiusBoss:true,bossKind:"morbius",bossTitle:"МОРБИУС",wave:0,phase:1,speed:90,damage:(18+p.max*.025+p.damage*.08)*diff[level][2],dead:false,hit:0,bladeCD:0,mAttackCD:1.45,mWarn:0,mWarnMax:0,mAnim:0,mPattern:0,mMove:0,mNextPattern:0,mActive:0,mElapsed:0,mTransition:1.2,mZones:[],mRecovery:0};
 enemies.push(e);boss=e;spawnCD=999;soundtrack.setMode("boss");toast("☠ МОРБИУС · ДУЭЛЬ КРОВИ");GameEvents.emit("boss:spawn",e);
}
// Positive exit of a ray intersecting the circular arena. The radius is
// the actual boss center bound (or projectile distance if explicitly given).
function morbiusRayLimit(x,y,a,r=morbiusArenaRadius-35){
 const dx=x-morbiusPoint.x,dy=y-morbiusPoint.y,dot=dx*Math.cos(a)+dy*Math.sin(a);
 return Math.max(0,-dot+Math.sqrt(Math.max(0,dot*dot+r*r-dx*dx-dy*dy)));
}
function morbiusBeginWarning(e,angle){
 const profile=MorbiusDuel.phases[e.phase-1],patterns=profile.patterns;
 e.mPattern=patterns[e.mNextPattern++%patterns.length];const attack=MorbiusDuel.attacks[e.mPattern];
 e.mWarnMax=profile.wind+(e.mPattern===5?.12:0);e.mWarn=e.mWarnMax;
 e.mDashAngle=angle;e.mOriginX=e.x;e.mOriginY=e.y;e.mAimX=p.x;e.mAimY=p.y;e.mRecovery=0;e.mActive=0;e.mElapsed=0;e.mMove=0;
 e.specialName=attack.name;e.specialColor=profile.color;e.mTip=attack.tip;
 e.mDamage=attack.damage*diff[level][2]*(e.mPattern===0&&e.phase===3?1.13:1);
 const z=e.mZones=[],ox=e.x,oy=e.y,tx=p.x,ty=p.y,A=morbiusPoint,R=morbiusArenaRadius;
 const disc=(x,y,r,t,d=.20)=>z.push({shape:"disc",x,y,r,t,d});
 const strip=(x,y,a,len,w,t,d=.14)=>{if(len>1)z.push({shape:"strip",x,y,a,len,w,t,d});};
 const sector=(x,y,a,r,w,arc,t,d=.20)=>z.push({shape:"sector",x,y,a,r,w,arc,t,d});
 if(e.mPattern===0){
  // Visible long charge: each swept segment strikes in sequence. Actual
  // sprite traverses exactly the displayed path and halts at the last segment.
  let a=angle;
  if(morbiusRayLimit(ox,oy,a)<32)a=Math.atan2(A.y-oy,A.x-ox);
  e.mDashAngle=a;e.mDashLength=Math.min(e.phase===3?218:178,morbiusRayLimit(ox,oy,a));e.mDashWidth=22;
  const n=7,step=e.mDashLength/n;e.mDashTime=.56;
  for(let i=0;i<n;i++)strip(ox+Math.cos(a)*step*i,oy+Math.sin(a)*step*i,a,step+Math.min(3,e.mDashLength-step*(i+1)),e.mDashWidth,i*e.mDashTime/n,e.mDashTime/n+.06);
 }else if(e.mPattern===1){
  // Three separated blood jets, expanding along precisely marked trajectories.
  const count=3;for(let i=0;i<count;i++){
   const a=angle+(i-1)*.38,len=Math.min(R*1.65,morbiusRayLimit(ox,oy,a,R)),step=len/7;
   for(let j=0;j<7;j++)strip(ox+Math.cos(a)*step*j,oy+Math.sin(a)*step*j,a,step,10,j*.093,.13);
  }
 }else if(e.mPattern===2){
  // One locked target seal, then a staggered triangle. Spacing leaves lanes.
  disc(tx,ty,33,0,.24);
  for(let i=0;i<3;i++){const a=angle+.52+i*Math.PI*2/3,px=tx+Math.cos(a)*79,py=ty+Math.sin(a)*79;if(Math.hypot(px-A.x,py-A.y)<R+24)disc(px,py,29,.28+i*.15,.21);}
 }else if(e.mPattern===3){
  // Bat flock sweeps two parallel, offset corridors, then crosses them.
  // Corridors pass through the arena center but never cover its full width.
  for(let i=0;i<3;i++){
   const a=angle+(i===2?Math.PI/2:0),offset=i===0?-49:i===1?49:0,xx=A.x-Math.sin(a)*offset,yy=A.y+Math.cos(a)*offset;
   const len=2*Math.sqrt(Math.max(0,R*R-offset*offset)),sx=xx-Math.cos(a)*len/2,sy=yy-Math.sin(a)*len/2;
   for(let j=0;j<6;j++)strip(sx+Math.cos(a)*len*j/6,sy+Math.sin(a)*len*j/6,a,len/6,19,i*.24+j*.075,.13);
  }
 }else if(e.mPattern===4){
  // The wings fan out and tear forward in three concentric sweeps.
  // Back and sides stay safe; no instantaneous 360-degree hit.
  for(let i=0;i<5;i++)sector(ox,oy,angle,35+i*28,29,1.10,i*.105,.19);
 }else{
  // An arena-centered expanding lunar pulse; alternate bands leave permanent
  // safe gaps. Even at low movement speed the warning + stagger allows escape.
  const bands=[{r:48,w:22},{r:112,w:25},{r:176,w:28}];
  for(let i=0;i<bands.length;i++){const q=bands[i];sector(A.x,A.y,0,q.r,q.w,Math.PI,i*.27,.21);}
 }
 if(!z.length)disc(ox,oy,22,0,.18);
 e.mDuration=Math.max(...z.map(q=>q.t+q.d));e.mHit=false;e.mAnim=0;
 // Common geometry aliases allow analytics and tooling to inspect the duel;
 // generic recurring boss logic never runs for Morbius.
 e.specialZones=z;e.specialElapsed=0;e.specialDuration=e.mDuration;e.specialDamage=e.mDamage;
 GameEvents.emit("boss:warn",e);
}
function advanceMorbiusAttack(e,dt){
 const from=e.mElapsed,to=Math.min(e.mDuration,from+Math.max(0,dt));
 for(const q of e.mZones){
  if(q.t>to||q.t+q.d<from)continue;
  if(!q.fired){q.fired=true;const x=q.shape==="strip"?q.x+Math.cos(q.a)*q.len*.5:q.x,y=q.shape==="strip"?q.y+Math.sin(q.a)*q.len*.5:q.y;particle(x,y,e.specialColor,2);}
  if(!e.mHit&&insideBossZone(q,p.x,p.y)){
   e.mHit=true;takeDamage(e.mDamage,{sourceType:e.type,sourceTitle:e.bossTitle+" · "+e.specialName,sourceBig:true,x:e.mOriginX,y:e.mOriginY,kind:"boss-special"});
  }
 }
 if(e.mPattern===0){
  const f=Math.min(1,to/(e.mDashTime||.56));e.x=e.mOriginX+Math.cos(e.mDashAngle)*e.mDashLength*f;e.y=e.mOriginY+Math.sin(e.mDashAngle)*e.mDashLength*f;
  e.mMove=Math.max(0,e.mDashTime-to);
 }
 e.mElapsed=to;e.specialElapsed=to;e.mActive=Math.max(0,e.mDuration-to);e.mAnim=e.mActive;
 if(e.mActive===0){e.mMove=0;e.mRecovery=MorbiusDuel.phases[e.phase-1].rest*.62;e.mAttackCD=MorbiusDuel.phases[e.phase-1].rest*.38;}
}
function morbiusFinishWarning(e){
 e.mWarn=0;e.mElapsed=0;e.mActive=e.mDuration;e.mAnim=e.mDuration;e.mMove=e.mPattern===0?e.mDashTime:0;
 GameEvents.emit("boss:attack",e);advanceMorbiusAttack(e,0);
}
function updateMorbiusBoss(e,dt,n){
 if(e.dead||e.frozen>0)return;
 const nextPhase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 if(nextPhase!==e.phase){
  e.phase=nextPhase;e.mAttackCD=.95;e.mWarn=0;e.mMove=0;e.mNextPattern=0;e.mActive=0;e.mAnim=0;e.mRecovery=0;e.mTransition=1.2;e.mZones=[];e.specialZones=[];
  GameEvents.emit("boss:phase",e);
  toast("МОРБИУС · "+MorbiusDuel.phases[e.phase-1].name);particle(e.x,e.y,MorbiusDuel.phases[e.phase-1].color,35);
 }
 e.mTransition=Math.max(0,(e.mTransition||0)-dt);
 if(e.mWarn>0){
  const overflow=Math.max(0,dt-e.mWarn);e.mWarn=Math.max(0,e.mWarn-dt);if(e.mWarn===0){morbiusFinishWarning(e);if(overflow>0)advanceMorbiusAttack(e,overflow);}return;
 }
 if(e.mActive>0){advanceMorbiusAttack(e,dt);return;}
 // Telegraph and recovery lock the boss in place: melee has genuine openings.
 if(e.mRecovery>0){e.mRecovery=Math.max(0,e.mRecovery-dt);return;}
 const dx=p.x-e.x,dy=p.y-e.y,angle=Math.atan2(dy,dx);
 e.mAttackCD-=dt;
 if(e.mAttackCD<=0){morbiusBeginWarning(e,angle);return;}
 const gap=MorbiusDuel.phases[e.phase-1].gap;
 if(n>gap){e.x+=dx/(n||1)*Math.min(e.speed*.77*dt,n-gap);e.y+=dy/(n||1)*Math.min(e.speed*.77*dt,n-gap);}
 else if(n<gap-22){e.x-=dx/(n||1)*e.speed*.34*dt;e.y-=dy/(n||1)*e.speed*.34*dt;}
}
function updateMorbiusWithBounds(e,dt,n){
 updateMorbiusBoss(e,dt,n);const bx=e.x-morbiusPoint.x,by=e.y-morbiusPoint.y,bd=Math.hypot(bx,by)||1,limit=morbiusArenaRadius-35;
 if(bd>limit){e.x=morbiusPoint.x+bx/bd*limit;e.y=morbiusPoint.y+by/bd*limit;}
}
const BossTypes=(()=>{
 const defs=new Map([["martyr",(e,dt,n)=>{
  if(typeof RecurringTurningPoints!=="undefined"&&RecurringTurningPoints.updateGate(e,dt))return;
  updateMartyrBoss(e,dt,n);
  if(typeof RecurringTurningPoints!=="undefined")RecurringTurningPoints.beginGate(e);
 }],["morbius",updateMorbiusWithBounds]]);
 return Object.freeze({
  register(id,update){if(defs.has(id)||typeof update!=="function")throw Error("Invalid boss: "+id);defs.set(id,update);},
  update(e,dt,n){if(typeof CryptRecurringTurns!=="undefined"&&CryptRecurringTurns.update(e,dt))return;if(typeof RecurringDistinctTurns!=="undefined"&&RecurringDistinctTurns.update(e,dt))return;if(typeof RecurringSiegeShell!=="undefined"&&RecurringSiegeShell.update(e,dt))return;if(typeof RecurringLateTurns!=="undefined"&&RecurringLateTurns.update(e,dt))return;if(typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.update(e,dt))return;if(typeof RecurringBossShifts!=="undefined"&&RecurringBossShifts.update(e,dt))return;const fn=defs.get(e.bossKind||(e.morbiusBoss?"morbius":"martyr"));if(fn)fn(e,dt,n);if(typeof RecurringBossShifts!=="undefined")RecurringBossShifts.begin(e);if(typeof RecurringBossPressures!=="undefined")RecurringBossPressures.begin(e);if(typeof RecurringLateTurns!=="undefined")RecurringLateTurns.begin(e);if(typeof RecurringSiegeShell!=="undefined")RecurringSiegeShell.begin(e);if(typeof RecurringDistinctTurns!=="undefined")RecurringDistinctTurns.begin(e);if(typeof CryptRecurringTurns!=="undefined")CryptRecurringTurns.begin(e);}
 });
})();
