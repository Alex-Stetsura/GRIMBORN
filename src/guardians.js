// Final guardian encounter and one equipment slot. Permanent unlocks are
// independent of combat state; run relic state is held on the player.
const RelicDefinitions=Object.freeze({
 executionHourglass:{name:"Часы палача",symbol:"⌛",color:"#c8ae77",trial:"swiftWaves",description:"Основная атака на 5% быстрее (интервал ×0,95). Занимает единственный слот реликвии."},
 huntersShard:{name:"Осколок охотника",symbol:"◆",color:"#a6bf9a",trial:"hunterCount",description:"+12 к радиусу сбора опыта. Занимает единственный слот реликвии."},
 ancientHeart:{name:"Сердце древнего древа",symbol:"❧",color:"#80d599",map:"Лес проклятых",description:"Один раз спасает от смертельного удара, восстанавливает 28% HP, но уменьшает максимум здоровья на 15%."},
 fallenSeal:{name:"Печать глубин",symbol:"♜",color:"#d4b8ff",map:"Пещера",description:"После каждого убитого босса следующий рывок создаёт ударную волну радиусом 112, наносящую 2,4× урона. Заряды не складываются."},
 ashenCrown:{name:"Кровавая корона",symbol:"♛",color:"#e67279",map:"Кровавая деревня",description:"Каждые 3 минуты на 6 секунд окружает героя кровавым ореолом радиусом 94; враги получают 0,38× урона каждые 0,5 с."},
 bogLantern:{name:"Фонарь утопших",symbol:"◈",color:"#95c98b",map:"Мёртвые топи",description:"На 30% снижает урон от кислотных следов, спор, болотных и тлеющих опасных зон, кровавого дождя."},
 cinderStandard:{name:"Знамя углей",symbol:"⚑",color:"#efad71",map:"Пепельная крепость",description:"После победы над боссом +18% ко всему наносимому урону на 12 секунд. Эффект не суммируется."},
 silentBell:{name:"Колокол безмолвия",symbol:"✧",color:"#c6b5ec",map:"Собор Безмолвия",description:"Поглощает один удар, восстанавливается 60 секунд."},
 graveCrown:{name:"Венец гробниц",symbol:"♛",color:"#d8c29a",map:"Некрополь королей",description:"Раз в 30 секунд рывок замедляет обычных врагов в радиусе 100 на 35% на 2 секунды. Боссы не замедляются."},
 firstEmber:{name:"Первый уголь",symbol:"✺",color:"#ce98ed",map:"Трон Бездны",description:"Каждые 50 убийств создаёт взрыв радиусом 120, наносящий 1,2× текущего урона. Сам взрыв не заряжает новый."}
});
save.relics=Object.fromEntries(Object.keys(RelicDefinitions).map(id=>[id,save.relics?.[id]===true]));
save.equippedRelic=save.relics[save.equippedRelic]?save.equippedRelic:null;
let guardianRun={spawned:false,defeated:false,mainDefeated:false,enemy:null,arm:null,unlocked:null};
function resetGuardians(){GuardianArena.reset();guardianRun={spawned:false,defeated:false,mainDefeated:false,enemy:null,arm:null,unlocked:null};}
function initializeRunRelic(player,withoutRelic=false){const id=!withoutRelic&&save.relics[save.equippedRelic]?save.equippedRelic:null;player.relic={id,used:false,charged:false,nextAt:180,auraUntil:0,pulseAt:0,shockUntil:0,nightBuffUntil:0,nightRelicReadyAt:0,nightKills:0,nightBursting:false};if(id==="executionHourglass")player.rate*=.95;else if(id==="huntersShard")player.magnet+=12;}
function equipRelic(id){
 if(state!=="relics"||!(id===null||save.relics[id]===true))return false;
 save.equippedRelic=id;store();openRelics();return true;
}
function openRelics(){
 if(!["menu","relics"].includes(state))return;
 state="relics";
 panel(`<h2>РЕЛИКВИИ ИСПЫТАНИЙ И ХРАНИТЕЛЕЙ</h2><p>Одна реликвия на весь забег. Открываются навсегда после победы над финальным хранителем или завершения соответствующего испытания.</p><button class="full ${!save.equippedRelic?"selected":""}" onclick="equipRelic(null)">БЕЗ РЕЛИКВИИ</button>${Object.entries(RelicDefinitions).map(([id,d])=>`<button class="full ${save.equippedRelic===id?"selected":""}" ${save.relics[id]?`onclick="equipRelic('${id}')"`:"disabled"}><b style="color:${d.color}">${d.symbol} ${d.name}</b><small>${d.description}<br>${save.relics[id]?(save.equippedRelic===id?"ЭКИПИРОВАНО":"ДОСТУПНА"):d.trial?"🔒 Обет · "+ChallengeDefinitions[d.trial].title:"🔒 Победи хранителя · "+d.map}</small></button>`).join("")}<button class="title-start" onclick="main()">В МЕНЮ</button>`);
}
function spawnFinalGuardian(){
 if(guardianRun.spawned||morbiusFight||encounterActive()||sideQuestActive()||RouteChoices.active()||state!=="play"||typeof GuardianEcho!=="undefined"&&GuardianEcho.active()&&!GuardianEcho.canSpawn())return null;
 const profile=GuardianRules.profile(map,level),a=Math.atan2(p.dy||0,p.dx||1)+.75,r=Math.min(175,enemySpawnDistance(a,true));
 const e={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,type:profile.type,big:true,finalGuardian:true,
  guardianId:profile.id,guardianMap:map,bossKind:"finalGuardian",bossTitle:profile.title,wave:10,phase:1,hp:profile.hp,max:profile.hp,
  speed:profile.speed,damage:profile.contact,dead:false,hit:0,bladeCD:0,attack:2.4,warn:0,attackAnim:0,specialActive:0,specialZones:[],
  specialColor:profile.color,guardianProfile:profile,guardianAttackSerial:0};
 if(typeof GuardianEcho!=="undefined"&&GuardianEcho.active())e.echoTrial=true;
 Object.assign(e,LocationGeometry.free(map,e.x,e.y,24));guardianRun.spawned=true;guardianRun.enemy=e;enemies.push(e);GuardianArena.begin(e);boss=e;soundtrack.setMode("boss");
 GameEvents.emit("boss:spawn",e);toast("☠ ФИНАЛЬНЫЙ ХРАНИТЕЛЬ · "+profile.title);return e;
}
// Detach at the first phase threshold exactly once, including large hits
// crossing more than one threshold. The hand is an independent enemy, not
// a particle; it has its own life, movement, warning and real attacks.
function maybeDetachGuardianArm(e){
 if(!e?.finalGuardian||e.guardianId!=="village"||e.armDetached||e.hp>e.max*.67||guardianRun.enemy!==e)return null;
 e.armDetached=true;
 const angle=Math.atan2(p.y-e.y,p.x-e.x)+Math.PI/2,profile={kind:"guardianArm",color:"#cf7473",damage:21*diff[level][2],names:["Удар ладонью","Хватка мертвеца","Судорога"]};
 const hp=Math.round(e.max*.18),pos=LocationGeometry.free(map,e.x+Math.cos(angle)*38,e.y+Math.sin(angle)*38,24);
 const arm={...pos,type:12,big:true,miniBoss:true,bossKind:"detachedArm",bossTitle:"ОТОРВАННАЯ РУКА",wave:10,phase:1,hp,max:hp,speed:65,damage:12*diff[level][2],dead:false,hit:0,bladeCD:0,attack:1.75,warn:0,attackAnim:0,specialActive:0,specialZones:[],specialColor:profile.color,guardianProfile:profile,guardianAttackSerial:0};
 guardianRun.arm=arm;GuardianArena.constrain(arm,e.x,e.y,24,enemyFlies(arm));enemies.push(arm);GameEvents.emit("boss:spawn",arm);GameEvents.emit("guardian:armDetached",{guardian:e,arm});toast("☠ РУКА СТАРОСТЫ ОТОРВАЛАСЬ · МИНИ-БОСС");return arm;
}
// Shared geometry/beat planner: Cathedral service chimes use exactly the
// finale's actual safe-sector cadence, without creating a fake boss.
function cathedralWavePlan(ox,oy,phase,serial,duration,target,ar){
 const angle=Math.atan2(target.y-oy,target.x-ox),radii=[44,104,164,224],gap=.58;
 const reverse=phase===3&&Math.floor(serial/2)%2===1;
 const offset=phase===1?.4:phase===2?.62:.78,side=Math.floor(serial/2)%2===0?1:-1;
 const free=(x,y)=>Math.hypot(x-ar.x,y-ar.y)<=ar.radius-13&&!LocationGeometry.blocked(map,x,y,12);
 const segment=(a,b)=>free(a.x,a.y)&&free(b.x,b.y)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,12);
 let direction=null;
 for(const turn of [offset*side,-offset*side,side*1.1,-side*1.1,0,Math.PI*.5,-Math.PI*.5]){
  const a=angle+turn,pt=r=>({x:ox+Math.cos(a)*r,y:oy+Math.sin(a)*r}),dist0=Math.hypot(target.x-ox,target.y-oy),entry=pt(clamp(dist0,66,210));
  if(!segment(pt(66),pt(224))||!segment(target,entry))continue;
  const walk=Math.hypot(target.x-entry.x,target.y-entry.y),speed=Math.max(0,target.speed||0);
  if(dist0<=224&&walk>(1.30-(phase-1)*.04)*speed+8)continue;
  direction=a;break;
 }
 if(direction===null)return null;
 const zones=[],beat=duration/3;
 for(let i=0;i<3;i++){const j=reverse?2-i:i;zones.push({shape:"sector",x:ox,y:oy,r:radii[j+1],w:radii[j+1]-radii[j],a:direction+Math.PI,arc:Math.PI-gap,t:i*beat,d:i===2?duration-i*beat:beat});}
 return {zones,ox,oy,direction,gap,inner:radii[0],outer:radii[3],reverse};
}
// The distant finale uses the same three ordered widths and damage budget,
// but tunes the resonant floor to the current player before the final lock.
// The service-chime planner remains the original fixed-radius function.
const CathedralFarResonance=(()=>{
 const eligible=(e,serial)=>map===5&&e.finalGuardian&&e.guardianId==="cathedral"&&e.phase>=2&&(serial%2===1||dist(e,p)>=365)&&GuardianArena.active();
 const outerThreat=e=>eligible(e,e.guardianAttackSerial)&&dist(e,p)>=185;
 const lockAt=.74,gap=.58;
 function safeWalk(target,point,zones,ar,seconds){
  // Conservative actual walking budget; a current burst never makes a plan legal.
  const slow=time<(target.nightSlowUntil||0)?.76:1;
  const budget=Math.max(0,target.speed||0)*slow*CursedVows.movement()*Math.max(0,seconds-.07)-3;
  const dx=point.x-target.x,dy=point.y-target.y,len=Math.hypot(dx,dy);
  if(len>budget||Math.hypot(point.x-ar.x,point.y-ar.y)>ar.radius-13||LocationGeometry.blocked(5,point.x,point.y,12)||LocationGeometry.firstBlock(5,target.x,target.y,dx,dy,12))return false;
  for(const a of [null,0,Math.PI/2,Math.PI,-Math.PI/2]){
   const x=point.x+(a===null?0:Math.cos(a)*7),y=point.y+(a===null?0:Math.sin(a)*7);
   if(zones.some(q=>insideBossZone(q,x,y)))return false;
  }
  // Existing mobs are real hazards, not phantom terrain. Do not select a
  // marked destination already occupied by an enemy or another warning.
  for(const other of enemies){
   if(other.dead||other===guardianRun.enemy)continue;
   if(Math.hypot(point.x-other.x,point.y-other.y)<(other.big?29:19))return false;
   if((other.warn>0||other.specialActive>0)&&(other.specialZones||[]).some(q=>insideBossZone(q,point.x,point.y)))return false;
  }
  return true;
 }
 function plan(e,target,serial,duration,ar=GuardianArena.snapshot(),previous=null){
  if(!eligible(e,serial)||!ar.active||ar.map!==5)return null;
  const radius=dist(e,target);if(radius<185)return null;
  const angle=Math.atan2(target.y-e.y,target.x-e.x),reverse=e.phase===3&&Math.floor(serial/2)%2===1;
  const inner=radius-90,outer=radius+90,beat=duration/3;
  const mx0=previous?target.x-previous.targetX:0,my0=previous?target.y-previous.targetY:0;
  const movement=Math.hypot(mx0,my0)>.01?{x:mx0,y:my0}:{x:target.dx||0,y:target.dy||0};
  const tangent=-Math.sin(angle)*movement.x+Math.cos(angle)*movement.y;
  const side=Math.abs(tangent)>.02?(tangent>0?-1:1):(serial%4===1?1:-1);
  // Keep the hero on the dangerous side of a nearby gap, never in the gap at lock.
  // Search both lateral exits; prefer the one opposite continued orbital motion.
  for(const wallSide of [side,-side])for(const offset of [7,11,15,20]){
   const direction=angle+wallSide*(gap+offset/radius),zones=[];
   for(let i=0;i<3;i++){const j=reverse?2-i:i;zones.push({shape:"sector",x:e.x,y:e.y,r:inner+(j+1)*60,w:60,a:direction+Math.PI,arc:Math.PI-gap,t:i*beat,d:i===2?duration-i*beat:beat});}
   if(!zones.some(q=>insideBossZone(q,target.x,target.y)))continue;
   for(const dr of [0,-5,5,-12,12]){
    const a=angle+wallSide*(offset+10)/radius,r=radius+dr,safe={x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r};
    if(safeWalk(target,safe,zones,ar,lockAt))return {zones,ox:e.x,oy:e.y,direction,gap,inner,outer,reverse,far:true,locked:false,lockAt,serial,safe,targetX:target.x,targetY:target.y};
   }
  }
  return null;
 }
 function update(e,nextWarn){
  const q=e.cathedralResonance;if(!q?.far||q.locked)return true;
  const moved=q.targetX!==p.x||q.targetY!==p.y;
  const next=moved?plan(e,p,q.serial,e.specialDuration,GuardianArena.snapshot(),q):q;
  // Never preserve obsolete material when the safe exit has become blocked.
  if(!next){e.cathedralResonance=null;e.specialZones=[];e.warn=0;e.specialActive=0;e.attackAnim=0;e.attack=.75;return false;}
  e.cathedralResonance=next;e.specialZones=next.zones;
  if(nextWarn<=next.lockAt){
   if(!safeWalk(p,next.safe,next.zones,GuardianArena.snapshot(),nextWarn)){
    e.cathedralResonance=null;e.specialZones=[];e.warn=0;e.specialActive=0;e.attackAnim=0;e.attack=.75;return false;
   }
   next.locked=true;e.specialName=next.reverse?"ОБРАТНОЕ ЭХО · ПРОСВЕТ":"ЗВОН СВОДА · ПРОСВЕТ";
  }
  return true;
 }
 return Object.freeze({eligible,outerThreat,plan,update});
})();
function cathedralResonance(e,serial,duration){
 if(map!==5||!e.finalGuardian||e.guardianId!=="cathedral"||serial%2!==1&&!CathedralFarResonance.eligible(e,serial)||!GuardianArena.active())return null;
 if(CathedralFarResonance.eligible(e,serial)&&dist(e,p)>=185)return CathedralFarResonance.plan(e,p,serial,duration);
 return cathedralWavePlan(e.x,e.y,e.phase,serial,duration,p,GuardianArena.snapshot());
}
// One ritual replaces an ordinary cast; two visible tombs release ordinary
// royal bodies. They never inherit boss health or grant repeatable rewards.
function necropolisRitual(e){
 if(map!==6||!e.finalGuardian||e.guardianId!=="necropolis"||e.phase<2||e.royalRitualUsed||!GuardianArena.active())return null;
 const ar=GuardianArena.snapshot(),base=Math.atan2(p.y-e.y,p.x-e.x),points=[];
 for(const side of [-1,1]){
  let found=null;
  for(const distance of [150,180,210,120]){
   for(const turn of [1.12,1.45,.8,1.85,2.1,2.5]){
    const a=base+side*turn,x=p.x+Math.cos(a)*distance,y=p.y+Math.sin(a)*distance;
    if(Math.hypot(x-ar.x,y-ar.y)>ar.radius-28||LocationGeometry.blocked(map,x,y,23)||LocationGeometry.firstBlock(map,x,y,p.x-x,p.y-y,11)||dist({x,y},e)<80||points.some(o=>dist(o,{x,y})<100))continue;
    found={x,y,type:side===-1?33:34};break;
   }
   if(found)break;
  }
  if(!found)return null;points.push(found);
 }
 return points;
}
function releaseRoyalRetainers(e){
 const q=e.royalTombs;if(!q||e.dead)return;const sealed=typeof NecropolisEpitaphs!=="undefined"?NecropolisEpitaphs.consumeRitual(e):null;e.royalRitualUsed=true;
 const bp=balanceProfile();let released=null;
 for(const pos of q){
  if(pos===sealed)continue;
  const values=EnemyTypes.get(pos.type).stats(time),hp=values[0]*diff[level][1]*(1+time/bp.hpClock)*mapThreat();
  // Actual normal species stats, but half contact power and a visible grace interval.
  const mob={...pos,hp,max:hp,speed:enemyMovementSpeed(pos.type,false,values),damage:.5*values[2]*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(1+(mapThreat()-1)*.35),dead:false,big:false,royalRetainer:true,royalUntil:time+14,frozen:1.1,hit:0,bladeCD:0,shootCD:1.8,nightCD:2.4,warn:0,attackAnim:0,shieldFlash:0};
  EnemyTypes.get(mob.type).init?.(mob,{big:false,time,level,map});
  enemies.push(mob);released=mob;GameEvents.emit("enemy:spawn",mob);particle(mob.x,mob.y,"#d8c29a",12);
 }
 e.royalTombs=null;
 if(sealed&&released&&typeof NecropolisEpitaphs!=="undefined")NecropolisEpitaphs.recordReplay(e,sealed,released);
}
function retireRoyalRetainers(){if(guardianRun.enemy?.royalTombs)guardianRun.enemy.royalTombs=null;for(const mob of enemies)if(mob.royalRetainer&&!mob.dead)retireEnemy(mob);}
// The Regent watches during the first half of the usual warning, then
// locks a visible ray. Parallel strips give a broad beam a true stone shadow.
function abyssJudgment(e,serial,duration){
 if(map!==7||!e.finalGuardian||e.guardianId!=="abyss"||e.phase<2||serial%2!==1||!GuardianArena.active()||dist(e,p)<48)return null;
 const fold=GuardianBattleShifts.foldOrigin(e),origin=fold||e;
 if(LocationGeometry.projectileBlock(7,origin.x,origin.y,0,0,1))return null;
 return {ox:origin.x,oy:origin.y,angle:Math.atan2(p.y-origin.y,p.x-origin.x),locked:false,lockAt:CursedVows.current(p).id==="stone"?.76:.66,duration,echo:e.phase===3,side:Math.floor(serial/2)%2===0?1:-1,fold:!!fold};
}
function abyssJudgeZones(j,a){
 const ar=GuardianArena.snapshot(),zones=[],mainDuration=j.echo?j.duration*.56:j.duration;
 const ray=(angle,t,d,beat)=>{
  const ux=Math.cos(angle),uy=Math.sin(angle);
  for(let i=0;i<6;i++){
   const off=-15+6*i,x=j.ox-uy*off,y=j.oy+ux*off,dx=x-ar.x,dy=y-ar.y,dot=dx*ux+dy*uy;
   const limit=-dot+Math.sqrt(Math.max(0,dot*dot+ar.radius**2-dx*dx-dy*dy)),length=Math.min(385,limit);
   if(length<=32)continue;
   const block=LocationGeometry.projectileBlock(7,x,y,ux*length,uy*length,3.05);
   const clear=block?length*block.t-.02:length;
   if(clear>32)zones.push({shape:"strip",x:x+ux*32,y:y+uy*32,a:angle,len:clear-32,w:3.05,t,d,beat,lane:i});
  }
 };
 ray(a,0,mainDuration,0);
 if(j.echo)ray(a+j.side*Math.PI/2,mainDuration,j.duration-mainDuration,1);
 return zones;
}
function updateAbyssJudgment(e,nextWarn){
 const j=e.abyssJudgment;if(!j||j.locked)return;
 const a=Math.atan2(p.y-j.oy,p.x-j.ox);
 j.angle=a;e.specialAngle=a;e.specialZones=abyssJudgeZones(j,a);
 if(nextWarn>j.lockAt)return;
 // At arena edges, permit ordinary movement out of both known beams.
 // If no reachable sidestep exists, lock an oblique, avoidable direction.
 // The voluntary Stone vow reduces actual walking speed. Its beam locks
 // a little earlier, without extending the cast or changing its damage,
 // and its geometric safety search uses that same slowed speed.
 const ar=GuardianArena.snapshot(),maxStep=Math.max(0,p.speed||0)*j.lockAt*CursedVows.movement(p);
 const safe=zones=>{
  if(!zones.some(q=>insideBossZone(q,p.x,p.y)))return true;
  for(let k=0;k<16;k++){
   const b=k*Math.PI/8,x=p.x+Math.cos(b)*maxStep,y=p.y+Math.sin(b)*maxStep;
   if(Math.hypot(x-ar.x,y-ar.y)>ar.radius-13||LocationGeometry.blocked(7,x,y,12)||LocationGeometry.firstBlock(7,p.x,p.y,x-p.x,y-p.y,12))continue;
   if(!zones.some(q=>insideBossZone(q,x,y)))return true;
  }
  return false;
 };
 if(!safe(e.specialZones)){
  for(const turn of [.4,-.4,.75,-.75,Math.PI]){
   const candidate=abyssJudgeZones(j,a+turn);
   if(safe(candidate)){j.angle=a+turn;e.specialAngle=j.angle;e.specialZones=candidate;break;}
  }
 }
 j.locked=true;e.specialName=j.echo?"ПРИГОВОР · ЭХО":"ПРИГОВОР · ЛУЧ";
}
// Forest final guardian: a rooted arena's alternating siege. The ordinary
// root corridors remain the teaching cast; the alternate actually threatens
// the current target and temporarily narrows the safe outer floor. Geometry
// is a preview until lock, then every beat is the same rendered hit shape.
const ForestGuardianPressure=(()=>{
 const eligible=e=>map===0&&e.finalGuardian&&e.guardianId==="forest"&&GuardianArena.active();
 const outerThreat=e=>eligible(e)&&e.phase>=2&&dist(p,GuardianArena.snapshot())>(e.phase===2?365:330);
 const alternate=(e,serial)=>eligible(e)&&(serial%2===1||dist(e,p)>=365&&outerThreat(e));
 const warning=phase=>phase===1?1.30:1.62,lockAt=phase=>phase===1?.92:1.03;
 function findSafe(zones,target,ar,seconds){
  const speed=Math.max(0,Number(target.speed)||0)*(target===p?CursedVows.movement():1);
  const budget=speed*Math.max(0,seconds-.09)-4;
  if(budget<20)return null;
  const clear=(x,y)=>!zones.some(q=>insideBossZone(q,x,y)||[0,Math.PI/2,Math.PI,-Math.PI/2].some(a=>insideBossZone(q,x+Math.cos(a)*7,y+Math.sin(a)*7)));
  if(clear(target.x,target.y))return {x:target.x,y:target.y};
  const toward=Math.atan2(ar.y-target.y,ar.x-target.x);
  for(const dist of [Math.min(42,budget),Math.min(55,budget),Math.min(68,budget),budget])for(let i=0;i<32;i++){
   const a=toward+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/16,dx=Math.cos(a)*dist,dy=Math.sin(a)*dist,x=target.x+dx,y=target.y+dy;
   if(Math.hypot(x-ar.x,y-ar.y)>ar.radius-13||LocationGeometry.blocked(0,x,y,12)||LocationGeometry.firstBlock(0,target.x,target.y,dx,dy,12)||!clear(x,y))continue;
   return {x,y};
  }
  return null;
 }
 function plan(e,target,serial,ar=GuardianArena.snapshot()){
  if(!eligible(e)||!ar.active||ar.map!==0)return null;
  const phase=e.phase,axis=Math.atan2(target.y-ar.y,target.x-ar.x),aim=Math.atan2(target.y-e.y,target.x-e.x),side=serial%4===1?1:-1;
  if(phase===1){
   const zones=GuardianRules.attack("guardianForest",1,e,target,serial);
   zones.push({shape:"disc",x:target.x,y:target.y,r:29,t:.68,d:.28,forestBeat:"center"});
   const safe=findSafe(zones,target,ar,lockAt(phase));return safe?{zones,safe,aim,targetX:target.x,targetY:target.y,locked:false,lockAt:lockAt(phase),serial,phase}:null;
  }
  const inner=phase===2?365:330,half=phase===2?.28:.25;
  // A brief central eruption followed by an outer-root surge, not a
  // persistent invisible wall. Pick a legal visible escape before announcing.
  const center={shape:"disc",x:target.x,y:target.y,r:phase===2?31:36,t:.08,d:.25,forestBeat:"center"};
  for(const off of [.44,-.44,.34,-.34,.24,-.24,0]){
   const gap=axis+off*side,zones=[{...center}];
   // Later phase adds a second, smaller lateral root in another beat.
   if(phase===3)zones.push({shape:"disc",x:target.x+Math.cos(aim+side*Math.PI/2)*32,y:target.y+Math.sin(aim+side*Math.PI/2)*32,r:22,t:.36,d:.22,forestBeat:"side"});
   zones.push({shape:"sector",x:ar.x,y:ar.y,r:ar.radius,w:ar.radius-inner,a:gap+Math.PI,arc:Math.PI-half,t:phase===2?.67:.85,d:.30,forestBeat:"belt"});
   const safe=findSafe(zones,target,ar,lockAt(phase));if(safe)return {zones,safe,aim,inner,gap,half,targetX:target.x,targetY:target.y,locked:false,lockAt:lockAt(phase),serial,phase};
  }
  return null;
 }
 function apply(e,q){
  e.forestSiege=q;e.specialZones=q.zones;e.specialAngle=q.aim;
  e.specialDuration=Math.max(...q.zones.map(z=>z.t+z.d));
 }
 function begin(e,serial){
  if(!alternate(e,serial))return false;
  const q=plan(e,p,serial);if(!q)return false;
  apply(e,q);e.specialKind="guardianForestSiege";e.specialName=e.phase===1?"ПРОБУЖДЕНИЕ КОРНЕЙ":"ТЕРНОВАЯ ОСАДА · НАВЕДЕНИЕ";
  return true;
 }
 function update(e,nextWarn){
  const q=e.forestSiege;if(!q||q.locked)return true;
  // Rebuild only when the target moves. If a legal safe plan is lost,
  // keep and lock the already announced geometry only when a safe path
  // still exists; otherwise visibly abandon this windup, never surprise.
  const moved=q.targetX!==p.x||q.targetY!==p.y;
  const next=moved?plan(e,p,q.serial):q;
  if(next&&next!==q)apply(e,next);
  if(!next){
   const safe=findSafe(q.zones,p,GuardianArena.snapshot(),q.lockAt);
   if(!safe){e.forestSiege=null;e.specialZones=[];e.warn=0;e.specialActive=0;e.attackAnim=0;e.attack=.75;return false;}
   q.safe=safe;
  }
  const a=e.forestSiege;
  if(!next||nextWarn<=a.lockAt){a.locked=true;e.specialName=e.phase===1?"ПРОБУЖДЕНИЕ КОРНЕЙ":"ТЕРНОВАЯ ОСАДА · ПРОСВЕТ";}
  return true;
 }
 return Object.freeze({eligible,alternate,warning,lockAt,plan,begin,update,outerThreat});
})();

