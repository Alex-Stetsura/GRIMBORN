/* GRIMBORN campaign co-op: the HOST RUNS THE ORIGINAL ENGINE continuously.
   This adapter never advances the simulation from an HTTP response. Two
   owner contexts share enemies, world clock and drops, but not player stats,
   weapon cooldowns, projectiles, familiar state or level-up decisions. */
const CampaignCoop=(()=>{
 const A=window.GrimbornCoopNative,VERSION="room-2",LIMIT=300,MAX_FRAME=180000;
 let active=false,role=null,token=null,code="",mode="relay",generation=0,netTimer,session,remoteInput={x:0,y:0,dash:0,ult:0,choice:-1,choiceId:0},remoteAt=0,dashSeq=0,ultSeq=0,lastDash=0,lastUlt=0,choice=-1,choiceId=0,netSeq=0,host=null,guest=null,ownerId="host",selection=null,selectionSerial=0,result=null,chosenHero=0,chosenMap=0,chosenLevel=0,lastFrame=null,previous=null,receivedAt=0,lastFrameSeq=-1,frameSeq=0,frameAt=0,localPrediction=null,localOverlay=false,bootTimer=null,remoteAttack=-1,guestView=null,guestRenderArena=null,prevWeatherSeed=0,weatherSeed=0,netLatency=0,netRate=0,netLast=0,guestPose=null,guestLocalAttack=-1,lastGuestCue=-1;
 const empty=()=>({shots:[],poisonPools:[],zones:[],dragon:null});
 let contexts={host:empty(),guest:empty()},lastChoiceMenu="";
 const clean=(v,depth=0)=>{
  if(v===null||typeof v==="boolean")return v;
  if(typeof v==="number")return Number.isFinite(v)?Math.round(v*100)/100:null;
  if(typeof v==="string")return v.slice(0,120);
  if(!v||depth>=4||typeof v!=="object")return undefined;
  if(Array.isArray(v))return v.slice(0,160).map(x=>clean(x,depth+1));
  if(v instanceof Set||v instanceof Map)return undefined;
  const out={};for(const k of Object.keys(v)){
   if(["__proto__","constructor","prototype","hitTargets","webHits","sourceBoss","immortalBy","shieldTarget","caveHealTarget","target","enemy","targets","arm","enemyRef","hitSet","batWaveHits","hits"].includes(k))continue;
   const val=v[k];if(typeof val==="function")continue;
   const value=clean(val,depth+1);if(value!==undefined)out[k]=value;
  }
  return out;
 };
 const ids=new WeakMap();let entitySerial=0;
 function stamp(o){ids.set(o,++entitySerial);return o;}
 function id(o){let n=ids.get(o);if(!n){n=++entitySerial;ids.set(o,n);}return n;}
 const rows=(v,cap=180)=>v.slice(0,cap).map(o=>({...clean(o),_id:id(o)}));
 function context(which,fn){
  if(ownerId===which)return fn();
  const old=ownerId,oldP=p,oldHero=hero,oldKeys=keys,oldMx=mx,oldMy=my,oldStick=stick,oldShot=shots,oldPoison=poisonPools,oldZones=weaponZones;
  const from=contexts[old],to=contexts[which];from.shots=shots;from.poisonPools=poisonPools;from.zones=weaponZones;
  from.dragon=DragonCompanion.exchange(to.dragon);ownerId=which;p=which==="host"?host:guest;hero=p.heroId;
  shots=to.shots;poisonPools=to.poisonPools;weaponZones=to.zones;keys={};mx=my=0;stick=null;
  try{return fn();}finally{to.shots=shots;to.poisonPools=poisonPools;to.zones=weaponZones;to.dragon=DragonCompanion.exchange(from.dragon);p=oldP;hero=oldHero;keys=oldKeys;mx=oldMx;my=oldMy;stick=oldStick;shots=oldShot;poisonPools=oldPoison;weaponZones=oldZones;ownerId=old;}
 }
 function pair(){return [["host",host],["guest",guest]].filter(x=>x[1]);}
 function live(){return pair().filter(([,v])=>v.hp>0);}
 function other(v){return v===host?guest:host;}
 function clampPath(v,ox,oy,mate){
  if(!mate||Math.hypot(v.x-mate.x,v.y-mate.y)<=LIMIT)return;
  const tx=v.x,ty=v.y;
  // Clip actual path, rather than snapping through solid map obstacles.
  if(Math.hypot(ox-mate.x,oy-mate.y)>LIMIT+.1){v.x=ox;v.y=oy;return;}
  let lo=0,hi=1;for(let i=0;i<16;i++){const t=(lo+hi)/2;if(Math.hypot(ox+(tx-ox)*t-mate.x,oy+(ty-oy)*t-mate.y)<=LIMIT)lo=t;else hi=t;}
  v.x=ox+(tx-ox)*lo;v.y=oy+(ty-oy)*lo;
 }
 function constrain(v,ox,oy){if(active&&role==="host")clampPath(v,ox,oy,other(v));}
 function closestDistance(e){return Math.min(...pair().map(([,v])=>dist(e,v)));}
 function enemyStep(e,fn){let target=live().sort((a,b)=>dist(a[1],e)-dist(b[1],e))[0];if(!target)return;return context(target[0],fn);}
 function bladeHits(e,size,dt){
  const before=e.bladeCD||0;const hitBy=e.coopBladeCD||(e.coopBladeCD={host:before,guest:before});
  for(const [who,v] of live()){e.bladeCD=Math.max(0,(hitBy[who]||0)-dt);context(who,()=>updateBladeHits(e,size));hitBy[who]=e.bladeCD;}
  e.bladeCD=before;
 }
 function enemyShot(b){
  if(b.life<=0)return;
  for(const [who,v] of live().sort((a,b0)=>dist(a[1],b)-dist(b0[1],b))){
   if(context(who,()=>interceptBoneShot(b)))return;
   if(dist(b,v)<13){context(who,()=>takeDamage(b.damage,b));particle(b.x,b.y,"#e98b55",6);b.life=0;return;}
  }
 }
 function bossZone(e,q){
  const hitBy=e.coopBossHits||(e.coopBossHits={});
  for(const [who,v] of live())if(!hitBy[who]&&insideBossZone(q,v.x,v.y)){hitBy[who]=true;context(who,()=>takeDamage(e.specialDamage,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:e.specialOX,y:e.specialOY,kind:"boss-special",sourceBoss:e}));}
 }
 function stepPlayers(dt){
  if(host.hp>0)updatePlayer(dt);else host.hp=0;
  const x=guest.x,y=guest.y;
  if(guest.hp>0)context("guest",()=>{
   const r=performance.now()-remoteAt<850?remoteInput:{...remoteInput,x:0,y:0};
   mx=r.x;my=r.y;const n=Math.hypot(mx,my);if(n>.05){p.dx=mx/n;p.dy=my/n;}
   if(r.dash>lastDash){lastDash=r.dash;dash();}
   if(r.ult>lastUlt){lastUlt=r.ult;ultimate();}
   updatePlayer(dt);
  });
  // Arena entrance can move the host after the partner began moving.
  if(GuardianArena.active())GuardianArena.constrain(guest,x,y);
  for(const [who,v] of pair())if(v.hp<=0){
   const ally=other(v);v.hp=0;v.revive=ally.hp>0&&dist(v,ally)<35&&!LocationGeometry.firstBlock(map,v.x,v.y,ally.x-v.x,ally.y-v.y,0)?(v.revive||0)+dt:0;
   if(v.revive>=2.5){v.hp=v.max*.35;v.inv=2;v.revive=0;particle(v.x,v.y,"#d4c591",21);toast("НАПАРНИК ВОСКРЕШЁН");}
  }
 }
 function guestAcid(dt){
  if(map!==1||guest.hp<=0)return;context("guest",()=>{p.coopAcidCD=Math.max(0,(p.coopAcidCD||0)-dt);let q=AcidTrails.filter(q=>q.life>0&&dist(p,q)<q.radius&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)).sort((a,b)=>b.damage-a.damage)[0];if(q&&p.coopAcidCD<=0&&p.inv<=0){p.coopAcidCD=.60;takeDamage(q.damage,{sourceType:9,sourceBig:!!q.sourceBoss,sourceBoss:q.sourceBoss,x:q.x,y:q.y,kind:"acid"});}});
 }
 function caveRock(q,ox,oy){for(const [who,v] of live()){if(cavePointSegment(v.x,v.y,ox,oy,q.x,q.y)<q.radius+4){context(who,()=>takeDamage(q.damage,{sourceType:13,x:q.x,y:q.y,kind:"cave-rock"}));q.life=0;return true;}}return false;}
 function guestSpore(dt){if(map!==1||guest.hp<=0)return;context("guest",()=>{p.coopSporeCD=Math.max(0,(p.coopSporeCD||0)-dt);let spore=null;for(const q of CaveHazards)if(q.kind!=="rock"&&dist(p,q)<q.radius&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)){if(q.kind==="web")p.caveWebUntil=Math.max(p.caveWebUntil||0,time+.38);else if(!spore||q.damage>spore.damage)spore=q;}if(spore&&p.coopSporeCD<=0&&p.inv<=0){p.coopSporeCD=.65;takeDamage(spore.damage,{sourceType:18,x:spore.x,y:spore.y,kind:"cave-spore"});}});}
 function stepUltimates(dt){for(const [who] of live())context(who,()=>updateHeroUltimate(dt));}
 function stepWeapons(dt){for(const [who] of live())context(who,()=>updateWeapons(dt));}
 function stepShots(dt){for(const [who] of pair())context(who,()=>{updatePlayerShots(dt);recycleExpired(shots,shotPool);});}
 function collectGem(g,dt,bp){
  let target=live().sort((a,b)=>dist(a[1],g)-dist(b[1],g))[0];if(!target)return;
  context(target[0],()=>{let n=dist(p,g);if(n<RunShop.magnet()){const f=Math.min(1,dt*10);g.x+=(p.x-g.x)*f;g.y+=(p.y-g.y)*f;}if(n<11){g.used=true;for(const [who] of live())context(who,()=>{p.xp+=CursedVows.gemXP(g.value*bp.xpScale*(1+p.xpBonus)*encounterModifier("xp"));});}});
 }
 function checkDeaths(){if(host.hp<=0&&guest.hp<=0){finish(false);return true;}return false;}
 function doLevel(who,bp){
  return context(who,()=>{if(p.hp<=0||p.xp<p.need)return null;p.xp-=p.need;p.need=Math.floor(p.need*bp.xpRamp)+3;p.hp=Math.min(p.max,p.hp+p.max*bp.levelHeal);p.lv++;return rollRunUpgradeChoices();});
 }
 function levelUp(bp){
  if(selection)return;
  const hc=doLevel("host",bp),gc=doLevel("guest",bp);if(!hc&&!gc)return;
  selection={id:++selectionSerial,at:performance.now(),host:hc,guest:gc};state="upgrade";release();showChoices();
 }
 const esc=s=>String(s??"").replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]));
 function choicesHtml(choices,title){return '<h2>'+esc(title)+'</h2><p>Оба героя выбирают улучшения. Забег продолжится после выбора.</p>'+choices.map((o,i)=>'<button class="full upgrade-option" onclick="CampaignCoop.pick('+i+')"><span class="upgrade-copy"><b>'+esc(o[0])+'</b><small>'+esc(o[1])+'</small></span></button>').join("");}
 function showChoices(){if(!selection)return;panel(selection.host?.length?choicesHtml(selection.host,"УРОВЕНЬ "+host.lv):'<h2>Ожидание напарника</h2><p>Напарник выбирает улучшение.</p>');}
 function pick(i){
  if(!Number.isInteger(i)||i<0||i>2)return;
  if(role==="guest"){if(!lastFrame?.select||lastFrame.select.id===choiceId&&choice>=0)return;choice=i;choiceId=lastFrame.select.id;panel('<h2>Ожидание напарника</h2><p>Улучшение отправлено.</p>');return;}
  applyChoice("host",i);
 }
 function applyChoice(who,i){
  const choices=selection?.[who];if(!choices?.[i])return;
  context(who,()=>choices[i][2]());selection[who]=null;
  if(!selection.host&&!selection.guest){selection=null;state="play";$("menu").classList.add("hidden");}
  else showChoices();
 }
 function checkChoice(){
  if(!selection)return;
  if(remoteInput.choiceId===selection.id&&remoteInput.choice>=0)applyChoice("guest",remoteInput.choice);
  if(selection&&performance.now()-selection.at>18000){if(selection.host)applyChoice("host",0);if(selection?.guest)applyChoice("guest",0);}
 }
 function participants(){return pair().map(([id,v])=>({id,x:v.x,y:v.y,maxHp:v.max,alive:v.hp>0}));}
 function finish(win){
  if(result)return;result=win?"win":"loss";state="over";release();soundtrack.pause();
  panel('<h2>'+(win?"ПОБЕДА":"ОБА ГЕРОЯ ПАЛИ")+'</h2><p>Время '+clock(time)+' · убийств '+kills+'</p><p>Сетевой тест, сохранения одиночной игры не изменены.</p><button class="full" onclick="CampaignCoop.leave()">В ЛОББИ</button>');
 }
 function setup(d){
  if(active)return;role=d.role||role;map=d.world.map;level=d.world.difficulty;hero=d.world.host.hero;
  // A separate QA run; never write into the solo character's progress.
  save.pendingSoul=null;save.clock=false;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};save.heroBuilds={};save.damage=save.health=save.speed=0;save.ranger={};for(const k of Object.keys(save.classRanks))save.classRanks[k]={};save.chapterMastery={version:1,heroes:{}};save.morbius=true;
  active=true;ownerId="host";result=null;selection=null;contexts={host:empty(),guest:empty()};start();host=p;host.heroId=hero;host.ownerId="host";host.attackAt=-100;
  const h=hero;hero=d.world.guest.hero;createRunPlayer();guest=p;guest.heroId=hero;guest.ownerId="guest";guest.attackAt=-100;
  p=host;hero=h;
  const loc=LocationGeometry.free(map,host.x+48,host.y,12);guest.x=loc.x;guest.y=loc.y;
  weatherSeed=crypto.getRandomValues(new Uint32Array(1))[0];WeatherState.reset(map,weatherSeed);
  // Preserve all main combat; special one-person secret duels are disabled until
  // their interaction/reward contract is made explicitly cooperative.
  morbiusEncounterDone=true;
  if(role==="guest"){p=guest;hero=guest.heroId;ownerId="guest";state="play";guestPose={x:p.x,y:p.y};$("portalEnter").classList.add("hidden");$("sideQuestInteract").classList.add("hidden");}
  else{contexts.host.shots=shots;contexts.host.poisonPools=poisonPools;contexts.host.zones=weaponZones;}
  $("menu").classList.add("hidden");$("pause").textContent="II";updateNetworkLabel();
 }
 GameEvents.on("player:shoot",event=>{if(active&&role==="host"){p.attackAt=time;p.attackAngle=event?.angle??Math.atan2(p.dy,p.dx);}});
 GameEvents.on("run:beforeStart",()=>{if(active)selection=null;});
 function snapshot(force=false){
  if(!active||role!=="host")return null;
  const now=performance.now();if(!force&&lastFrame&&now-frameAt<75)return lastFrame;frameAt=now;
  const he=clean(host),ge=clean(guest),hostDragon=context("host",()=>DragonCompanion.view()),guestDragon=context("guest",()=>DragonCompanion.view());
  const frame={v:1,id:++frameSeq,t:Math.round(time*100)/100,map,level,state,result,host:he,guest:ge,kills,
   enemies:enemies.filter(e=>!e.dead).slice(0,145).map(e=>({...clean(e),_id:id(e),_ward:e.immortalBy&&!e.immortalBy.dead?id(e.immortalBy):null,_shield:e.shieldTarget&&!e.shieldTarget.dead?id(e.shieldTarget):null,_heal:e.caveHealTarget&&!e.caveHealTarget.dead?id(e.caveHealTarget):null})),shots:rows([...shots,...contexts.guest.shots],250),enemyShots:rows(enemyShots,150),gems:rows(gems,350),
   fx:rows(fx,140),poison:rows([...poisonPools,...contexts.guest.poisonPools],35),zones:rows([...weaponZones,...contexts.guest.zones],32),
   acid:rows(AcidTrails,40),cave:rows(CaveHazards,60),night:rows(NightHazards,60),souls:rows(bossSouls,20),encounter:clean(randomEncounter),encounterFlight:clean(encounterFlight),sideQuest:clean(sideQuest),sideSecret:clean(sideSecret),portal:clean(portal),altar:clean(altar),arena:GuardianArena.snapshot(),weather:weatherSeed,dragons:[clean(hostDragon),clean(guestDragon)],select:selection?{id:selection.id,host:!!selection.host,guest:selection.guest?.map(o=>[o[0],o[1]])||null}:null};
  // Keep the frame within a strict transfer budget. Particles are expendable;
  // enemies, projectiles, heroes and battle time are never truncated for size.
  let wire=JSON.stringify(frame);if(wire.length>MAX_FRAME){frame.fx=[];wire=JSON.stringify(frame);}
  if(wire.length>MAX_FRAME)throw Error("Слишком много объектов для сетевого теста");
  lastFrame=frame;return frame;
 }
 function frameOk(f){return !!f&&f.v===1&&Number.isSafeInteger(f.id)&&f.id>=0&&Number.isFinite(f.t)&&f.t>=0&&f.t<7200&&[0,1].includes(f.map)&&[0,1,2].includes(f.level)&&[f.host,f.guest].every(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.hp)&&Number.isFinite(v.max)&&Number.isInteger(v.heroId)&&v.heroId>=0&&v.heroId<10)&&["enemies","shots","enemyShots","gems","fx","poison","zones","acid","cave","night","souls"].every(k=>Array.isArray(f[k])&&f[k].length<=350);}
 function acceptFrame(f){
  if(!frameOk(f)||f.id<=lastFrameSeq||f.map!==map)return;
  previous=lastFrame;lastFrame=f;lastFrameSeq=f.id;const now=performance.now();if(netLast)netRate=netRate*.8+(1000/Math.max(1,now-netLast))*.2;netLast=now;receivedAt=now;
  if(f.weather!==prevWeatherSeed){WeatherState.reset(map,f.weather);prevWeatherSeed=f.weather;}
  if(!localPrediction)localPrediction={x:f.guest.x,y:f.guest.y,dx:f.guest.dx,dy:f.guest.dy,dash:0};
  if(f.select?.guest&&f.select.id!==choiceId&&!localOverlay){choice=-1;choiceId=f.select.id;panel(choicesHtml(f.select.guest,"УРОВЕНЬ "+f.guest.lv));}
  else if(f.select&&!f.select.guest&&!localOverlay&&lastChoiceMenu!=="waiting-"+f.select.id){lastChoiceMenu="waiting-"+f.select.id;panel('<h2>Ожидание напарника</h2><p>Напарник выбирает улучшение.</p>');}
  else if(!f.select&&!localOverlay&&f.state==="play"){$("menu").classList.add("hidden");choice=-1;lastChoiceMenu="";}
  if(f.result&&!result){result=f.result;state="over";panel('<h2>'+(result==="win"?"ПОБЕДА":"ОБА ГЕРОЯ ПАЛИ")+'</h2><p>Время '+clock(f.t)+' · убийств '+f.kills+'</p><button class="full" onclick="CampaignCoop.leave()">В ЛОББИ</button>');}
  else if(!localOverlay&&!f.select&&f.state!=="play"&&f.state!=="over"){$("menu").classList.remove("hidden");panel('<h2>Пауза у ведущего</h2><p>Забег продолжится автоматически.</p>');}
 }
 function lerpRows(latest,old,elapsed,project=false){
  if(!old?.length)return latest.map(v=>({...v,x:v.x+(project?(v.vx||0)*elapsed:0),y:v.y+(project?(v.vy||0)*elapsed:0)}));
  const index=new Map(old.map(v=>[v._id,v])),dt=Math.max(.035,lastFrame.t-previous.t),phase=Math.min(1,elapsed/Math.max(.055,Math.min(.3,dt))),lead=Math.max(0,Math.min(.52,elapsed-dt));
  return latest.filter(v=>!project||v.life>lead).map(v=>{const a=index.get(v._id),vx=project?(v.vx||0):a?(v.x-a.x)/dt:0,vy=project?(v.vy||0):a?(v.y-a.y)/dt:0;const l=project?lead:Math.min(lead,40/(Math.hypot(vx,vy)||1));return {...v,x:a?a.x+(v.x-a.x)*phase+vx*l:v.x+vx*l,y:a?a.y+(v.y-a.y)*phase+vy*l:v.y+vy*l};});
 }
 function guestFrame(dt){
  if(!lastFrame||role!=="guest"||result)return;
  const f=lastFrame,elapsed=Math.max(0,(performance.now()-receivedAt)/1000),adv=f.state==="play"?Math.min(elapsed,.55):0;
  time=f.t+adv;kills=f.kills;host={...f.host};if(previous){const d=Math.max(.035,f.t-previous.t),u=Math.min(1,adv/d),extra=Math.max(0,Math.min(.4,adv-d)),vx=(f.host.x-previous.host.x)/d,vy=(f.host.y-previous.host.y)/d;host.x=previous.host.x+(f.host.x-previous.host.x)*u+vx*extra;host.y=previous.host.y+(f.host.y-previous.host.y)*u+vy*extra;}guest={...f.guest};p=guest;hero=p.heroId;state=f.state==="play"&&!localOverlay?"play":f.select?"upgrade":"pause";
  const l=localPrediction,r=localInput(),norm=Math.hypot(r.x,r.y)||1;
  if(f.state==="play"&&!localOverlay&&guest.hp>0){const x=l.x,y=l.y;const dx=r.x/norm,dy=r.y/norm;if(Math.abs(dx)+Math.abs(dy)>.02){l.dx=dx;l.dy=dy;}
   const goalX=f.guest.x+(r.x?dx:0)*Math.min(.24,elapsed+netLatency/2000)*guest.speed,goalY=f.guest.y+(r.y?dy:0)*Math.min(.24,elapsed+netLatency/2000)*guest.speed;
   if(Math.hypot(l.x-f.guest.x,l.y-f.guest.y)>Math.max(78,guest.speed*.85)){l.x=f.guest.x;l.y=f.guest.y;}
   LocationGeometry.move(map,l,(goalX-l.x)*Math.min(1,dt*6),(goalY-l.y)*Math.min(1,dt*6),12);
   l.dash=Math.max(0,l.dash-dt);const mult=l.dash>0?4:1;LocationGeometry.move(map,l,(l.dash>0?l.dx:dx)*guest.speed*dt*mult,(l.dash>0?l.dy:dy)*guest.speed*dt*mult,12);clampPath(l,x,y,host);
   if(f.arena?.active&&Math.hypot(l.x-f.arena.x,l.y-f.arena.y)>f.arena.radius-12){l.x=x;l.y=y;}
  }else if(guest.hp<=0){l.x=guest.x;l.y=guest.y;}
  p.x=l.x;p.y=l.y;p.dx=l.dx;p.dy=l.dy;p.burst=Math.max(p.burst||0,l.dash||0);
  if(f.guest.attackAt!==lastGuestCue&&f.guest.attackAt>=f.t-.8){lastGuestCue=f.guest.attackAt;GameEvents.emit("player:shoot",{angle:f.guest.attackAngle});}
  enemies=lerpRows(f.enemies,previous?.enemies,adv);const lookup=new Map(enemies.map(e=>[e._id,e]));for(const e of enemies){e.immortalBy=lookup.get(e._ward)||null;e.shieldTarget=lookup.get(e._shield)||null;e.caveHealTarget=lookup.get(e._heal)||null;}randomEncounter=f.encounter||null;encounterFlight=f.encounterFlight||null;sideQuest=f.sideQuest||null;sideSecret=f.sideSecret||null;shots=lerpRows(f.shots,previous?.shots,adv,true);enemyShots=lerpRows(f.enemyShots,previous?.enemyShots,adv,true);gems=f.gems;fx=f.fx.map(v=>({...v,x:v.x+(v.vx||0)*adv,y:v.y+(v.vy||0)*adv,life:v.life-adv})).filter(v=>v.life>0);poisonPools=f.poison;weaponZones=f.zones;
  AcidTrails.splice(0,AcidTrails.length,...f.acid);CaveHazards.splice(0,CaveHazards.length,...f.cave);NightHazards.splice(0,NightHazards.length,...f.night);bossSouls.splice(0,bossSouls.length,...f.souls);portal=f.portal;altar=f.altar;guestRenderArena=f.arena;guestView=f.dragons;
  $("stats").textContent="LV "+p.lv+"  ♥ "+Math.ceil(Math.max(0,p.hp))+"  ☠ "+kills;
  $("hp").style.width=clamp(p.hp/p.max*100,0,100)+"%";$("xp").style.width=clamp(p.xp/p.need*100,0,100)+"%";$("timer").textContent=clock(time);$("dash").textContent=p.dash>0?p.dash.toFixed(1):"РЫВОК";
  $("boss").textContent=enemies.filter(e=>e.big).map(e=>(e.bossTitle||"БОСС")+" · "+Math.ceil(e.hp/e.max*100)+"%").join("\n");refreshHeroUltimateUI();
 }
 function drawPartner(){
  if(!active)return;const mate=role==="guest"?host:guest;if(!mate)return;
  const x=X(mate.x),y=Y(mate.y);if(x<-30||x>W+30||y<-45||y>H+30){const cx=clamp(x,12,W-12),cy=clamp(y,20,H-15);c.save();c.fillStyle="#daba87";c.font="bold 9px Georgia";c.textAlign="center";c.fillText("◆",cx,cy);c.restore();return;}
  const moving=role==="host"?Math.hypot(remoteInput.x,remoteInput.y)>.05:!!previous&&Math.hypot(host.x-previous.host.x,host.y-previous.host.y)>.7;
  const attack=time-mate.attackAt,att=attack>=0&&attack<.28,a=att?mate.attackAngle:Math.atan2(mate.dy||0,mate.dx||1),dx=Math.cos(a),dy=Math.sin(a),dir=Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2),stage=att?Math.floor(attack/.28*4):-1,frame=moving?Math.floor(anim*10)%6:0;
  if(role==="host"){const dragon=context("guest",()=>DragonCompanion.view());if(dragon)drawDragonSprite(dragon,time);}
  else if(guestView?.[0])drawDragonSprite(guestView[0],time);
  if(role==="guest"&&guestView?.[1])drawDragonSprite(guestView[1],time);
  c.save();c.globalAlpha=mate.hp<=0?.35:mate.inv>0?.65:1;c.fillStyle="#10101788";c.beginPath();c.ellipse(x,y,14,5,0,0,Math.PI*2);c.fill();
  const sprite=GraphicsPacks.heroSprite(mate.heroId,dir,frame,stage),size=mate.heroId===8?41:36;
  c.drawImage(sprite,x-size/2,y-size+3,size,size);
  if(mate.hp<=0){c.fillStyle="#d8c49d";c.font="7px serif";c.textAlign="center";c.fillText("ПАВШИЙ",x,y-41);}
  c.fillStyle="#21191b";c.fillRect(x-13,y-43,26,3);c.fillStyle="#9fbe94";c.fillRect(x-13,y-43,26*clamp(mate.hp/mate.max,0,1),3);c.restore();
 }
 function render(){
  if(role==="host"){checkChoice();const oldS=shots,oldP=poisonPools,oldZ=weaponZones;shots=[...shots,...contexts.guest.shots];poisonPools=[...poisonPools,...contexts.guest.poisonPools];weaponZones=[...weaponZones,...contexts.guest.zones];try{window.CampaignCoopBaseRender();}finally{shots=oldS;poisonPools=oldP;weaponZones=oldZ;}}
  else window.CampaignCoopBaseRender();
  updateNetworkLabel();
 }
 function renderArena(){return role==="guest"&&active?guestRenderArena:null;}
 function localInput(){
  let x=(mx||0)+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=(my||0)+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  const n=Math.max(1,Math.hypot(x,y));if(localOverlay||state!=="play"){x=y=0;}
  return {x:Math.round(x/n*100)/100,y:Math.round(y/n*100)/100,dash:dashSeq,ult:ultSeq,choice,choiceId};
 }
 function inputOk(i){return i&&["x","y"].every(k=>typeof i[k]==="number"&&Math.abs(i[k])<=1)&&["dash","ult","choiceId"].every(k=>Number.isSafeInteger(i[k])&&i[k]>=0&&i[k]<=1000000)&&Number.isInteger(i.choice)&&i.choice>=-1&&i.choice<=2;}
 function receiveInput(i,age=0){if(inputOk(i)){remoteInput=i;remoteAt=performance.now()-Math.min(850,Math.max(0,age||0));}}
 function requestDash(){if(state==="play"&&p.dash<=.07){dashSeq++;if(localPrediction)localPrediction.dash=.17;GameEvents.emit("player:dash",{hero});}}
 function requestUltimate(){if(state==="play"&&p.ultimateReady)ultSeq++;}
 function updateNetworkLabel(){
  const el=$("coopLink");if(!el||!active)return;const mate=role==="host"?guest:host;if(!mate)return;
  const now=performance.now();if(now-(updateNetworkLabel.at||0)<180)return;updateNetworkLabel.at=now;
  const peer=role==="host"?remoteAt:receivedAt,delay=peer?now-peer:0;
  el.textContent="Дуэт · "+(mode==="direct"?"прямая связь":"сервер")+" · "+Math.ceil(Math.max(0,mate.hp))+"/"+Math.ceil(mate.max)+" HP · "+Math.round(dist(p,mate))+"/"+LIMIT+(mode==="relay"?" · "+netLatency+"мс":"")+(delay>1400?" · сигнал задержан":mate.hp<=0?" · помощь "+Math.floor((mate.revive||0)/2.5*100)+"%":"");
 }
 async function api(path,body,auth=token){
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),6000),began=performance.now();
  try{const r=await fetch("/api/room/"+path,{method:"POST",headers:{"Content-Type":"application/json",...(auth?{Authorization:"Bearer "+auth}:{})},body:JSON.stringify({version:VERSION,...body}),cache:"no-store",signal:ctrl.signal});const d=await r.json();netLatency=Math.round(performance.now()-began);if(!r.ok)throw Object.assign(Error(d.error||"Ошибка сервера"),{fatal:r.status===401});return d;}finally{clearTimeout(timeout);}
 }
 function lobbyMessage(s){const el=$("coopStatus");if(el)el.textContent=s;}
 function openLobby(message="Выберите героя и создайте комнату"){
  active=false;state="menu";soundtrack.pause();
  panel('<h2>GRIMBORN · ДУЭТ</h2><p>Оригинальная кампания · 2 игрока · TEST1</p><p>Тот же движок, автоатаки, оружие, боссы каждые 3 минуты и Хранитель на 30-й минуте.</p><label>Герой <select id="coopHero">'+heroes.map((h,i)=>'<option value="'+i+'">'+esc(h[0])+'</option>').join("")+'</select></label><p><label>Карта <select id="coopMap"><option value="0">Лес проклятых</option><option value="1">Пещера</option></select></label></p><p><label>Сложность <select id="coopDifficulty"><option value="0">Странник</option><option value="1">Воин</option><option value="2">Кошмар</option></select></label></p><button class="full start" onclick="CampaignCoop.connect(&quot;host&quot;)">СОЗДАТЬ КОМНАТУ</button><input id="coopCode" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="Код из 6 символов"><button class="full" onclick="CampaignCoop.connect(&quot;guest&quot;)">ВОЙТИ ПО КОДУ</button><p id="coopStatus">'+esc(message)+'</p><p><a href="/coop-native.html">Прежняя тестовая арена</a></p>');
 }
 function waiting(d){if(active)return;panel('<h2>КОД КОМНАТЫ</h2><p class="coop-roomcode">'+esc(d.code)+'</p><p id="coopStatus">'+(d.status==="waiting"?"Ожидаем второго игрока…":"Подключаем игроков…")+'</p><button class="full" onclick="CampaignCoop.leave()">ОТМЕНА</button>');}
 function onRoom(d){
  if(d.status==="waiting"){waiting(d);return;}
  if(active)return;
  if(d.status==="ready"||d.status==="active"){
   if(d.transport==="negotiating"){waiting(d);return;}
   if(bootTimer!==null&&d.status!=="active")return;clearTimeout(bootTimer);const gen=generation;bootTimer=setTimeout(()=>{bootTimer=null;if(gen===generation){setup(d);}},Math.min(3000,Math.max(0,d.startsInMs||0)));
  }
 }
 // Reuse existing authenticated SDP negotiation, but NO legacy arena ticks.
 // Fragment snapshots to fit data channel limits; discard partial stale frames.
 class CampaignRTC extends (window.GrimbornCoopRTC?.Session||class{}){
  constructor(o){super(o);this.campaignSeq=0;this.pieces=null;}
  sendCampaign(v){
   if(this.closed||this.dc?.readyState!=="open"||(this.dc.bufferedAmount||0)>24000)return false;
   try{const raw=JSON.stringify(v),seq=++this.campaignSeq,count=Math.ceil(raw.length/12000);if(raw.length>MAX_FRAME+1024||count>17)return false;
    for(let i=0;i<count;i++)this.dc.send(JSON.stringify({seq,i,count,data:raw.slice(i*12000,(i+1)*12000)}));return true;}catch{return false;}
  }
  receive(raw){
   if(typeof raw!=="string"||raw.length>48000)return;let q;try{q=JSON.parse(raw);}catch{return;}
   if(!q||!Number.isSafeInteger(q.seq)||q.seq<=0||!Number.isInteger(q.i)||!Number.isInteger(q.count)||q.count<1||q.count>17||q.i<0||q.i>=q.count||typeof q.data!=="string"||q.data.length>12000)return;
   if(!this.pieces||q.seq>this.pieces.seq)this.pieces={seq:q.seq,count:q.count,parts:new Map()};const s=this.pieces;if(s.seq!==q.seq||s.count!==q.count)return;s.parts.set(q.i,q.data);if(s.parts.size!==q.count)return;
   let v;try{v=JSON.parse(Array.from({length:s.count},(_,i)=>s.parts.get(i)).join(""));}catch{return;}this.lastReceive=performance.now();
   if(role==="host")receiveInput(v);else if(active)acceptFrame(v);
  }
  hostFrame(){if(active&&role==="host"&&performance.now()-(this.sentAt||0)>=80){const f=snapshot();if(f&&this.sendCampaign(f))this.sentAt=performance.now();}}
  guestFrame(){if(active&&role==="guest")this.sendCampaign(localInput());}
 }
 async function connect(which){
  if(token)return;chosenHero=Number($("coopHero").value);chosenMap=Number($("coopMap").value);chosenLevel=Number($("coopDifficulty").value);const joinCode=$("coopCode").value.trim().toUpperCase();
  if(which==="guest"&&!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/.test(joinCode)){lobbyMessage("Введите код из 6 символов.");return;}
  lobbyMessage("Подключаемся…");const gen=++generation;
  try{const capable=!!window.GrimbornCoopRTC?.supported();const d=await api(which==="host"?"create":"join",which==="host"?{map:chosenMap,hero:chosenHero,difficulty:chosenLevel,rtc:capable,campaign:true}:{code:joinCode,hero:chosenHero,rtc:capable,campaign:true},null);
   if(gen!==generation)return;if(!d.campaign)throw Error("Несовместимая версия сервера");token=d.token;code=d.code;role=which;waiting(d);
   if(d.transport==="negotiating"&&capable){session=new CampaignRTC({role,token,api,input:()=>({x:0,y:0,dash:false,upgrade:-1}),onState:onRoom,onMode:(m,v)=>{mode=m;onRoom(v);if(m==="relay"){session=null;poll(gen);}},onError:e=>leave(e)});await session.start(d);}
   else{mode="relay";onRoom(d);poll(gen);}
  }catch(e){if(gen===generation){token=null;openLobby(e.message||"Не удалось войти");}}
 }
 async function poll(gen){
  if(gen!==generation||!token)return;
  try{
   const body={seq:++netSeq,input:role==="guest"?localInput():null,frame:active&&role==="host"?snapshot():null};const d=await api("campaign",body);
   if(gen!==generation)return;if(!active)onRoom(d);else if(role==="host"&&d.input)receiveInput(d.input,d.inputAge);else if(role==="guest"&&d.frame)acceptFrame(d.frame);
  }catch(e){if(gen!==generation)return;if(e.fatal){leave(e.message);return;}lobbyMessage("Связь восстанавливается…");}
  if(gen===generation&&token)netTimer=setTimeout(()=>poll(gen),active?45:350);
 }
 function leave(message="Вы вышли из комнаты"){
  const old=token;token=null;++generation;clearTimeout(netTimer);clearTimeout(bootTimer);bootTimer=null;session?.close();session=null;
  active=false;role=null;lastFrame=previous=null;lastFrameSeq=-1;frameSeq=0;frameAt=0;remoteAt=0;lastDash=lastUlt=dashSeq=ultSeq=netSeq=0;choice=-1;choiceId=0;selection=null;localPrediction=null;localOverlay=false;result=null;release();
  if(old)api("leave",{},old).catch(()=>{});openLobby(message);
 }
 function openGuestPause(){
  if(localOverlay){localOverlay=false;$("menu").classList.add("hidden");return;}localOverlay=true;release();panel('<h2>ПАУЗА МЕНЮ</h2><p>Ведущий и мир продолжают игру.</p><button class="full" onclick="CampaignCoop.openGuestPause()">ПРОДОЛЖИТЬ</button><button class="full" onclick="CampaignCoop.leave()">ВЫЙТИ ИЗ КОМНАТЫ</button>');
 }
 return Object.freeze({get active(){return active;},guestActive:()=>active&&role==="guest",remoteContext:()=>active&&role==="host"&&ownerId==="guest",openLobby,connect,leave,pick,openGuestPause,requestDash,requestUltimate,stepPlayers,guestAcid,guestSpore,caveRock,stepUltimates,stepWeapons,stepShots,enemyStep,enemyShot,bladeHits,bossZone,collectGem,levelUp,checkDeaths,participants,constrain,closestDistance,finish,guestFrame,drawPartner,render,renderArena,
  // Test hooks stay on the test-only entry point; no server commands.
  stamp,testStart(d){role=d.role||"host";setup(d);},testInput:receiveInput,testFrame:snapshot,testAccept:acceptFrame,testPlayers:()=>({host,guest}),testContexts:()=>contexts,testChoose:applyChoice});
})();
window.CampaignCoop=CampaignCoop;
window.CampaignCoopBaseRender=render;
