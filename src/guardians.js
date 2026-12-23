// Final guardian encounter and one equipment slot. Permanent unlocks are
// independent of combat state; run relic state is held on the player.
const RelicDefinitions=Object.freeze({
 ancientHeart:{name:"Сердце древнего древа",symbol:"❧",color:"#80d599",map:"Лес проклятых",description:"Один раз спасает от смертельного удара, восстанавливает 28% HP, но уменьшает максимум здоровья на 15%."},
 fallenSeal:{name:"Печать глубин",symbol:"♜",color:"#d4b8ff",map:"Пещера",description:"После каждого убитого босса следующий рывок создаёт ударную волну радиусом 112, наносящую 2,4× урона. Заряды не складываются."},
 ashenCrown:{name:"Кровавая корона",symbol:"♛",color:"#e67279",map:"Кровавая деревня",description:"Каждые 3 минуты на 6 секунд окружает героя кровавым ореолом радиусом 94; враги получают 0,38× урона каждые 0,5 с."}
});
save.relics=Object.fromEntries(Object.keys(RelicDefinitions).map(id=>[id,save.relics?.[id]===true]));
save.equippedRelic=save.relics[save.equippedRelic]?save.equippedRelic:null;
let guardianRun={spawned:false,defeated:false,mainDefeated:false,enemy:null,arm:null,unlocked:null};
function resetGuardians(){guardianRun={spawned:false,defeated:false,mainDefeated:false,enemy:null,arm:null,unlocked:null};}
function initializeRunRelic(player){const id=save.relics[save.equippedRelic]?save.equippedRelic:null;player.relic={id,used:false,charged:false,nextAt:180,auraUntil:0,pulseAt:0,shockUntil:0};}
function equipRelic(id){
 if(state!=="relics"||!(id===null||save.relics[id]===true))return false;
 save.equippedRelic=id;store();openRelics();return true;
}
function openRelics(){
 if(!["menu","relics"].includes(state))return;
 state="relics";
 panel(`<h2>РЕЛИКВИИ ХРАНИТЕЛЕЙ</h2><p>Одна реликвия на весь забег. Открываются навсегда после первой победы над финальным хранителем карты на 30-й минуте.</p><button class="full ${!save.equippedRelic?"selected":""}" onclick="equipRelic(null)">БЕЗ РЕЛИКВИИ</button>${Object.entries(RelicDefinitions).map(([id,d])=>`<button class="full ${save.equippedRelic===id?"selected":""}" ${save.relics[id]?`onclick="equipRelic('${id}')"`:"disabled"}><b style="color:${d.color}">${d.symbol} ${d.name}</b><small>${d.description}<br>${save.relics[id]?(save.equippedRelic===id?"ЭКИПИРОВАНО":"ДОСТУПНА"):"🔒 Победи хранителя · "+d.map}</small></button>`).join("")}<button class="title-start" onclick="main()">В МЕНЮ</button>`);
}
function spawnFinalGuardian(){
 if(guardianRun.spawned||morbiusFight||state!=="play")return null;
 const profile=GuardianRules.profile(map,level),a=Math.atan2(p.dy||0,p.dx||1)+.75,r=Math.min(175,enemySpawnDistance(a,true));
 const e={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,type:profile.type,big:true,finalGuardian:true,
  guardianId:profile.id,guardianMap:map,bossKind:"finalGuardian",bossTitle:profile.title,wave:10,phase:1,hp:profile.hp,max:profile.hp,
  speed:profile.speed,damage:profile.contact,dead:false,hit:0,bladeCD:0,attack:2.4,warn:0,attackAnim:0,specialActive:0,specialZones:[],
  specialColor:profile.color,guardianProfile:profile,guardianAttackSerial:0};
 Object.assign(e,LocationGeometry.free(map,e.x,e.y,24));guardianRun.spawned=true;guardianRun.enemy=e;enemies.push(e);boss=e;soundtrack.setMode("boss");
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
 guardianRun.arm=arm;enemies.push(arm);GameEvents.emit("boss:spawn",arm);GameEvents.emit("guardian:armDetached",{guardian:e,arm});toast("☠ РУКА СТАРОСТЫ ОТОРВАЛАСЬ · МИНИ-БОСС");return arm;
}
function beginGuardianWarning(e){
 const q=e.guardianProfile;e.specialKind=q.kind;e.specialName=q.names[e.phase-1];e.specialType=e.phase;
 e.specialOX=e.x;e.specialOY=e.y;e.tx=p.x;e.ty=p.y;e.specialAngle=Math.atan2(p.y-e.y,p.x-e.x);
 e.specialDamage=q.damage*(1+(e.phase-1)*.12);e.specialZones=GuardianRules.attack(q.kind,e.phase,e,p,e.guardianAttackSerial++);
 e.specialDuration=Math.max(...e.specialZones.map(z=>z.t+z.d));e.specialElapsed=0;e.specialHit=false;e.specialActive=0;
 e.warnMax=1.30-(e.phase-1)*.04;e.warn=e.warnMax;e.attackAnim=0;GameEvents.emit("boss:warn",e);
}
function updateFinalGuardian(e,dt,n){
 if(e.dead||e.frozen>0)return;
 maybeDetachGuardianArm(e);
 const phase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 if(phase!==e.phase){e.phase=phase;e.warn=0;e.specialActive=0;e.attackAnim=0;e.attack=.9;GameEvents.emit("boss:phase",e);toast(e.bossTitle+" · ФАЗА "+phase);particle(e.x,e.y,e.specialColor,22);}
 if(e.warn>0){e.warn-=dt;if(e.warn<=0){finishRecurringSpecial(e);e.attack=4.2-(phase-1)*.36;}return;}
 if(e.specialActive>0){advanceRecurringSpecial(e,dt);return;}
 e.attack-=dt;if(e.attack<=0&&n<365)beginGuardianWarning(e);
}
BossTypes.register("finalGuardian",updateFinalGuardian);
function updateGuardianClock(){if(GuardianRules.due(time,guardianRun.spawned)&&!morbiusFight)spawnFinalGuardian();}
function completeGuardianVictory(){
 if(!guardianRun.defeated||state!=="play"||!challengeCanFinish())return false;
 finish(true);return true;
}
GameEvents.on("enemy:death",e=>{
 if(e===guardianRun.enemy&&e.finalGuardian)guardianRun.mainDefeated=true;
 if(guardianRun.mainDefeated&&!guardianRun.defeated&&(!guardianRun.arm||guardianRun.arm.dead)){
  guardianRun.defeated=true;
  const g=guardianRun.enemy,id=g.guardianProfile.relic;
  if(!save.relics[id]){save.relics[id]=true;guardianRun.unlocked=id;store();GameEvents.emit("relic:unlocked",{id,map:g.guardianMap});}
 }
 if(e===guardianRun.enemy&&!guardianRun.defeated)toast("☠ СТАРОСТА ПОВЕРЖЕН · ДОБЕЙ ОТОРВАННУЮ РУКУ");
 if(e.big&&!e.miniBoss&&p.relic?.id==="fallenSeal"){p.relic.charged=true;}
});
function relicLethalSave(){
 const r=p.relic;if(challengeNoHeal()||p.hp>0||r?.id!=="ancientHeart"||r.used)return false;
 r.used=true;p.max=Math.max(1,p.max*.85);p.hp=Math.max(1,p.max*.28);p.inv=Math.max(p.inv||0,2);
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
 return d.symbol+" "+(r.id==="ancientHeart"?(r.used?"ИСТРАЧЕНО":"ГОТОВО"):r.id==="fallenSeal"?(r.charged?"РЫВОК ГОТОВ":"ЖДЁТ БОССА"):(time<r.auraUntil?"ОРЕОЛ":Math.max(0,Math.ceil(r.nextAt-time))+"с"));
}
function relicArsenal(){const r=p.relic,d=r?.id&&RelicDefinitions[r.id];return d?`<div class="pause-build-section">РЕЛИКВИЯ</div><div class="pause-build-card" style="border-color:${d.color}"><b>${d.symbol} ${d.name}</b><small>${d.description}<br>${relicStatus()}</small></div>`:"";}