// Cave finale II–III: actual fall route, never a disc-only aim at the
// hero's old position. A preview follows measured movement; a white safe
// marker appears only once every impact is committed. Existing geology,
// contact damage and close-range attacks still use their original rules.
const CaveFinalPressure=(()=>{
 const eligible=e=>map===1&&e.finalGuardian&&e.guardianId==="cave"&&e.phase>=2&&GuardianArena.active()&&!window.CampaignCoop?.active;
 const distant=e=>eligible(e)&&dist(p,e)>=185;
 const warning=()=>1.62,lockAt=()=>1.08;
 function sample(e,dt){
  if(!eligible(e))return;
  const last=e.caveRouteMotion,now={x:p.x,y:p.y,vx:0,vy:0};
  if(last&&dt>0){
   const dx=p.x-last.x,dy=p.y-last.y,limit=Math.max(0,p.speed||0)*dt*1.35;
   if(Math.hypot(dx,dy)<=limit&&!(p.burst>0)){
    now.vx=(last.vx||0)*.32+dx/dt*.68;now.vy=(last.vy||0)*.32+dy/dt*.68;
   }
  }
  e.caveRouteMotion=now;
 }
 function pointClear(zones,x,y){
  return !zones.some(q=>insideBossZone(q,x,y)||[0,Math.PI/2,Math.PI,Math.PI*1.5].some(a=>insideBossZone(q,x+Math.cos(a)*7,y+Math.sin(a)*7)));
 }
 function walkSafe(e,zones,target,ar,seconds){
  // Assume the worst ordinary cave-web slowdown even if the hero is dry
  // now. Never count a dash, invulnerability or attack damage as escape.
  const speed=Math.max(0,p.speed||0)*.70*CursedVows.movement(),budget=speed*Math.max(0,seconds-.08)-3;
  if(budget<30)return null;
  const motion=e.caveRouteMotion||{},a=Math.atan2(motion.vy||p.dy||0,motion.vx||p.dx||1);
  const deposits=typeof CaveSupports!=="undefined"?CaveSupports.points():[];
  const valid=(x,y)=>Math.hypot(x-ar.x,y-ar.y)<=ar.radius-13&&!LocationGeometry.blocked(1,x,y,12);
  const opts=[];
  for(const d of [Math.min(32,budget),Math.min(40,budget),budget])for(let i=0;i<24;i++){
   const angle=a+Math.PI/2+i*Math.PI/12,dx=Math.cos(angle)*d,dy=Math.sin(angle)*d,x=target.x+dx,y=target.y+dy;
   if(!valid(x,y)||LocationGeometry.firstBlock(1,target.x,target.y,dx,dy,12)||!pointClear(zones,x,y))continue;
   if(deposits.some(q=>q.kind==="crystal"&&q.phase!=="spent"&&(q.phase==="warning"||zones.some(z=>insideBossZone(z,q.x,q.y)))&&Math.hypot(x-q.x,y-q.y)<CaveSupports.radius+10&& !LocationGeometry.firstBlock(1,q.x,q.y,x-q.x,y-q.y,0)))continue;
   let crowd=0;
   for(const body of enemies)if(body!==e&&!body.dead){
    const futureX=body.x+(target.x-body.x)*.15,futureY=body.y+(target.y-body.y)*.15;
    const d0=Math.hypot(x-body.x,y-body.y),d1=Math.hypot(x-futureX,y-futureY);
    if(Math.min(d0,d1)<(body.big?37:22))crowd+=body.big?8:2;
   }
   opts.push({x,y,score:crowd+Math.abs(d-34)/60});
  }
  opts.sort((a,b)=>a.score-b.score);
  // A marker already occupied by a dense enemy body is not a fair exit.
  return opts[0]&&opts[0].score<2?{x:opts[0].x,y:opts[0].y}:null;
 }
 function plan(e,target,ar=GuardianArena.snapshot()){
  if(!distant(e)||ar.map!==1)return null;
  const m=e.caveRouteMotion||{},v=Math.hypot(m.vx||0,m.vy||0),speed=Math.min(v,Math.max(0,p.speed||0));
  const moving=speed>8,heading=moving?Math.atan2(m.vy,m.vx):Math.atan2(target.y-e.y,target.x-e.x);
  const rx=target.x-ar.x,ry=target.y-ar.y,rad=Math.hypot(rx,ry),radial=Math.atan2(ry,rx);
  const tangent=rad>95&&moving&&Math.abs(Math.sin(heading-radial))>.82,side=Math.sin(heading-radial)>=0?1:-1;
  function predicted(t){
   const distance=moving?Math.min(200,speed*(lockAt()+t)):0;
   if(tangent){const angle=radial+side*distance/rad;return{x:ar.x+Math.cos(angle)*rad,y:ar.y+Math.sin(angle)*rad};}
   return{x:target.x+Math.cos(heading)*distance,y:target.y+Math.sin(heading)*distance};
  }
  const inArena=(x,y,r)=>Math.hypot(x-ar.x,y-ar.y)<=ar.radius-r-3&&!LocationGeometry.blocked(1,x,y,r);
  const zones=[{shape:"disc",x:target.x,y:target.y,r:25,t:.08,d:.24,caveFall:true}];
  // Three short committed strips approximate the actual curved retreat at
  // medium/far distance. A wall clips each strip; later poses never home.
  const times=e.phase===3?[.29,.53,.78]:[.30,.60];
  for(let i=0;i<times.length;i++){
   const t=times[i],q=predicted(t-.22),r=predicted(t+.28);
   const dx=r.x-q.x,dy=r.y-q.y,len=Math.hypot(dx,dy);
   if(len<5||!inArena(q.x,q.y,15))continue;
   let length=len;
   const hit=LocationGeometry.firstBlock(1,q.x,q.y,dx,dy,15);if(hit)length=Math.max(0,len*hit.t-1);
   while(length>8&&!inArena(q.x+dx/len*length,q.y+dy/len*length,15))length-=4;
   if(length>=8)zones.push({shape:"strip",x:q.x,y:q.y,a:Math.atan2(dy,dx),len:length,w:15,t,d:.28,caveFall:true});
  }
  const safe=walkSafe(e,zones,target,ar,lockAt());if(!safe)return null;
  return {zones,safe,locked:false,lockAt:lockAt(),x:target.x,y:target.y};
 }
 function apply(e,q){
  e.caveFall=q;e.specialZones=q.zones;e.specialKind="guardianCaveFall";e.specialName="КАМНЕПАД · НАВЕДЕНИЕ";
  e.specialDuration=Math.max(...q.zones.map(z=>z.t+z.d));
 }
 function begin(e){if(!distant(e))return false;const q=plan(e,p);if(!q)return false;apply(e,q);return true;}
 function update(e,nextWarn){
  const q=e.caveFall;if(!q||q.locked)return true;
  const next=plan(e,p);
  if(next)apply(e,next);
  else{
   const safe=walkSafe(e,q.zones,p,GuardianArena.snapshot(),Math.min(q.lockAt,nextWarn));
   if(!safe){e.caveFall=null;e.specialZones=[];e.warn=e.specialActive=e.attackAnim=0;e.attack=.75;return false;}
   q.safe=safe;
  }
  if(!next||nextWarn<=e.caveFall.lockAt){e.caveFall.locked=true;e.specialName="КАМНЕПАД · ПРОХОД";}
  return true;
 }
 return Object.freeze({sample,distant,begin,update,warning,plan});
})();

