/* GRIMBORN campaign co-op: the HOST RUNS THE ORIGINAL ENGINE continuously.
   This adapter never advances the simulation from an HTTP response. Two
   owner contexts share enemies, world clock and drops, but not player stats,
   weapon cooldowns, projectiles, familiar state or level-up decisions. */
const CampaignCoop=(()=>{
 const A=window.GrimbornCoopNative,VERSION="room-2",LIMIT=300,MAX_FRAME=180000;
 let active=false,role=null,token=null,code="",mode="relay",generation=0,netTimer,session,remoteInput={x:0,y:0,dash:0,ult:0,choice:-1,choiceId:0},remoteAt=0,dashSeq=0,ultSeq=0,lastDash=0,lastUlt=0,choice=-1,choiceId=0,netSeq=0,host=null,guest=null,ownerId="host",selection=null,selectionSerial=0,result=null,chosenHero=0,chosenMap=0,chosenLevel=0,lastFrame=null,previous=null,receivedAt=0,lastFrameSeq=-1,frameSeq=0,frameAt=0,localPrediction=null,localOverlay=false,bootTimer=null,remoteAttack=-1,guestView=null,guestRenderArena=null,prevWeatherSeed=0,weatherSeed=0,netLatency=0,netRate=0,netLast=0,guestPose=null,guestLocalAttack=-1,lastGuestCue=-1;
 let connecting=false,pendingConnection=null,preferredDirect=false,lastJoinCode="";
 const empty=()=>({shots:[],poisonPools:[],zones:[],dragon:null});
 let contexts={host:empty(),guest:empty()},lastChoiceMenu="";
 const timeline=new CoopStream.Timeline(),motion=new CoopStream.MotionHistory();let pump=null,mailboxSocket=null,mailboxTried=false,lastMailboxSeq=-1,lastInputSeq=-1,inputChannel="relay",appliedInputSeq=-1,appliedInputTime=0,appliedInputChannel="",predCorrection={x:0,y:0},lastHudAt=0,lastVisualAttack=-1000,nextVisualAttack=0,ingestedId=-1,lastPauseKey="",lastGuestRenderAt=0,directPath="",directLatency=0;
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
 function clipCircle(v,ox,oy,center,limit){
  const n=Math.hypot(v.x-center.x,v.y-center.y);if(n<=limit)return;
  // If a fresh authoritative bound moved around the prediction, permit only
  // inward movement; otherwise binary clip the real legal movement segment.
  const old=Math.hypot(ox-center.x,oy-center.y);
  if(old>limit){if(n>=old){v.x=ox;v.y=oy;}return;}
  const tx=v.x,ty=v.y;let lo=0,hi=1;
  for(let i=0;i<16;i++){const t=(lo+hi)/2;if(Math.hypot(ox+(tx-ox)*t-center.x,oy+(ty-oy)*t-center.y)<=limit)lo=t;else hi=t;}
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
   if(lastInputSeq!==appliedInputSeq||inputChannel!==appliedInputChannel){appliedInputSeq=lastInputSeq;appliedInputTime=time-dt;appliedInputChannel=inputChannel;}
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
  if(result)return;result=win?"win":host?.hp<=0&&guest?.hp<=0?"loss":"exit";state="over";release();soundtrack.pause();
  panel('<h2>'+(win?"ПОБЕДА":result==="exit"?"ЗАБЕГ ЗАВЕРШЁН":"ОБА ГЕРОЯ ПАЛИ")+'</h2><p>Время '+clock(time)+' · убийств '+kills+'</p><p>Сетевой тест, сохранения одиночной игры не изменены.</p><button class="full" onclick="CampaignCoop.leave()">В ЛОББИ</button>');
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
  const now=performance.now();if(!force&&lastFrame&&now-frameAt<(mode==="direct"?42:75))return lastFrame;frameAt=now;
  const he=clean(host),ge=clean(guest),hostDragon=context("host",()=>DragonCompanion.view()),guestDragon=context("guest",()=>DragonCompanion.view());
  const frame={v:1,id:++frameSeq,t:Math.round(time*1000)/1000,map,level,state,result,host:he,guest:ge,kills,
   moveAck:appliedInputSeq>=0?[appliedInputChannel,appliedInputSeq,Math.round(Math.max(0,time-appliedInputTime)*1000)/1000]:null,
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
  f=CoopStream.unpack(f);if(!frameOk(f)||f.id<=lastFrameSeq||f.map!==map)return;
  previous=lastFrame;lastFrame=f;lastFrameSeq=f.id;const now=performance.now();timeline.push(f,now);if(netLast)netRate=netRate*.8+(1000/Math.max(1,now-netLast))*.2;netLast=now;receivedAt=now;
  if(f.weather!==prevWeatherSeed){WeatherState.reset(map,f.weather);prevWeatherSeed=f.weather;}
  const resumeSnap=previous&&(previous.state!=="play"||previous.guest.hp<=0||!!previous.arena?.active!==!!f.arena?.active);
  const resetPrediction=()=>{localPrediction={x:f.guest.x,y:f.guest.y,dx:f.guest.dx||1,dy:f.guest.dy||0,dash:Math.max(0,f.guest.burst||0),cooldown:Math.max(0,f.guest.dash||0)};motion.reset();motion.record(now,localPrediction);predCorrection={x:0,y:0};};
  if(!localPrediction||resumeSnap||f.guest.hp<=0||f.state!=="play"||localOverlay)resetPrediction();
  else{
   const lag=mode==="direct"?clamp(directLatency*.5+16,16,120):clamp(netLatency*.5+55,65,330);
   const err=motion.error(f,now,lag,timeline.pace);
   if(err){
    const d=Math.hypot(err.x,err.y);
    // Only a teleport/desync merits a snap; ordinary drift is visually
    // reconciled across frames, with a small dead zone and a maximum speed.
    if(d>110)resetPrediction();
    else if(d>1.3){const k=Math.min(1,38/d);predCorrection={x:err.x*k,y:err.y*k};}
    else predCorrection={x:0,y:0};
   }
  }

  if(f.select?.guest&&f.select.id!==choiceId&&!localOverlay){choice=-1;choiceId=f.select.id;panel(choicesHtml(f.select.guest,"УРОВЕНЬ "+f.guest.lv));}
  else if(f.select&&!f.select.guest&&!localOverlay&&lastChoiceMenu!=="waiting-"+f.select.id){lastChoiceMenu="waiting-"+f.select.id;panel('<h2>Ожидание напарника</h2><p>Напарник выбирает улучшение.</p>');}
  else if(!f.select&&!localOverlay&&f.state==="play"){$("menu").classList.add("hidden");choice=-1;lastChoiceMenu="";}
  if(f.result&&!result){result=f.result;state="over";panel('<h2>'+(result==="win"?"ПОБЕДА":result==="exit"?"ЗАБЕГ ЗАВЕРШЁН":"ОБА ГЕРОЯ ПАЛИ")+'</h2><p>Время '+clock(f.t)+' · убийств '+f.kills+'</p><button class="full" onclick="CampaignCoop.leave()">В ЛОББИ</button>');}
  else if(!localOverlay&&!f.select&&f.state!=="play"&&f.state!=="over"&&lastPauseKey!==f.state){lastPauseKey=f.state;$("menu").classList.remove("hidden");panel('<h2>Пауза у ведущего</h2><p>Забег продолжится автоматически.</p>');}if(f.state==="play")lastPauseKey="";
 }
 function guestFrame(dt){
  if(!lastFrame||role!=="guest"||result)return;
  const f=lastFrame,now=performance.now(),elapsed=lastGuestRenderAt?clamp((now-lastGuestRenderAt)/1000,0,.12):Math.max(0,dt);lastGuestRenderAt=now;
  // Match the native host's capped 45 ms steps and estimated simulation pace.
  // Never integrate a 120 ms jump after a background/GC/render stall.
  const pace=clamp(timeline.pace,.35,1.06),step=Math.min(.045,elapsed*pace),wallDt=Math.min(.045,elapsed),sample=timeline.sample(now,step/pace,mode);if(!sample)return wallDt;
  time=sample.t;kills=f.kills;
  host={...f.host,...timeline.actor(sample.a.frame.host,sample.b.frame.host,sample)};guest={...f.guest};p=guest;hero=p.heroId;state=f.state==="play"&&!localOverlay?"play":f.select?"upgrade":"pause";
  const l=localPrediction,r=localInput(),norm=Math.max(1,Math.hypot(r.x,r.y));
  if(f.state==="play"&&!localOverlay&&guest.hp>0){
   const dx=r.x/norm,dy=r.y/norm,moving=Math.abs(dx)+Math.abs(dy)>.02;if(moving){l.dx=dx/(Math.hypot(dx,dy)||1);l.dy=dy/(Math.hypot(dx,dy)||1);}
   // Use a recent, bounded host trajectory for the tether instead of its
   // last 80+ ms old position. The host still decides actual collisions.
   const latest=timeline.latest,prior=timeline.items.at(-2),age=Math.min(.12,Math.max(0,(now-latest.arrival)/1000))*pace;
   const mate={...f.host};
   if(prior&&f.host.hp>0){const t=f.t-prior.frame.t;if(t>.005){const vx=(f.host.x-prior.frame.host.x)/t,vy=(f.host.y-prior.frame.host.y)/t;
    if(Math.hypot(vx,vy)<500)LocationGeometry.move(map,mate,vx*age,vy*age,12);}}
   const bound=(x,y)=>{clipCircle(l,x,y,mate,LIMIT);if(f.arena?.active)clipCircle(l,x,y,f.arena,f.arena.radius-12);};
   l.dash=Math.max(0,l.dash-step);l.cooldown=Math.max(0,l.cooldown-step);
   // Apply legal movement first, then a speed-limited correction. When an
   // apparent error opposes current intent, cap the correction so the camera
   // never reverses/stops in the open merely because a late packet arrived.
   const dash=l.dash>0,mult=dash?4:1,slow=map===1&&f.t<(f.guest.caveWebUntil||0)&&!dash?.7:1;
   const vx=(dash?l.dx:dx)*guest.speed*step*mult*slow*CursedVows.movement(guest),vy=(dash?l.dy:dy)*guest.speed*step*mult*slow*CursedVows.movement(guest);
   let x=l.x,y=l.y;LocationGeometry.move(map,l,vx,vy,12);bound(x,y);
   const movedX=l.x-x,movedY=l.y-y,walked=Math.hypot(movedX,movedY);
   const d=Math.hypot(predCorrection.x,predCorrection.y),maxAdjust=guest.speed*step*(moving||dash?.45:.8),portion=Math.min(1,step*8,maxAdjust/Math.max(.001,d));
   let cx=predCorrection.x*portion,cy=predCorrection.y*portion;
   if(walked>.001){
    const ux=movedX/walked,uy=movedY/walked,dot=cx*ux+cy*uy;
    if(dot<-.45*walked){cx+=ux*(-.45*walked-dot);cy+=uy*(-.45*walked-dot);}
   }
   x=l.x;y=l.y;LocationGeometry.move(map,l,cx,cy,12);bound(x,y);
   const adjX=l.x-x,adjY=l.y-y;motion.corrected(adjX,adjY);
   predCorrection.x-=adjX;predCorrection.y-=adjY;
   motion.record(now,l);
  }else if(guest.hp<=0){l.x=guest.x;l.y=guest.y;}
  p.x=l.x;p.y=l.y;p.dx=l.dx;p.dy=l.dy;p.dash=Math.max(p.dash||0,l.cooldown||0);p.burst=Math.max(p.burst||0,l.dash||0);
  // Cached identity maps built on packet receipt; no new per-enemy objects
  // or copying hazard arrays at 60 FPS. Projectiles advance by native vx/vy.
  enemies=timeline.renderList("enemies",sample);shots=timeline.renderList("shots",sample,true);enemyShots=timeline.renderList("enemyShots",sample,true);fx=timeline.renderList("fx",sample,true);
  const localEnemies=timeline.cache.get("enemies");for(const e of enemies){e.immortalBy=localEnemies?.get(e._ward)||null;e.shieldTarget=localEnemies?.get(e._shield)||null;e.caveHealTarget=localEnemies?.get(e._heal)||null;}
  if(ingestedId!==f.id){ingestedId=f.id;randomEncounter=f.encounter||null;encounterFlight=f.encounterFlight||null;sideQuest=f.sideQuest||null;sideSecret=f.sideSecret||null;gems=f.gems;poisonPools=f.poison;weaponZones=f.zones;
   AcidTrails.splice(0,AcidTrails.length,...f.acid);CaveHazards.splice(0,CaveHazards.length,...f.cave);NightHazards.splice(0,NightHazards.length,...f.night);bossSouls.splice(0,bossSouls.length,...f.souls);portal=f.portal;altar=f.altar;guestRenderArena=f.arena;guestView=f.dragons;
  }
  // Local attack pose anticipation only: real projectiles, hits, HP, XP,
  // cooldowns and kills still come exclusively from the host.
  if(f.guest.attackAt!==lastGuestCue&&f.guest.attackAt>=f.t-.8){lastGuestCue=f.guest.attackAt;if(now-lastVisualAttack>150){GameEvents.emit("player:shoot",{angle:f.guest.attackAngle});lastVisualAttack=now;}nextVisualAttack=now+Math.max(100,p.rate*1000-Math.max(0,(f.t-f.guest.attackAt)*1000));}
  if(state==="play"&&guest.hp>0&&now>=nextVisualAttack&&now-receivedAt<800&&!heroUltimateLocksBasic()){
   const target=autoTarget(p,[],isMeleeHero(hero)?hero===0?124:p.range:p.range);if(target){GameEvents.emit("player:shoot",{angle:aimAngle(target)});lastVisualAttack=now;nextVisualAttack=now+Math.max(120,p.rate*1000);}
  }
  if(now-lastHudAt>100){lastHudAt=now;$("stats").textContent="LV "+p.lv+"  ♥ "+Math.ceil(Math.max(0,p.hp))+"  ☠ "+kills;
   $("hp").style.width=clamp(p.hp/p.max*100,0,100)+"%";$("xp").style.width=clamp(p.xp/p.need*100,0,100)+"%";$("timer").textContent=clock(time);$("dash").textContent=p.dash>0?p.dash.toFixed(1):"РЫВОК";
   $("boss").textContent=enemies.filter(e=>e.big).map(e=>(e.bossTitle||"БОСС")+" · "+Math.ceil(e.hp/e.max*100)+"%").join("\n");refreshHeroUltimateUI();}
  return wallDt;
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
  pump?.pulse(performance.now());mailboxSocket?.pulse(performance.now(),relayBody);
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
 function receiveInput(i,age=0,seq=null,channel="relay"){if(inputOk(i)&&(seq===null||channel!==inputChannel||seq>lastInputSeq)){if(seq!==null){lastInputSeq=seq;inputChannel=channel;}remoteInput=i;remoteAt=performance.now()-Math.min(850,Math.max(0,age||0));}}
 function requestDash(){if(state==="play"&&p.dash<=.07&&(!localPrediction||localPrediction.cooldown<=.07)){dashSeq++;if(localPrediction){localPrediction.dx=p.dx;localPrediction.dy=p.dy;localPrediction.dash=.17;localPrediction.cooldown=runDashCooldown(p,level);}GameEvents.emit("player:dash",{hero});}}
 function requestUltimate(){if(state==="play"&&p.ultimateReady)ultSeq++;}
 function updateNetworkLabel(){
  const el=$("coopLink");if(!el||!active)return;const mate=role==="host"?guest:host;if(!mate)return;
  const now=performance.now();if(now-(updateNetworkLabel.at||0)<180)return;updateNetworkLabel.at=now;
  const peer=role==="host"?remoteAt:receivedAt,delay=peer?now-peer:0;
  el.textContent="Дуэт · "+(mode==="direct"?"прямая связь":mode==="websocket"?"WebSocket":"сервер HTTP")+" · "+Math.ceil(Math.max(0,mate.hp))+"/"+Math.ceil(mate.max)+" HP · "+Math.round(dist(p,mate))+"/"+LIMIT+(mode!=="direct"?" · "+netLatency+"мс":directLatency?" · "+directLatency+"мс":"")+(mode==="direct"&&directPath?" · "+directPath:"")+(role==="guest"?" · "+netRate.toFixed(1)+"/с":"")+(delay>1400?" · сигнал задержан":mate.hp<=0?" · помощь "+Math.floor((mate.revive||0)/2.5*100)+"%":"");
 }
 async function api(path,body,auth=token){
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),path==="campaign"&&active?2000:(path==="join"||path==="create")?10000:6000),began=performance.now();
  try{const r=await fetch("/api/room/"+path,{method:"POST",headers:{"Content-Type":"application/json",...(auth?{Authorization:"Bearer "+auth}:{})},body:JSON.stringify({version:VERSION,...body}),cache:"no-store",signal:ctrl.signal});const d=await r.json();const ms=Math.round(performance.now()-began);netLatency=netLatency?Math.round(netLatency*.7+ms*.3):ms;if(!r.ok)throw Object.assign(Error(d.error||"Ошибка сервера"),{fatal:r.status===401,status:r.status});return d;}finally{clearTimeout(timeout);}
 }
 function lobbyMessage(s){const el=$("coopStatus");if(el)el.textContent=s;}
 function openLobby(message="Выберите героя и создайте комнату"){
  active=false;state="menu";soundtrack.pause();$("coopLink").textContent="";
  panel('<h2>GRIMBORN · ДУЭТ</h2><p>Оригинальная кампания · 2 игрока · TEST1</p><p>Тот же движок, автоатаки, оружие, боссы каждые 3 минуты и Хранитель на 30-й минуте.</p><label>Герой <select id="coopHero">'+heroes.map((h,i)=>'<option value="'+i+'">'+esc(h[0])+'</option>').join("")+'</select></label><p><label>Карта <select id="coopMap"><option value="0">Лес проклятых</option><option value="1">Пещера</option></select></label></p><p><label>Сложность <select id="coopDifficulty"><option value="0">Странник</option><option value="1">Воин</option><option value="2">Кошмар</option></select></label></p><p><label><input id="coopDirect" type="checkbox"> Прямая связь (Wi-Fi / интернет) · эксперимент</label><small style="display:block;color:#9e9689;font-size:12px">По умолчанию быстрый WebSocket. Экспериментальная прямая связь через STUN требует согласия обоих игроков; при неудаче вернётся WebSocket.</small></p><button id="coopCreate" class="full start" onclick="CampaignCoop.connect(&quot;host&quot;)">СОЗДАТЬ КОМНАТУ</button><input id="coopCode" maxlength="18" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Код из 6 символов"><button id="coopJoin" class="full" onclick="CampaignCoop.connect(&quot;guest&quot;)">ВОЙТИ ПО КОДУ</button><p id="coopStatus">'+esc(message)+'</p><p><a href="/coop-native.html">Прежняя тестовая арена</a></p>');
  $("coopHero").value=String(chosenHero);$("coopMap").value=String(chosenMap);$("coopDifficulty").value=String(chosenLevel);$("coopDirect").checked=preferredDirect;$("coopCode").value=lastJoinCode;
  $("coopCode").addEventListener?.("input",e=>{e.target.value=normalizeCode(e.target.value).slice(0,6);});

 }
 function waiting(d){if(active)return;panel('<h2>КОД КОМНАТЫ</h2><p class="coop-roomcode" style="user-select:all;-webkit-user-select:all">'+esc(d.code)+'</p><button class="full" onclick="CampaignCoop.copyCode()">СКОПИРОВАТЬ КОД</button><p id="coopStatus">'+(d.status==="waiting"?"Ожидаем второго игрока…":d.transport==="negotiating"?"Проверяем прямую связь"+(d.deadlineInMs?" · "+Math.ceil(d.deadlineInMs/1000)+" с":"")+"…":"Подключаем игроков…")+'</p><button class="full" onclick="CampaignCoop.leave()">ОТМЕНА</button>');}
 async function copyCode(){try{await navigator.clipboard.writeText(code);lobbyMessage("Код скопирован. Отправьте напарнику.");}catch{lobbyMessage("Выделите код и скопируйте вручную.");}}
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
   try{const raw=JSON.stringify(role==="host"?CoopStream.pack(v):v),seq=++this.campaignSeq,count=Math.ceil(raw.length/12000);if(raw.length>MAX_FRAME+1024||count>17)return false;
    for(let i=0;i<count;i++)this.dc.send(JSON.stringify({seq,i,count,data:raw.slice(i*12000,(i+1)*12000)}));if(role==="guest")motion.sent("direct",seq,performance.now());return true;}catch{return false;}
  }
  receive(raw){
   if(this.closed||typeof raw!=="string"||raw.length>48000)return;let q;try{q=JSON.parse(raw);}catch{return;}
   if(!q||!Number.isSafeInteger(q.seq)||q.seq<=0||!Number.isInteger(q.i)||!Number.isInteger(q.count)||q.count<1||q.count>17||q.i<0||q.i>=q.count||typeof q.data!=="string"||q.data.length>12000)return;
   if(!this.pieces||q.seq>this.pieces.seq)this.pieces={seq:q.seq,count:q.count,parts:new Map()};const s=this.pieces;if(s.seq!==q.seq||s.count!==q.count)return;s.parts.set(q.i,q.data);if(s.parts.size!==q.count)return;
   let v;try{v=JSON.parse(Array.from({length:s.count},(_,i)=>s.parts.get(i)).join(""));}catch{return;}this.lastReceive=performance.now();
   if(role==="host")receiveInput(v,0,s.seq,"direct");else if(active)acceptFrame(v);
  }
  hostFrame(){if(active&&role==="host"&&performance.now()-(this.sentAt||0)>=42){const f=snapshot();if(f&&this.sendCampaign(f))this.sentAt=performance.now();}}
  guestFrame(){if(active&&role==="guest")this.sendCampaign(localInput());}
  async heartbeat(){
   await super.heartbeat();
   if(this.closed||this.mode!=="direct"||!this.pc?.getStats)return;
   try{const stats=await this.pc.getStats(),byId=new Map();let pair;
    stats.forEach(v=>byId.set(v.id,v));stats.forEach(v=>{if(v.type==="transport"&&v.selectedCandidatePairId)pair=byId.get(v.selectedCandidatePairId);});
    if(!pair)stats.forEach(v=>{if(v.type==="candidate-pair"&&v.nominated&&v.state==="succeeded")pair=v;});
    if(pair){const a=byId.get(pair.localCandidateId)?.candidateType,b=byId.get(pair.remoteCandidateId)?.candidateType;directPath=a==="host"&&b==="host"?"LAN":a==="srflx"||b==="srflx"||a==="prflx"||b==="prflx"?"P2P":"";
     if(Number.isFinite(pair.currentRoundTripTime))directLatency=Math.round(pair.currentRoundTripTime*1000);}
   }catch{}
  }
 }
 const normalizeCode=value=>String(value||"").toUpperCase().replace(/[АВЕКМНОРСТУХ]/g,c=>({"А":"A","В":"B","Е":"E","К":"K","М":"M","Н":"H","О":"O","Р":"P","С":"C","Т":"T","У":"Y","Х":"X"}[c])).replace(/[\s-]+/g,"");
 function connectionToken(){return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");}
 function lockLobby(value){for(const id of ["coopCreate","coopJoin","coopHero","coopMap","coopDifficulty","coopDirect","coopCode"]){const el=$(id);if(el)el.disabled=value;}}
 async function connect(which){
  if(token||connecting)return;chosenHero=Number($("coopHero").value);chosenMap=Number($("coopMap").value);chosenLevel=Number($("coopDifficulty").value);const joinCode=normalizeCode($("coopCode").value);lastJoinCode=joinCode;preferredDirect=$("coopDirect").checked;
  if(which==="guest"&&!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/.test(joinCode)){lobbyMessage("Введите код из 6 символов.");return;}
  connecting=true;lockLobby(true);lobbyMessage("Подключаемся…");const gen=++generation;
  try{const capable=!!window.GrimbornCoopRTC?.supported()&&preferredDirect;const payload=which==="host"?{map:chosenMap,hero:chosenHero,difficulty:chosenLevel,rtc:capable,campaign:true,stun:capable}:{code:joinCode,hero:chosenHero,rtc:capable,campaign:true,stun:capable};
   const key=which+JSON.stringify(payload);if(!pendingConnection||pendingConnection.key!==key||Date.now()-pendingConnection.at>80000)pendingConnection={key,token:connectionToken(),at:Date.now()};
   let d;for(let attempt=0;attempt<2;attempt++){try{d=await api(which==="host"?"create":"join",{...payload,requestToken:pendingConnection.token},null);break;}catch(err){if(err.status||attempt||gen!==generation)throw err;lobbyMessage("Восстанавливаем подключение…");}}
   if(gen!==generation)return;if(!d?.campaign)throw Error("Несовместимая версия сервера");token=d.token;pendingConnection=null;code=d.code;role=which;waiting(d);
   if(d.transport==="negotiating"&&capable){session=new CampaignRTC({role,token,api,stun:true,campaignFallback:true,gatherMs:6500,input:()=>({x:0,y:0,dash:false,upgrade:-1}),onState:onRoom,onMode:(m,v)=>{mode=m;onRoom(v);if(m==="relay"){session=null;lastInputSeq=lastMailboxSeq=-1;directLatency=0;directPath="";poll(gen);}},onError:e=>leave(e)});await session.start(d);}
   else{mode="relay";onRoom(d);poll(gen);}
  }catch(e){if(gen===generation){if(e.status)pendingConnection=null;if(token){leave(e.message||"Не удалось войти");}else openLobby(e.name==="AbortError"?"Сервер не ответил. Нажмите вход ещё раз с тем же кодом.":e.message||"Не удалось войти");}}
  finally{if(gen===generation){connecting=false;lockLobby(false);}}
 }
 function relayBody(){const seq=++netSeq;if(role==="guest")motion.sent("relay",seq,performance.now());return {seq,input:role==="guest"?localInput():null,frame:active&&role==="host"?CoopStream.pack(snapshot()):null,after:role==="guest"?lastMailboxSeq:-1};}
 function acceptRelay(d){
  if(!active)onRoom(d);else if(role==="host"&&d.input)receiveInput(d.input,d.inputAge,d.inputSeq??null);
  else if(role==="guest"&&d.frame){if(Number.isInteger(d.frameSeq))lastMailboxSeq=Math.max(lastMailboxSeq,d.frameSeq);acceptFrame(d.frame);}
 }
 function startFallback(gen){
  if(gen!==generation||!token)return;
  if(!mailboxTried&&window.CoopMailboxSocket&&window.WebSocket){
   mailboxTried=true;
   const url=(location.protocol==="https:"?"wss://":"ws://")+location.host+"/api/room/campaign-ws";
   mailboxSocket=new CoopMailboxSocket.Session({url,token,interval:role==="guest"?50:80,onReady:()=>{if(gen===generation)mode="websocket";},onPacket:(d,latency)=>{if(gen!==generation)return;netLatency=netLatency?Math.round(netLatency*.7+latency*.3):Math.round(latency);acceptRelay(d);},onFallback:()=>{if(gen!==generation)return;mailboxSocket=null;mode="relay";startFallback(gen);}});
   mailboxSocket.start();return;
  }
  if(!pump){pump=new CoopStream.Pump(()=>relayRound(gen),{interval:100,cap:3});pump.startManual();}
 }
 async function relayRound(gen){
  if(gen!==generation||!token)return;
  try{
   const d=await api("campaign",relayBody());if(gen!==generation)return;acceptRelay(d);
  }catch(e){if(gen!==generation)return;if(e.fatal){leave(e.message);return;}lobbyMessage("Связь восстанавливается…");}
 }
 async function poll(gen){
  if(gen!==generation||!token)return;
  if(active){startFallback(gen);return;}
  await relayRound(gen);
  if(gen===generation&&token)netTimer=setTimeout(()=>poll(gen),active?0:300);
 }
 function leave(message="Вы вышли из комнаты"){
  const old=token;token=null;connecting=false;pendingConnection=null;lastJoinCode="";++generation;clearTimeout(netTimer);pump?.stop();pump=null;mailboxSocket?.close();mailboxSocket=null;mailboxTried=false;clearTimeout(bootTimer);bootTimer=null;session?.close();session=null;
  active=false;role=null;lastFrame=previous=null;lastFrameSeq=-1;frameSeq=0;frameAt=0;remoteAt=0;lastDash=lastUlt=dashSeq=ultSeq=netSeq=0;choice=-1;choiceId=0;selection=null;localPrediction=null;localOverlay=false;result=null;timeline.reset();lastMailboxSeq=lastInputSeq=appliedInputSeq=-1;inputChannel="relay";appliedInputChannel="";appliedInputTime=0;motion.reset();predCorrection={x:0,y:0};lastHudAt=lastVisualAttack=nextVisualAttack=0;ingestedId=-1;netRate=netLast=netLatency=0;lastGuestCue=-1;lastGuestRenderAt=0;directPath="";directLatency=0;lastPauseKey=lastChoiceMenu="";release();
  if(old)api("leave",{},old).catch(()=>{});openLobby(message);
 }
 function openGuestPause(){
  if(localOverlay){localOverlay=false;$("menu").classList.add("hidden");return;}localOverlay=true;release();predCorrection={x:0,y:0};panel('<h2>ПАУЗА МЕНЮ</h2><p>Ведущий и мир продолжают игру.</p><button class="full" onclick="CampaignCoop.openGuestPause()">ПРОДОЛЖИТЬ</button><button class="full" onclick="CampaignCoop.leave()">ВЫЙТИ ИЗ КОМНАТЫ</button>');
 }
 return Object.freeze({get active(){return active;},guestActive:()=>active&&role==="guest",remoteContext:()=>active&&role==="host"&&ownerId==="guest",openLobby,connect,copyCode,leave,pick,openGuestPause,requestDash,requestUltimate,stepPlayers,guestAcid,guestSpore,caveRock,stepUltimates,stepWeapons,stepShots,enemyStep,enemyShot,bladeHits,bossZone,collectGem,levelUp,checkDeaths,participants,constrain,closestDistance,finish,guestFrame,drawPartner,render,renderArena,
  // Test hooks stay on the test-only entry point; no server commands.
  stamp,testStart(d){role=d.role||"host";setup(d);},testInput:receiveInput,testIntent(seq,channel="relay"){motion.sent(channel,seq,performance.now());return localInput();},testMotion:()=>({prediction:localPrediction,correction:predCorrection,pace:timeline.pace}),testFrame:snapshot,testAccept:acceptFrame,testPlayers:()=>({host,guest}),testContexts:()=>contexts,testChoose:applyChoice,testTimeline:()=>timeline});
})();
window.CampaignCoop=CampaignCoop;
window.CampaignCoopBaseRender=render;