const VillageGuardianPressure=(()=>{
 const eligible=e=>map===2&&e===guardianRun.enemy&&e.finalGuardian&&e.guardianId==="village"&&e.phase>=2&&GuardianArena.active();
 const outerThreat=e=>eligible(e)&&dist(e,p)>=365;
 const warning=()=>1.68,lockAt=()=>1.10;
 function observe(e,dt){
  if(map!==2||e!==guardianRun.enemy)return;
  const last=e.villageMotion;
  const dx=last?p.x-last.x:0,dy=last?p.y-last.y:0,step=Math.hypot(dx,dy),max=Math.max(1,p.speed||70);
  const vx=dt>0&&step<=max*dt*1.9?dx/dt:0,vy=dt>0&&step<=max*dt*1.9?dy/dt:0;
  e.villageMotion={x:p.x,y:p.y,vx,vy};
 }
 function strip(x,y,a,len,w,ar,t,d,riftBeat){
  if(LocationGeometry.blocked(2,x,y,w+1))return null;
  const ux=Math.cos(a),uy=Math.sin(a),radius=ar.radius-w-2,rx=x-ar.x,ry=y-ar.y,b=rx*ux+ry*uy,disc=b*b+radius*radius-rx*rx-ry*ry;
  if(disc<=0||rx*rx+ry*ry>radius*radius)return null;
  len=Math.min(len,-b+Math.sqrt(disc));
  if(len<=0)return null;
  const wall=LocationGeometry.firstBlock(2,x,y,ux*len,uy*len,w+1);
  if(wall)len=Math.max(0,wall.t*len-.25);
  return len>18?{shape:"strip",x,y,a,len,w,t,d,riftBeat}:null;
 }
 function handHazards(){
  const h=guardianRun.arm;
  return h&&!h.dead&&(h.warn>0||h.specialActive>0)?(h.specialZones||[]).filter(q=>h.warn>0||q.t+q.d>=h.specialElapsed):[];
 }
 function findSafe(zones,target,ar){
  const budget=Math.max(0,target.speed||0)*caveSlowFactor()*nightSlowFactor()*CursedVows.movement()*(lockAt()-.12)-4;
  if(budget<20)return null;
  const hand=guardianRun.arm,handZones=handHazards();
  const safe=(x,y)=>!zones.concat(handZones).some(q=>insideBossZone(q,x,y)||[0,Math.PI/2,Math.PI,-Math.PI/2].some(a=>insideBossZone(q,x+Math.cos(a)*7,y+Math.sin(a)*7)));
  const toward=Math.atan2(ar.y-target.y,ar.x-target.x);
  for(const len of [Math.min(43,budget),Math.min(57,budget),budget])for(let i=0;i<32;i++){
   const a=toward+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/16,dx=Math.cos(a)*len,dy=Math.sin(a)*len,x=target.x+dx,y=target.y+dy;
   if(Math.hypot(x-ar.x,y-ar.y)>ar.radius-13||LocationGeometry.blocked(2,x,y,12)||LocationGeometry.firstBlock(2,target.x,target.y,dx,dy,12)||!safe(x,y))continue;
   if(hand&&!hand.dead&&(dist(hand,{x,y})<48||Array.from({length:5},(_,k)=>({x:target.x+dx*(k+1)/5,y:target.y+dy*(k+1)/5})).some(v=>handZones.some(q=>insideBossZone(q,v.x,v.y)))))continue;
   return{x,y};
  }
  return null;
 }
 function plan(e,target,serial){
  if(!eligible(e))return null;
  const ar=GuardianArena.snapshot(),d=dist(e,target),phase=e.phase,a=Math.atan2(target.y-e.y,target.x-e.x),w=phase===2?15:19;
  const first=strip(e.x,e.y,a,d+32,w,ar,.06,.27,0);
  if(!first||!insideBossZone(first,target.x,target.y))return null;
  const m=e.villageMotion,ms=Math.hypot(m?.vx||0,m?.vy||0),moving=ms>8;
  const dir=moving?Math.atan2(m.vy,m.vx):a,side=serial%4<2?1:-1;
  for(const lead of [Math.max(58,ms*1.55),Math.max(46,ms*1.12),38]){
   let cx=target.x+Math.cos(dir)*lead,cy=target.y+Math.sin(dir)*lead,ac=dir;
   // For tangential retreat use locally measured arc, rather than a stale
   // straight-line snapshot that projects the runner outside the ring.
   const rx=target.x-ar.x,ry=target.y-ar.y,rad=Math.hypot(rx,ry);
   if(moving&&rad>90){
    const tangent=(-ry*m.vx+rx*m.vy)/(rad*ms);
    if(Math.abs(tangent)>.78){const turn=clamp(lead/rad,0,.65)*Math.sign(tangent),rot=Math.atan2(ry,rx)+turn;cx=ar.x+Math.cos(rot)*rad;cy=ar.y+Math.sin(rot)*rad;ac=dir+turn;}
   }
   for(const s of [side,-side]){
    const cross=ac+s*Math.PI/2,half=phase===2?58:70;
    const second=strip(cx-Math.cos(cross)*half,cy-Math.sin(cross)*half,cross,half*2,phase===2?14:18,ar,phase===2?.56:.70,.30,1);
    if(!second||!insideBossZone(second,cx,cy))continue;
    const zones=[first,second],safe=findSafe(zones,target,ar);
    if(safe)return{zones,safe,aim:a,targetX:target.x,targetY:target.y,serial,phase,locked:false,lockAt:lockAt()};
   }
  }
  return null;
 }
 function apply(e,q){e.villageRift=q;e.specialZones=q.zones;e.specialAngle=q.aim;e.specialDuration=Math.max(...q.zones.map(z=>z.t+z.d));}
 function cancel(e){e.villageRift=null;e.specialZones=[];e.warn=0;e.specialActive=0;e.attackAnim=0;e.attack=.75;return false;}
 function begin(e,serial){
  if(!eligible(e)||dist(e,p)<205||dist(e,p)<365&&serial%2===0)return true;
  const q=plan(e,p,serial);if(!q)return cancel(e);
  apply(e,q);e.specialKind="guardianVillageRift";e.specialName="КРОВАВЫЙ РАЗЛОМ · НАВЕДЕНИЕ";return true;
 }
 function update(e,nextWarn){
  const q=e.villageRift;if(!q||q.locked)return true;
  const next=plan(e,p,q.serial);if(!next)return cancel(e);
  apply(e,next);
  if(nextWarn<=next.lockAt){next.locked=true;e.specialName="КРОВАВЫЙ РАЗЛОМ · ФИКСАЦИЯ";}
  return true;
 }
 return Object.freeze({eligible,warning,plan,begin,update,observe,outerThreat});
})();

const NecropolisGuardianPressure=(()=>{
 const eligible=e=>map===6&&e===guardianRun.enemy&&e.finalGuardian&&e.guardianId==="necropolis"&&e.phase>=2&&e.royalRitualUsed===true&&GuardianArena.active();
 const outerThreat=e=>eligible(e)&&dist(e,p)>=365;
 const warning=()=>1.76,lockAt=()=>1.14;
 function observe(e,dt){
  if(map!==6||e!==guardianRun.enemy)return;
  const prev=e.royalMarchMotion,dx=prev?p.x-prev.x:0,dy=prev?p.y-prev.y:0,step=Math.hypot(dx,dy),max=Math.max(1,p.speed||70);
  const measured=dt>0&&step<=max*dt*1.9;
  e.royalMarchMotion={x:p.x,y:p.y,vx:measured?dx/dt:0,vy:measured?dy/dt:0};
 }
 function band(x,y,a,w,ar,half,t,beat){
  const rr=ar.radius-w-2,rx=x-ar.x,ry=y-ar.y,ux=Math.cos(a),uy=Math.sin(a);
  if(rx*rx+ry*ry>=rr*rr||LocationGeometry.blocked(6,x,y,w+1))return null;
  const b=rx*ux+ry*uy,root=Math.sqrt(b*b+rr*rr-rx*rx-ry*ry);
  function extent(sign,limit){
   let len=Math.min(half,limit);const wall=LocationGeometry.firstBlock(6,x,y,ux*len*sign,uy*len*sign,w+1);
   return wall?Math.max(0,wall.t*len-.25):len;
  }
  const back=extent(-1,b+root),fore=extent(1,-b+root);
  return back+fore>=54?{shape:"strip",x:x-ux*back,y:y-uy*back,a,len:back+fore,w,t,d:.27,marchBeat:beat}:null;
 }
 function hazards(e){
  const out=[];
  for(const mob of enemies){
   if(mob.dead||mob===e)continue;
   if(mob.nightWarn>0||mob.nightActive>0)for(const z of mob.nightZones||[])if(mob.nightWarn>0||z.t+z.d>=mob.nightElapsed)out.push(z);
   if(mob.warn>0||mob.specialActive>0)for(const z of mob.specialZones||[])if(mob.warn>0||z.t+z.d>=mob.specialElapsed)out.push(z);
  }
  for(const q of NightHazards)if(q.life>0&&q.damage>0)out.push({shape:"disc",x:q.x,y:q.y,r:q.radius});
  return out;
 }
 function findSafe(e,target,zones,ar){
  const budget=Math.max(0,target.speed||0)*caveSlowFactor()*nightSlowFactor()*CursedVows.movement()*(lockAt()-.12)-4;
  if(budget<20)return null;
  const threats=hazards(e),royals=enemies.filter(o=>!o.dead&&o.royalRetainer),bodies=enemies.filter(o=>!o.dead&&o!==e&&dist(o,target)<budget+35);
  const inside=(q,x,y)=>insideBossZone(q,x,y),near=(q,x,y)=>inside(q,x,y)||[0,Math.PI/2,Math.PI,-Math.PI/2].some(a=>inside(q,x+Math.cos(a)*7,y+Math.sin(a)*7));
  const toward=Math.atan2(ar.y-target.y,ar.x-target.x);
  for(const len of [Math.min(38,budget),Math.min(52,budget),budget])for(let i=0;i<32;i++){
   const a=toward+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/16,dx=Math.cos(a)*len,dy=Math.sin(a)*len,x=target.x+dx,y=target.y+dy;
   if(Math.hypot(x-ar.x,y-ar.y)>ar.radius-13||LocationGeometry.blocked(6,x,y,12)||LocationGeometry.firstBlock(6,target.x,target.y,dx,dy,12))continue;
   if(zones.some(q=>near(q,x,y))||threats.some(q=>near(q,x,y))||bodies.some(o=>dist(o,{x,y})<(o.big?29:19))||royals.some(o=>dist(o,{x,y})<42))continue;
   const path=Array.from({length:6},(_,k)=>({x:target.x+dx*(k+1)/6,y:target.y+dy*(k+1)/6}));
   if(path.some(v=>royals.some(o=>dist(o,v)<25)||threats.some(q=>inside(q,v.x,v.y)&&!inside(q,target.x,target.y))))continue;
   return{x,y};
  }
  return null;
 }
 function plan(e,target,serial){
  if(!eligible(e))return null;
  const ar=GuardianArena.snapshot(),m=e.royalMarchMotion,v=Math.hypot(m?.vx||0,m?.vy||0),dir=v>8?Math.atan2(m.vy,m.vx):Math.atan2(target.y-e.y,target.x-e.x),count=e.phase===3?3:2,w=e.phase===3?17:15;
  for(const offset of [0,.24,-.24,.48,-.48]){
   const advance=dir+offset,cross=advance+Math.PI/2;
   for(const step of [Math.max(65,v*1.20),Math.max(50,v*.92),46]){
    const zones=[];let ok=true;
    for(let i=0;i<count;i++){
     const x=target.x+Math.cos(advance)*step*i,y=target.y+Math.sin(advance)*step*i;
     const q=band(x,y,cross,w,ar,e.phase===3?112:92,.05+i*.46,i);
     if(!q||!insideBossZone(q,x,y)){ok=false;break;}zones.push(q);
    }
    if(!ok)continue;
    const safe=findSafe(e,target,zones,ar);if(safe)return{zones,safe,aim:advance,serial,targetX:target.x,targetY:target.y,locked:false,lockAt:lockAt()};
   }
  }
  return null;
 }
 function apply(e,q){e.royalMarch=q;e.specialZones=q.zones;e.specialAngle=q.aim;e.specialDuration=Math.max(...q.zones.map(z=>z.t+z.d));}
 function cancel(e){e.royalMarch=null;e.specialZones=[];e.warn=0;e.specialActive=0;e.attackAnim=0;e.attack=.8;return false;}
 function begin(e,serial){
  if(!eligible(e)||dist(e,p)<205||dist(e,p)<365&&serial%2===0)return true;
  const q=plan(e,p,serial);if(!q)return cancel(e);
  apply(e,q);e.specialKind="guardianNecropolisMarch";e.specialName="ПОГРЕБАЛЬНЫЙ МАРШ · НАВЕДЕНИЕ";return true;
 }
 function update(e,nextWarn){
  const q=e.royalMarch;if(!q||q.locked)return true;
  const next=plan(e,p,q.serial);if(!next)return cancel(e);
  apply(e,next);
  if(nextWarn<=next.lockAt){next.locked=true;e.specialName="ПОГРЕБАЛЬНЫЙ МАРШ · ПРОХОД";}
  return true;
 }
 return Object.freeze({eligible,warning,plan,begin,update,observe,outerThreat});
})();

const AbyssFarRift=(()=>{
 const eligible=e=>map===7&&e.finalGuardian&&e.guardianId==="abyss"&&e.phase>=2&&GuardianArena.active()&&!window.CampaignCoop?.active;
 const distant=(e,serial)=>eligible(e)&&serial%2===0&&dist(p,e)>=185;
 const warning=()=>1.68,lockAt=()=>1.13;
 function sample(e,dt){
  if(!eligible(e))return;
  const old=e.abyssRiftMotion,m={x:p.x,y:p.y,vx:0,vy:0};
  if(old&&dt>0&&!(p.burst>0)){
   const dx=p.x-old.x,dy=p.y-old.y;
   if(Math.hypot(dx,dy)<=(p.speed||0)*dt*1.35){m.vx=.32*old.vx+.68*dx/dt;m.vy=.32*old.vy+.68*dy/dt;}
  }
  e.abyssRiftMotion=m;
 }
 function safePoint(e,zones,target,ar,seconds){
  const budget=Math.max(0,p.speed||0)*Math.min(.70,nightSlowFactor())*CursedVows.movement()*Math.max(0,seconds-.08)-3;
  if(budget<28)return null;
  const clear=(x,y)=>!zones.some(q=>insideBossZone(q,x,y)||[0,Math.PI/2,Math.PI,Math.PI*1.5].some(a=>insideBossZone(q,x+Math.cos(a)*7,y+Math.sin(a)*7)));
  const opts=[],a=Math.atan2(e.y-target.y,e.x-target.x);
  for(const d of [Math.min(31,budget),Math.min(42,budget),budget])for(let i=0;i<24;i++){
   const b=a+i*Math.PI/12,dx=Math.cos(b)*d,dy=Math.sin(b)*d,x=target.x+dx,y=target.y+dy;
   if(Math.hypot(x-ar.x,y-ar.y)>ar.radius-13||LocationGeometry.blocked(7,x,y,12)||LocationGeometry.firstBlock(7,target.x,target.y,dx,dy,12)||!clear(x,y))continue;
   if(enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,x,y))))continue;
   let crowd=0;
   for(const body of enemies)if(body!==e&&!body.dead){const fx=body.x+(target.x-body.x)*.15,fy=body.y+(target.y-body.y)*.15;if(Math.min(Math.hypot(x-fx,y-fy),Math.hypot(x-body.x,y-body.y))<(body.big?37:22))crowd+=body.big?8:2;}
   opts.push({x,y,score:crowd+Math.abs(d-34)/60});
  }
  opts.sort((a,b)=>a.score-b.score);
  return opts[0]&&opts[0].score<2?{x:opts[0].x,y:opts[0].y}:null;
 }
 function plan(e,target,serial,ar=GuardianArena.snapshot()){
  if(!distant(e,serial)||ar.map!==7)return null;
  const m=e.abyssRiftMotion||{},speed=Math.min(Math.hypot(m.vx||0,m.vy||0),p.speed||0),moving=speed>8;
  const heading=moving?Math.atan2(m.vy,m.vx):Math.atan2(target.y-e.y,target.x-e.x),rad=Math.hypot(target.x-ar.x,target.y-ar.y),axis=Math.atan2(target.y-ar.y,target.x-ar.x);
  const tangent=rad>95&&moving&&Math.abs(Math.sin(heading-axis))>.82,side=Math.sin(heading-axis)>=0?1:-1;
  function projected(t){const d=moving?Math.min(200,speed*(lockAt()+t)):0;if(tangent){const u=axis+side*d/rad;return{x:ar.x+Math.cos(u)*rad,y:ar.y+Math.sin(u)*rad,a:u+side*Math.PI/2};}return{x:target.x+Math.cos(heading)*d,y:target.y+Math.sin(heading)*d,a:heading};}
  const legal=(x,y,r)=>Math.hypot(x-ar.x,y-ar.y)<=ar.radius-r-3&&!LocationGeometry.blocked(7,x,y,r);
  function mouth(q,t,beat){
   if(!legal(q.x,q.y,16))return null;
   // A narrow tear, not omnidirectional rings: the actual rectangle and
   // open jaws have the same endpoints; terrain truncates its length.
   const ux=Math.cos(q.a),uy=Math.sin(q.a),half=beat===0?22:30,w=beat===0?18:16;
   let left=half,right=half;
   const l=LocationGeometry.firstBlock(7,q.x,q.y,-ux*left,-uy*left,w),r=LocationGeometry.firstBlock(7,q.x,q.y,ux*right,uy*right,w);
   if(l)left*=Math.max(0,l.t-.02);if(r)right*=Math.max(0,r.t-.02);
   while(left>4&&!legal(q.x-ux*left,q.y-uy*left,w))left-=4;
   while(right>4&&!legal(q.x+ux*right,q.y+uy*right,w))right-=4;
   if(left+right<18)return null;
   return {shape:"strip",x:q.x-ux*left,y:q.y-uy*left,a:q.a,len:left+right,w,t,d:.28,riftMouth:beat};
  }
  const first=mouth({x:target.x,y:target.y,a:heading},.08,0);if(!first)return null;
  const zones=[first];for(const [i,t] of (e.phase===3?[.48,.84]:[.48]).entries()){
   let q=projected(t);if(!moving){const a=heading+(i?-.72:.72);q={x:target.x+Math.cos(a)*(42+i*28),y:target.y+Math.sin(a)*(42+i*28),a};}
   const z=mouth(q,t,i+1);if(z)zones.push(z);
  }
  const safe=safePoint(e,zones,target,ar,lockAt());return safe?{zones,safe,locked:false,lockAt:lockAt(),serial}:null;
 }
 function apply(e,q){e.abyssRift=q;e.specialZones=q.zones;e.specialKind="guardianAbyssRift";e.specialName="РАЗЛОМ ТЕНИ · НАВЕДЕНИЕ";e.specialDuration=Math.max(...q.zones.map(z=>z.t+z.d));}
 function begin(e,serial){if(!distant(e,serial))return false;const q=plan(e,p,serial);if(!q)return false;apply(e,q);return true;}
 function update(e,nextWarn){const q=e.abyssRift;if(!q||q.locked)return true;const next=plan(e,p,q.serial);if(next)apply(e,next);else{const safe=safePoint(e,q.zones,p,GuardianArena.snapshot(),Math.min(q.lockAt,nextWarn));if(!safe){e.abyssRift=null;e.specialZones=[];e.warn=e.specialActive=e.attackAnim=0;e.attack=.75;return false;}q.safe=safe;}if(!next||nextWarn<=e.abyssRift.lockAt){e.abyssRift.locked=true;e.specialName="РАЗЛОМ ТЕНИ · ПРОХОД";}return true;}
 return Object.freeze({eligible,distant,sample,warning,begin,update,plan});
})();

// Earned tactical observations in the existing Bestiary. One bounded record
// per actual map/phase/variant, nothing granted for merely opening a menu,
// skipping a phase, killing during wind-up or being protected by invulnerability.
const GuardianFieldNotes=(()=>{
 // The same bestiary dossier records actual one-off turns, never an
 // ordinary enemy kill with a reused model ID, nor acquired knowledge for gold.
 const recurringTips=Object.freeze({
  feast:[2,11,"Несытый мертвец · Пир","Следи за отмеченной добычей. Перехвати живого мертвеца раньше босса.",["fed","denied"],["denied"]],
  gate:[0,6,"Маг печатей · Врата","Пересеки светящуюся печать до её закрытия; иначе маг переместится к отмеченной точке.",["broken","relocated"],["broken"]],
  quiver:[0,5,"Багровый стрелок · Запасной колчан","Перехвати упавший колчан раньше стрелка, чтобы на время задержать его огонь.",["intercepted","retrieved"],["intercepted"]],
  troll:[1,8,"Каменный тролль · Таран опоры","Уйди поперёк предупреждения. После столкновения с опорой тролль ненадолго застрянет.",["freed"],null],
  snare:[3,22,"Трясинный ловчий · Капкан","Обойди поставленный капкан или заведи в него самого ловчего, не наступая первым.",["pinned","hero-sprung","expired"],["pinned","expired"]],
  abbot:[0,1,"Призрачный аббат · Цепь панихиды","Уйди из обозначенного пути живой цепи, а не только из круга под собой.",["procession-complete"],null],
  acid:[1,9,"Кислотный колосс · Сброшенная оболочка","Следи за физической оболочкой отдельно от движущегося колосса и обходи место её приземления.",["shell-landed"],null],
  executioner:[2,10,"Палач · Крюк к опоре","Ориентируйся на опору и дугу тела; смещайся в открытый боковой проход.",["hook-released"],null],
  pavise:[4,25,"Легионер · Щит-заслон","Уйди вбок от щита или за его пределы; легионер остановится о настоящий заслон.",["shattered"],null],
  procession:[5,29,"Монах · Мёртвая процессия","Ищи отмеченного носителя колокола. Его гибель прерывает шествие; иначе уклоняйся от фронтов звука.",["silenced","completed"],null],
  armor:[7,37,"Обсидиановый рыцарь · Раскол доспеха","Две пластины перехватывают снаряды. Обойди их сбоку или разбей, не подходя к вращающемуся железу.",["stripped","completed"],null],
  chain:[4,26,"Осадный арбалетчик · Осадный трос","Уйди вбок от двух болтов до натяжения троса. Возвращающаяся цепь опасна только между движущимися грузами.",["completed"],null],
  shell:[5,30,"Горгулья · Каменная оболочка","После взлёта опасна оставленная оболочка. Уходи поперёк обозначенного каменного пути и не возвращайся к обломкам.",["completed"],null],
  ember:[0,2,"Пепельный палач · Живой уголёк","Пересекай отмеченный уголёк рывком, чтобы отбить его и потушить. Уходи вбок от расходящихся искр.",["quenched","burned-out"],null],
  shield:[0,3,"Падший маршал · Стальной марш","Щит закрывает только переднюю сторону. Уходи вбок и атакуй с открытого фланга либо магией.",["march-ended"],null],
  current:[3,21,"Утопленник · Течение","Не стой в водном канале. Уходи поперёк потока: он толкает и тебя, и обычных врагов.",["water-settled"],null],
  lid:[6,33,"Страж саркофага · Каменная крышка","Крышка действительно перекрывает проход и стрелы. Обойди её по открытому краю, следя за движением стража.",["lid-lowered"],null],
  axle:[6,34,"Костяная колесница · Сломанная ось","Отделившееся колесо становится опорой. Следи за дугой поворачивающей колесницы и уходи за её пределы.",["axle-rejoined"],null],
  lens:[7,38,"Око Бездны · Отделившийся глаз","Луч начинается у видимой линзы на колонне, а не у тела босса. Укройся за реальной кладкой либо выйди из полосы.",["lens-rejoined","occluded"],null]
 });
 function recurringRecords(){const raw=save.guardianFieldNotes?.version===1&&save.guardianFieldNotes.recurring,out={};if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;for(const k of Object.keys(recurringTips)){const rank=Object.hasOwn(raw,k)&&raw[k];if(rank===1||rank===2)out[k]=rank;}return out;}
 const ordinaryKinds=["guardianForest","guardianCave","guardianVillage","guardianSwamp","guardianFortress","guardianCathedral","guardianNecropolis","guardianAbyss"];
 const alternatives=Object.freeze({
  0:["guardianForestSiege"],1:["guardianCaveFall"],2:["guardianVillageRift"],3:["guardianSwampDive","guardianSwampPressure"],4:["guardianFortressGates","guardianFortressShutters"],5:["guardianCathedralResonance","guardianCathedralResonanceReverse"],
  6:["guardianNecropolisRitual","guardianNecropolisMarch"],7:["guardianAbyssJudgment","guardianAbyssRift"]
 });
 const tips=Object.freeze({
  guardianForest:[
   "Шипы растут дорожками к исходной позиции. Между отмеченными рядами остаются промежутки; не беги вдоль дорожки к центру.",
   "Дорожек становится больше. Выбери чистый промежуток до начала ударов и следи за поздними кругами.",
   "В конце отмечается и исходный центр: заранее выйди из шипов, не возвращайся к последнему кругу."],
  guardianForestSiege:[
   "Корни сначала наводятся, затем фиксируют дорожки и поздний круг. Не стой в исходном центре до последнего удара.",
   "Терновая осада сначала отмечает круг под ногами, затем опасный внешний пояс. Выйди в светлый просвет либо в свободную внутреннюю часть до всплеска.",
   "Внешний пояс шире, после первого круга идёт боковой корень. Найди отмеченный просвет или свободный внутренний путь; разметка больше не движется после фиксации."],
  guardianCave:[
   "Сталактиты падают вокруг зафиксированной точки, не следуют за героем. Держись в промежутках между кругами.",
   "К кругам добавляется продольный разлом от тролля. Уходи поперёк линии, учитывая каменные стены.",
   "После кругов и разлома ударит исходный центр. Не возвращайся туда до последнего взрыва."],
  guardianCaveFall:["","Камнепад наводится по маршруту отхода. После светлой фиксации сместись к свободной отметке обычным шагом.","Дольше осыпается маршрут, в том числе по дуге. Не возвращайся к отмеченным камням до последнего удара."],
  guardianVillage:[
   "Два размаха охватывают расходящиеся сектора. Смотри на границы секторов, а не только на тушу старосты.",
   "После потери руки сектор шире, затем идёт ряд кровавых кругов. Пройди между разметкой и не теряй из виду отдельную руку.",
   "Кровавая серия длиннее. Уходи поперёк ряда, дождись конца всех кругов и добей оторванную руку, если она ещё жива."],
  guardianVillageRift:["","Разлом тянется от старосты, второй пересекает путь отхода. После фиксации смещайся в открытый просвет, обходя отдельную руку.","Пересечение шире. Следи за обеими трещинами и реальной преградой; разметка больше не наводится после фиксации."],
  guardianSwamp:[
   "Круги вокруг героя и дуги от патриарха срабатывают последовательно. Ищи сухой свободный проход, не упирайся в берег трясины.",
   "Число кругов и дуг растёт. Уходи через оставленный промежуток, не возвращайся в следующий отмеченный сектор.",
   "Длинная серия дуг и кругов запирает поспешный отход. Сначала выбери реальный сухой путь, затем двигайся по промежуткам."],
  guardianSwampDive:[
   "Пунктир — путь погружения, круг в конце — опасное всплытие. Уходи от круга, не пытайся пересечь непроходимую трясину.",
   "Патриарх всё ещё движется к зафиксированному кругу. Следи за местом всплытия, а не за прежней позицией тела.",
   "В поздней фазе круг всплытия шире. Оставайся на сухом берегу вне отметки."],
  guardianSwampPressure:["","Грязь под ногами, затем полоса вдоль ухода. После фиксации сместись поперёк в отмеченный сухой проход.","Грязевой ряд длиннее и шире. Не продолжай бежать по старому направлению; светлая отметка показывает свободный сухой путь."],
  guardianFortress:[
   "Осадные линии расходятся веером. Каменная кладка останавливает наземные линии; можно уйти в видимую тень стены.",
   "После веера добавляется ряд кругов на земле. Стена не спасает от круга под ногами: смещайся в чистую область.",
   "Веер шире и поздний залп плотнее. Сначала покинь направление огня, затем проверь круги перед следующим движением."],
  guardianFortressShutters:["","Поперечные печные швы следуют за движением до фиксации. После неё уходи в отмеченный свободный проход.","Три шва пересекают путь отхода. Меняй направление до удара, не пробегай вдоль раскалённых следов."],
  guardianFortressGates:[
   "", "Огненные ряды сходятся с двух сторон к исходной точке. Размеченные круги неподвижны; выходи в свободную боковую полосу до последнего удара.",
   "Ворота закрываются тремя сериями. Не жди у стены в отмеченном последнем ряду; выбирай видимую свободную полосу."],
  guardianCathedral:[
   "Линии хора идут из внешних точек внутрь. Смотри на разметку и занимай промежуток между полосами.",
   "После линий приходит дуга вокруг исходной точки. Не возвращайся в её отмеченную часть.",
   "Больше линий и поздняя дуга. Держи безопасный проход до завершения всей серии."],
  guardianCathedralResonance:[
   "Безопасный сектор остаётся незакрашенным, три кольца идут от внутреннего к внешнему. Держись внутри видимого прохода.",
   "Резонанс проходит тремя кольцами. Безопасный сектор фиксирован; не переступай на закрашенную дугу до последнего кольца.",
   "Последние кольца проходят быстрее. Найди открытый сектор уже во время предупреждения."],
  guardianCathedralResonanceReverse:[
   "", "", "Обратное эхо стягивает кольца к центру. Не беги на внутреннюю отмеченную дугу, сохраняй безопасный сектор."],
  guardianNecropolis:[
   "Полосы царя сходятся к исходной точке. Смещайся поперёк ближайшей полосы, не упираясь в саркофаг.",
   "Полос становится больше. Ищи чистый промежуток и не беги вдоль отмеченной линии.",
   "В конце отмечается круг в исходном центре. Не возвращайся туда, даже когда первые полосы уже прошли."],
  guardianNecropolisRitual:[
   "", "Два саркофага выпускают временную свиту после предупреждения. Отмеченные точки — места появления, а не обычный круг урона. Сохрани дистанцию и время для реакции.",
   "Свита появляется из отмеченных саркофагов и исчезнет спустя время, если не убить раньше. Не стой у места появления; прочитанное имя из раннего задания может запечатать один."],
  guardianNecropolisMarch:["","Каменные плиты поднимаются поперёк пути отхода и затем фиксируются. Уходи в чистый проход между ними, учитывая живую свиту.","Третья плита замыкает путь продолжительного отхода. Не беги по прежнему маршруту; смещайся в открытый проход, обходя саркофаги и свиту."],
  guardianAbyss:[
   "Дуги разлома проходят по отмеченным направлениям, затем круги вокруг исходной точки. Выбирай промежуток, а не преследуй босса по дуге.",
   "Дуги длиннее и поздних кругов больше. Дождись последней отметки прежде, чем менять сторону.",
   "Последняя тень расширяет серию. Уходи через чистый участок и береги рывок для поздних кругов."],
  guardianAbyssRift:["","Разломы тени возникают поперёк пути отхода. После светлой фиксации сместись к свободной отметке.","Третий разлом перекрывает продолжение маршрута; выбирай новый путь после фиксации."],
  guardianAbyssJudgment:[
   "", "Луч недолго наводится, затем фиксируется. Дождись явной фиксации, сместись поперёк луча или используй реальную каменную тень.",
   "После зафиксированного луча приходит второе эхо поперёк первого. Проверяй обе полосы; тень каменной колонны действует лишь там, где действительно перекрывает луч."]
 });
 const names=Object.freeze({guardianForestSiege:"Терновая осада",guardianCaveFall:"Камнепад по маршруту",guardianVillageRift:"Кровавый разлом",guardianSwampDive:"Погружение · всплытие",guardianSwampPressure:"Голод трясины",guardianFortressGates:"Огненные ворота",guardianFortressShutters:"Печные затворы",guardianCathedralResonance:"Звон свода",guardianCathedralResonanceReverse:"Обратное эхо",guardianNecropolisRitual:"Царская свита",guardianNecropolisMarch:"Погребальный марш",guardianAbyssJudgment:"Приговор · луч / эхо",guardianAbyssRift:"Разлом тени"});
 const valid=(m,phase,k)=>Number.isInteger(m)&&m>=0&&m<8&&Number.isInteger(phase)&&phase>=1&&phase<=3&&typeof k==="string"&&Object.hasOwn(tips,k)&&!!tips[k][phase-1]&&(ordinaryKinds[m]===k||(alternatives[m]||[]).includes(k));
 const ritual=k=>k==="guardianNecropolisRitual";
 function variant(e){return e.specialKind==="guardianCathedralResonance"&&e.cathedralResonance?.reverse?"guardianCathedralResonanceReverse":e.specialKind;}
 function actualName(m,phase,k){if(k==="guardianForestSiege"&&phase===1)return "Пробуждение корней";if(k==="guardianAbyssJudgment")return phase===3?"Приговор · эхо":"Приговор · луч";return names[k]||(k==="guardianSwamp"&&phase===1?GuardianRules.profiles[m].names[1]:GuardianRules.profiles[m].names[phase-1]);}
 function records(){
  const raw=save.guardianFieldNotes,out={};if(raw?.version!==1||!raw.maps||typeof raw.maps!=="object"||Array.isArray(raw.maps))return out;
  for(let m=0;m<8;m++){
   const land=Object.hasOwn(raw.maps,m)&&raw.maps[m];if(!land||typeof land!=="object"||Array.isArray(land))continue;
   for(let phase=1;phase<=3;phase++)for(const k of [ordinaryKinds[m],...(alternatives[m]||[])]){
    if(!valid(m,phase,k))continue;const row=Object.hasOwn(land,phase)&&land[phase];
    if(!row||typeof row!=="object"||Array.isArray(row)||!Object.hasOwn(row,k))continue;const rank=row[k];
    if(rank===1||rank===2&&!ritual(k))((out[m]??={})[phase]??={})[k]=rank;
   }
  }return out;
 }
 const current=(m=map)=>records()[m]||{};
 const ownCount=(rows,m)=>[1,2,3].filter(phase=>Object.keys(rows[m]?.[phase]||{}).length).length;
 const count=(rows=records())=>Array.from({length:8},(_,m)=>ownCount(rows,m)).reduce((a,b)=>a+b,0);
 let run=null,pending=null;const recurringPending=new Map();
 const ordinary=()=>!window.CampaignCoop?.active&&!p?.challenge&&!chosenChallenge&&!Expedition.active();
 function begin(data){run=data.ownerId==="solo"&&ordinary()&&CampaignProgress.valid(data.map)?{map:data.map,hero:data.hero,difficulty:data.difficulty,learned:{},recurring:{},settled:false}:null;pending=null;recurringPending.clear();}
 const sameRun=()=>!!(run&&!run.settled&&ordinary()&&run.map===map&&run.hero===hero&&run.difficulty===level);
 function genuine(e){return sameRun()&&state==="play"&&p.hp>0&&e===guardianRun.enemy&&!e.dead&&!e.echoTrial&&e.finalGuardian&&e.guardianMap===map&&GuardianArena.active();}
 function warned(e){
  if(!genuine(e))return;const k=variant(e);
  pending=valid(map,e.phase,k)?{e,serial:e.guardianAttackSerial,phase:e.phase,k,activated:false}:null;
 }
 function activated(e){if(pending?.e===e&&genuine(e)&&pending.serial===e.guardianAttackSerial&&pending.phase===e.phase&&pending.k===variant(e))pending.activated=true;}
 function complete(e){
  const q=pending;pending=null;
  if(!q||!q.activated||q.e!==e||!genuine(e)||q.serial!==e.guardianAttackSerial||q.phase!==e.phase||q.k!==variant(e)||!(e.specialDuration>0)||e.specialElapsed+1e-6<e.specialDuration||e.warn>0||e.specialActive>0)return false;
  const isRitual=ritual(q.k),actual=e.specialZones||[];
  // A clipped-to-empty attack is not a witnessed strike. Royal retainer
  // ritual is deliberately separate: real native release, never a dodge.
  if(isRitual?!e.royalRitualUsed:!actual.length||!actual.every(z=>z.fired===true))return false;
  const rank=!isRitual&&!e.specialHit?2:1,phase=run.learned[q.phase]??={};
  if((phase[q.k]||0)<rank)phase[q.k]=rank;return true;
 }
 function recurringGenuine(e,k){const d=recurringTips[k];return !!(d&&sameRun()&&state==="play"&&p.hp>0&&e?.big&&!e.dead&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge&&!e.morbiusBoss&&enemies.includes(e)&&map===d[0]&&e.type===d[1]&&(e.bossKind==="martyr"||e.bossKind==="mapRecurring"));}
 function recurringStarted(v,fixed){const e=v?.boss,k=fixed||v?.kind;if(recurringGenuine(e,k))recurringPending.set(e,k);}
 function recurringEnded(v,fixed){const e=v?.boss,k=fixed||v?.kind,seen=recurringPending.get(e);if(seen!==k)return;recurringPending.delete(e);if(!recurringGenuine(e,k))return;const d=recurringTips[k];if(!d[4].includes(v.result))return;const rank=(k==="current"?v.pushed===0:["lid","axle","lens"].includes(k)?v.contact===false:d[5]?d[5].includes(v.result):v.hit===false)?2:1;run.recurring[k]=Math.max(run.recurring[k]||0,rank);}
 function settle(){
  const result={newCount:0,clearCount:0,recurringNew:0,recurringRead:0};
  if(!sameRun())return result;run.settled=true;pending=null;recurringPending.clear();
  const out=records();
  for(const [phase,row] of Object.entries(run.learned))for(const [k,rank] of Object.entries(row)){
   if(!valid(map,Number(phase),k)||rank!==1&&rank!==2||ritual(k)&&rank===2)continue;
   const dest=(out[map]??={})[phase]??={},old=dest[k]||0;
   if(rank>old){if(!old)result.newCount++;if(rank===2)result.clearCount++;dest[k]=rank;}
  }
  const recurring=recurringRecords();for(const [k,rank] of Object.entries(run.recurring)){const old=recurring[k]||0;if(rank>old){if(!old)result.recurringNew++;if(rank===2)result.recurringRead++;recurring[k]=rank;}}
  if(result.newCount||result.clearCount||result.recurringNew||result.recurringRead){save.guardianFieldNotes={version:1,maps:out};if(Object.keys(recurring).length)save.guardianFieldNotes.recurring=recurring;}
  return result;
 }
 function recurringMarkup(){const rows=recurringRecords();return `<details class="pause-build-card" style="border-color:#a6895e;margin:8px 0 15px;padding:8px 12px"><summary style="cursor:pointer;min-height:44px;font-weight:bold;color:#efd3a7">♜ ОСОБЫЕ ПРИЁМЫ БОССОВ · ${Object.keys(rows).length}/${Object.keys(recurringTips).length}</summary><p style="font-size:12px">Записи открываются после реально пережитого или сорванного приёма в обычном забеге. Не дают усилений.</p>${Object.entries(recurringTips).filter(([k])=>rows[k]).map(([k,d])=>`<div style="border-top:1px solid #62523a;margin:5px 0;padding:7px 0"><b>${d[2]}</b><small style="display:block;line-height:1.45">${d[3]}</small><small style="color:${rows[k]===2?"#9ac394":"#b9aa94"}">${rows[k]===2?"✓ УСПЕШНО ПРОЧИТАН":"ПРИЁМ НАБЛЮДАЛСЯ"}</small></div>`).join("")||"<small>Пока нет полевых записей.</small>"}</details>`;}
 function markup(){
  const rows=records(),learned=count(rows);
  return `<details class="pause-build-card" style="border-color:#a6895e;margin:8px 0 15px;padding:8px 12px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between;font-weight:bold;color:#efd3a7"><span>♛ ДОСЬЕ ХРАНИТЕЛЕЙ · ${learned}/24 ФАЗ</span><span>›</span></summary><p style="font-size:12px">Заметки появляются после реально завершённых приёмов в обычном забеге, даже если ты погиб позже. Не дают усилений. «Не задела разметка» означает отсутствие контакта с зоной, а не поглощение удара щитом.</p>${CampaignProgress.maps.map(m=>{
   const known=ownCount(rows,m.id),seen=known>0||CampaignProgress.isCleared(m.id),q=rows[m.id]||{};
   return `<details class="pause-build-card" style="margin:5px 0;padding:7px 10px"><summary style="cursor:pointer;min-height:39px;display:flex;align-items:center;justify-content:space-between;color:#e3cca7;font-weight:bold"><span>${m.mark} ${m.name} · ${known}/3</span><span>›</span></summary><small>${seen?GuardianRules.profiles[m.id].title:CampaignProgress.isUnlocked(m.id)?"Хранитель ещё не изучен":"Земля ещё не открыта"}</small>${[1,2,3].map(phase=>{
    const notes=Object.entries(q[phase]||{}),id=m.id*3+phase-1;
    // Present the native body only for a phase backed by an actual field note.
    // A clear flag alone does not reveal the later forms. Static CSS atlas;
    // neither gameplay art nor regional loaders are consulted from this menu.
    const badge=notes.length?`<span class="guardian-phase-portrait" aria-hidden="true" data-guardian-phase="${m.id}:${phase}" style="--phase-x:${-72*(id%6)}px;--phase-y:${-72*Math.floor(id/6)}px"></span>`:"";
    return `<div style="border-top:1px solid #62523a;margin:5px 0 0;padding:6px 0">${badge?'<div class="guardian-phase-observed">'+badge+'<div>':''}<b>ФАЗА ${["","I","II","III"][phase]}</b>${notes.length?notes.map(([k,rank])=>`<div style="padding:5px 0"><small class="gold" style="font-size:12px;line-height:1.35"><b>${actualName(m.id,phase,k)}</b></small><small style="font-size:12px;line-height:1.45;display:block">${tips[k][phase-1]}</small><small style="font-size:11px;line-height:1.4;color:${rank===2?"#9ac394":"#b9aa94"}">${rank===2?"✓ РАЗМЕТКА НЕ ЗАДЕЛА":ritual(k)?"✓ РИТУАЛ НАБЛЮДАЛСЯ":"ПРИЁМ НАБЛЮДАЛСЯ"}</small></div>`).join(""):"<small style=\"font-size:12px\">Ещё нет полевой записи.</small>"}${badge?"</div></div>":""}</div>`;
   }).join("")}</details>`;
  }).join("")}</details>`;
 }
 GameEvents.on("run:beforeStart",()=>{run=pending=null;recurringPending.clear();});GameEvents.on("run:started",begin);
 for(const [event,key] of [["feast","feast"],["seal-gate","gate"],["shift",null],["pressure-turn",null],["late",null],["siege-shell",null],["distinct",null],["crypt-turn",null]]){GameEvents.on("boss:"+event+"-start",v=>recurringStarted(v,key));GameEvents.on("boss:"+event+"-end",v=>recurringEnded(v,key));}
 GameEvents.on("boss:warn",warned);GameEvents.on("boss:attack",activated);GameEvents.on("boss:phase",e=>{if(pending?.e===e)pending=null;});
 return Object.freeze({records,current,count,complete,settle,markup,recurringMarkup,recurringRecords});
})();

function beginGuardianWarning(e){
 e.villageRift=null;e.royalMarch=null;
 const q=e.guardianProfile;e.specialKind=q.kind;e.specialName=q.names[e.phase-1];e.specialType=e.phase;
 e.specialOX=e.x;e.specialOY=e.y;e.tx=p.x;e.ty=p.y;e.specialAngle=Math.atan2(p.y-e.y,p.x-e.x);
 e.specialDamage=q.damage*(1+(e.phase-1)*.12);
 const serial=e.guardianAttackSerial++;e.forestSiege=null;
 const swamp=typeof SwampPatriarch!=="undefined"&&SwampPatriarch.is(e);if(swamp){e.swampDive=null;e.swampPressure=null;}
 const pressure=swamp&&SwampPatriarch.pressureEligible(e);
 if(pressure&&!SwampPatriarch.beginPressure(e,p,serial)){e.guardianAttackSerial--;e.warn=e.specialActive=e.attackAnim=0;e.specialZones=[];e.attack=.75;return;}
 const diving=swamp&&!pressure&&serial%2===0&&SwampPatriarch.begin(e,p);
 if(!diving&&!pressure){e.specialZones=GuardianRules.attack(q.kind,e.phase,e,p,serial);if(swamp&&e.phase===1)e.specialName=q.names[1];}
 e.specialDuration=Math.max(...e.specialZones.map(z=>z.t+z.d));
 ForestGuardianPressure.begin(e,serial);
 e.caveFall=null;CaveFinalPressure.begin(e);
 if(CaveFinalPressure.distant(e)&&dist(p,e)>=365&&!e.caveFall){e.guardianAttackSerial--;e.specialZones=[];e.attack=.75;return;}
 if(!VillageGuardianPressure.begin(e,serial))return;
 if(e.guardianId==="abyss"&&e.finalGuardian){
  e.abyssRift=null;
  const judgment=abyssJudgment(e,serial,e.specialDuration);e.abyssJudgment=judgment;
  if(judgment){e.specialKind="guardianAbyssJudgment";e.specialName=judgment.fold?"ВЗГЛЯД ИЗ ВРАТ":"ВЗГЛЯД · НАВЕДЕНИЕ";if(judgment.fold){e.specialOX=judgment.ox;e.specialOY=judgment.oy;}e.specialZones=abyssJudgeZones(judgment,judgment.angle);}
  else if(AbyssFarRift.distant(e,serial)&&!AbyssFarRift.begin(e,serial)){e.guardianAttackSerial--;e.specialZones=[];e.attack=.75;return;}
 }
 const tombs=necropolisRitual(e);
 if(tombs){e.royalTombs=tombs;e.specialKind="guardianNecropolisRitual";e.specialName="ЦАРСКАЯ СВИТА";e.specialZones=[];}
 else if(!NecropolisGuardianPressure.begin(e,serial))return;

 if(e.guardianId==="cathedral"&&e.finalGuardian){
  const resonance=cathedralResonance(e,serial,e.specialDuration);e.cathedralResonance=resonance;
  if(resonance){e.specialKind="guardianCathedralResonance";e.specialName=resonance.far?"РЕЗОНАНС · НАВЕДЕНИЕ":resonance.reverse?"ОБРАТНОЕ ЭХО":"ЗВОН СВОДА";e.specialZones=resonance.zones;}
  else if(CathedralFarResonance.eligible(e,serial)&&dist(e,p)>=185){e.specialZones=[];e.warn=0;e.specialActive=0;e.attackAnim=0;e.attack=.75;if(dist(e,p)>=365)e.guardianAttackSerial=serial;return;}
 }
 if(map===4&&typeof FortressSiege!=="undefined"&&FortressSiege.physicalKind(q.kind)){
  e.fortressShutters=null;
  const shutters=FortressSiege.beginShutters(e,serial);
  const gates=shutters?null:FortressSiege.fireGates(e,p,serial,e.specialDuration);
  if(gates){e.specialKind="guardianFortressGates";e.specialName="ОГНЕННЫЕ ВОРОТА";e.specialZones=gates;}
  else if(!shutters){if(dist(e,p)>=365){e.warn=0;e.specialActive=0;e.specialZones=[];e.attack=.9;return;}e.specialZones=FortressSiege.clip(q.kind,e.specialZones,e,map);}
 }
 e.specialElapsed=0;e.specialHit=false;e.specialActive=0;
 e.warnMax=e.swampPressure?.warning??(e.royalMarch?NecropolisGuardianPressure.warning():e.abyssRift?AbyssFarRift.warning():e.villageRift?VillageGuardianPressure.warning():e.caveFall?CaveFinalPressure.warning():e.forestSiege?ForestGuardianPressure.warning(e.phase):1.30-(e.phase-1)*.04);e.warn=e.warnMax;e.attackAnim=0;GameEvents.emit("boss:warn",e);
}
function updateFinalGuardian(e,dt,n){
 if(e.dead||e.frozen>0)return;
 AcidColossus.sample(e,dt);GargoyleIntercept.sample(e,dt);if(typeof LateRecurringPursuit!=="undefined")LateRecurringPursuit.sample(e,dt);
 CaveFinalPressure.sample(e,dt);
 VillageGuardianPressure.observe(e,dt);
 NecropolisGuardianPressure.observe(e,dt);
 AbyssFarRift.sample(e,dt);
 maybeDetachGuardianArm(e);
 const phase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 if(e.guardianId==="fortress"&&phase!==e.phase)e.fortressShutters=null;
 if(phase!==e.phase&&!(typeof SwampPatriarch!=="undefined"&&SwampPatriarch.active(e))){e.phase=phase;if(e.latePursuit&&typeof LateRecurringPursuit!=="undefined")LateRecurringPursuit.cancel(e);if(e.gargoyleIntercept){e.gargoyleIntercept=null;e.gargoyleLift=0;}e.acidTrack=null;e.royalMarch=null;e.abyssRift=null;e.villageRift=null;e.caveFall=null;e.forestSiege=null;e.swampPressure=null;if(e.cathedralResonance?.far)e.cathedralResonance=null;if(e.royalTombs)e.royalTombs=null;if(e.abyssJudgment)e.abyssJudgment=null;e.warn=0;e.specialActive=0;e.attackAnim=0;e.attack=.9;GameEvents.emit("boss:phase",e);toast(e.bossTitle+" · ФАЗА "+phase);particle(e.x,e.y,e.specialColor,22);}
 RegionalGuardianPhases.advance(e,dt);
 if(GuardianTransformations.advance(e,dt))return;
 if(e.warn>0&&e.fortressShutters&&!FortressSiege.trackShutters(e,dt,Math.max(0,e.warn-dt)))return;
 if(e.warn>0){if(e.latePursuit&&!LateRecurringPursuit.aim(e,Math.max(0,e.warn-dt)))return;if(e.gargoyleIntercept&&!GargoyleIntercept.aim(e,Math.max(0,e.warn-dt)))return;if(e.acidTrack&&!AcidColossus.aim(e,Math.max(0,e.warn-dt)))return;if(e.royalMarch&&!NecropolisGuardianPressure.update(e,Math.max(0,e.warn-dt)))return;if(e.abyssRift&&!AbyssFarRift.update(e,Math.max(0,e.warn-dt)))return;if(e.villageRift&&!VillageGuardianPressure.update(e,Math.max(0,e.warn-dt)))return;if(e.caveFall&&!CaveFinalPressure.update(e,Math.max(0,e.warn-dt)))return;if(e.forestSiege&&!ForestGuardianPressure.update(e,Math.max(0,e.warn-dt)))return;if(e.swampPressure&&!SwampPatriarch.updatePressure(e,Math.max(0,e.warn-dt)))return;if(!CathedralFarResonance.update(e,Math.max(0,e.warn-dt)))return;if(e.abyssJudgment)updateAbyssJudgment(e,Math.max(0,e.warn-dt));e.warn-=dt;if(e.warn<=0){finishRecurringSpecial(e);e.attack=4.2-(phase-1)*.36;}return;}
 if(e.specialActive>0){advanceRecurringSpecial(e,dt);if(e.specialActive===0){if(e.royalTombs)releaseRoyalRetainers(e);if(SwampPatriarch.is(e))SwampCrossing.completeDive(e);GuardianFieldNotes.complete(e);}return;}
 e.attack-=dt;if(e.attack<=0&&typeof LateRecurringPursuit!=="undefined"&&LateRecurringPursuit.begin(e))return;if(e.attack<=0&&GargoyleIntercept.begin(e))return;if(e.attack<=0&&AcidColossus.begin(e))return;if(e.attack<=0&&n>=365&&map===4&&e.guardianId==="fortress"&&e.phase>=2&&GuardianArena.snapshot().active){beginGuardianWarning(e);return;}
 if(e.attack<=0&&n>=365&&AbyssFarRift.eligible(e)&&e.guardianAttackSerial%2===1)e.guardianAttackSerial++;
 if(e.attack<=0&&typeof LateRecurringPursuit!=="undefined"&&!LateRecurringPursuit.canNative(e,n)){e.attack=.35;return;}
 if(e.attack<=0&&(n<365||NecropolisGuardianPressure.outerThreat(e)||AbyssFarRift.distant(e,e.guardianAttackSerial)||ForestGuardianPressure.outerThreat(e)||VillageGuardianPressure.outerThreat(e)||CaveFinalPressure.distant(e)||CathedralFarResonance.outerThreat(e)||typeof SwampPatriarch!=="undefined"&&SwampPatriarch.pressureEligible(e,n)))beginGuardianWarning(e);
}
BossTypes.register("finalGuardian",updateFinalGuardian);
function updateGuardianClock(){if(typeof GuardianEcho!=="undefined"&&GuardianEcho.active())return;if(GuardianRules.due(time,guardianRun.spawned)&&!morbiusFight)spawnFinalGuardian();}
function completeGuardianVictory(){
 if(!guardianRun.defeated||state!=="play"||!challengeCanFinish())return false;
 finish(true);return true;
}
GameEvents.on("enemy:death",e=>{
 if(e===guardianRun.enemy&&e.finalGuardian){if(e.guardianId==="necropolis"){e.royalTombs=null;retireRoyalRetainers();}if(e.abyssJudgment)e.abyssJudgment=null;guardianRun.mainDefeated=true;}
 if(guardianRun.mainDefeated&&!guardianRun.defeated&&(!guardianRun.arm||guardianRun.arm.dead)){
  guardianRun.defeated=true;GuardianArena.reset();Economy.guardianReward();
  const g=guardianRun.enemy,id=g.guardianProfile.relic;
  if(!(typeof GuardianEcho!=="undefined"&&GuardianEcho.active())&&!save.relics[id]){save.relics[id]=true;guardianRun.unlocked=id;store();GameEvents.emit("relic:unlocked",{id,map:g.guardianMap});}
 }
 if(e===guardianRun.enemy&&!guardianRun.defeated)toast("☠ СТАРОСТА ПОВЕРЖЕН · ДОБЕЙ ОТОРВАННУЮ РУКУ");
 if(e.big&&!e.miniBoss&&p.relic?.id==="fallenSeal"){p.relic.charged=true;}
 const r=p.relic;if(e.big&&!e.miniBoss&&r?.id==="cinderStandard"){r.nightBuffUntil=time+12;nightRelicCue(r);}
 if(r?.id==="firstEmber"&&!r.nightBursting&&!e.royalRetainer){
  r.nightKills=(r.nightKills||0)+1;
  if(r.nightKills>=50){r.nightKills=0;r.nightBursting=true;r.shockX=p.x;r.shockY=p.y;r.shockUntil=time+.5;
   for(const target of enemies.slice())if(!target.dead&&!ghostPhased(target)&&dist(p,target)<=120&&!LocationGeometry.firstBlock(map,p.x,p.y,target.x-p.x,target.y-p.y,0))hit(target,p.damage*1.2,"fire",{analyticsKind:"relic:firstEmber"});
   r.nightBursting=false;nightRelicCue(r);}
 }

});
function nightRelicCue(r){GameEvents.emit("relic:activation",{id:r.id,x:p.x,y:p.y});particle(p.x,p.y,RelicDefinitions[r.id].color,12);toast(RelicDefinitions[r.id].name.toUpperCase()+" · ГОТОВО");}
function nightRelicDamageFactor(){return p.relic?.id==="cinderStandard"&&time<p.relic.nightBuffUntil?1.18:1;}
function nightRelicIncomingFactor(source){
 const k=source?.kind;
 if(p.relic?.id==="bogLantern"&&["acid","cave-spore","night-venom","night-ember","night-scarab","blood-rain"].includes(k)){GameEvents.emit("relic:activation",{id:"bogLantern",x:p.x,y:p.y});return .70;}return 1;
}
function nightRelicGuard(){
 const r=p.relic;if(r?.id!=="silentBell"||time<(r.nightRelicReadyAt||0))return false;
 r.nightRelicReadyAt=time+60;p.inv=Math.max(.35,p.inv||0);nightRelicCue(r);GameEvents.emit("player:defended",{ownerId:"solo",hero,kind:"silentBell"});return true;
}
GameEvents.on("player:dash",()=>{
 const r=p.relic;if(r?.id!=="graveCrown"||time<(r.nightRelicReadyAt||0))return;
 r.nightRelicReadyAt=time+30;r.shockX=p.x;r.shockY=p.y;r.shockUntil=time+.5;
 for(const e of enemies)if(!e.dead&&!e.big&&!ghostPhased(e)&&dist(p,e)<=100&&!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0))e.relicSlowUntil=Math.max(e.relicSlowUntil||0,time+2);
 nightRelicCue(r);
});
function relicLethalSave(){
 const r=p.relic;if(challengeNoHeal()||p.hp>0||r?.id!=="ancientHeart"||r.used)return false;
 r.used=true;p.max=Math.max(1,p.max*.85);p.hp=Math.max(1,p.max*.28);p.inv=Math.max(p.inv||0,2);window.DeathReview?.revive("Сердце древа");
 GameEvents.emit("relic:activation",{id:r.id,x:p.x,y:p.y});particle(p.x,p.y,"#80d599",24);toast("СЕРДЦЕ ДРЕВА · ЖИЗНЬ СПАСЕНА");return true;
}
function relicAreaDamage(radius,amount,kind){for(const e of enemies.slice())if(!e.dead&&!ghostPhased(e)&&dist(p,e)<=radius)hit(e,amount,kind,{analyticsKind:"relic:"+p.relic?.id});}
GameEvents.on("player:dash",()=>{
 const r=p.relic;if(r?.id!=="fallenSeal"||!r.charged)return;
 r.charged=false;r.shockX=p.x;r.shockY=p.y;r.shockUntil=time+.5;
 relicAreaDamage(112,p.damage*2.4,"gust");GameEvents.emit("relic:activation",{id:r.id,x:p.x,y:p.y});toast("ПЕЧАТЬ ГЛУБИН · УДАРНАЯ ВОЛНА");
});
function updateRunRelic(){
 const r=p.relic;if(r?.id!=="ashenCrown")return;
 if(time>=r.nextAt){r.nextAt=(Math.floor(time/180)+1)*180;r.auraUntil=time+6;r.pulseAt=time;GameEvents.emit("relic:activation",{id:r.id,x:p.x,y:p.y});toast("КРОВАВАЯ КОРОНА · КРОВАВЫЙ ОРЕОЛ");}
 if(time<r.auraUntil&&time>=r.pulseAt){r.pulseAt=time+.5;relicAreaDamage(94,p.damage*.38,"fire");}
}
function relicStatus(){
 const r=p.relic;if(!r?.id)return "";const d=RelicDefinitions[r.id];
 if(d.trial)return d.symbol+" "+(r.id==="executionHourglass"?"СКОРОСТЬ АТАКИ":"СБОР ОПЫТА");
 if(["bogLantern","cinderStandard","silentBell","graveCrown","firstEmber"].includes(r.id)){const label=r.id==="bogLantern"?"ЗАЩИТА":r.id==="cinderStandard"?(time<r.nightBuffUntil?Math.ceil(r.nightBuffUntil-time)+"с":"ЖДЁТ БОССА"):r.id==="firstEmber"?(r.nightKills||0)+"/50":time<(r.nightRelicReadyAt||0)?Math.ceil(r.nightRelicReadyAt-time)+"с":"ГОТОВО";return d.symbol+" "+label;}
 return d.symbol+" "+(r.id==="ancientHeart"?(r.used?"ИСТРАЧЕНО":"ГОТОВО"):r.id==="fallenSeal"?(r.charged?"РЫВОК ГОТОВ":"ЖДЁТ БОССА"):(time<r.auraUntil?"ОРЕОЛ":Math.max(0,Math.ceil(r.nextAt-time))+"с"));
}
function relicArsenal(){const r=p.relic,d=r?.id&&RelicDefinitions[r.id];return d?`<div class="pause-build-section">РЕЛИКВИЯ</div><div class="pause-build-card" style="border-color:${d.color}"><b>${d.symbol} ${d.name}</b><small>${d.description}<br>${relicStatus()}</small></div>`:"";}
