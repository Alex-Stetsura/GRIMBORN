// Run-local expedition sites. Pure rules above, one explicit solo participant
// adapter here; a future authoritative host owns decisions and reward grants.
let sideQuest=null,sideSecret=null,sideQuestSerial=0;
const SIDE_QUEST_REWARD=Object.freeze({gold:35,xp:16,secretGold:20,secretXP:8});
// The village cart ritual now uses a real well and street geometry. The
// existing quest reward is unchanged. Carrying water is exposed to actual
// accepted damage; no invulnerability, speed changes or special combat actor.
const VillageCart=(()=>{
 const REACH=28, RANGE=510;
 function layout(origin){
  const cx=Math.floor(origin.x/800),cy=Math.floor(origin.y/800),options=[];
  const clear=path=>path.every((a,i)=>!LocationGeometry.blocked(2,a.x,a.y,12)&&(!i||!LocationGeometry.firstBlock(2,path[i-1].x,path[i-1].y,a.x-path[i-1].x,a.y-path[i-1].y,12)));
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const cell=LocationGeometry.cell(2,cx+dx,cy+dy),well=cell.objects.find(o=>o.kind==="villageWell"),cart=cell.objects.find(o=>o.kind==="brokenCart"),lane=cell.objects.find(o=>o.kind==="villageLane"),houses=cell.objects.filter(o=>o.kind==="plagueHouse");
   if(!well||!cart||!lane||houses.length!==2)continue;
   const load={x:well.x+well.w+25,y:well.y+well.h/2},pour={x:cart.x+cart.w*.5,y:cart.y+cart.h+25};
   const street=lane.x+lane.w/2,north=Math.min(...houses.map(h=>h.y))-27,east=Math.max(...houses.map(h=>h.x+h.w))+31;
   const short=[pour,{x:street,y:pour.y},{x:street,y:north},{x:load.x,y:north},load];
   const long=[pour,{x:east,y:pour.y},{x:east,y:north},{x:load.x,y:north},load];
   if(!clear(short)||!clear(long)||[...short,...long].some(a=>dist(a,pour)>RANGE-8)||dist(load,pour)<230)continue;
   options.push({x:pour.x,y:pour.y,load,pour,well,cart,short,long,water:0,cleansed:false,distance:dist(pour,origin)});
  }
  return options.sort((a,b)=>a.distance-b.distance)[0]||null;
 }
 function active(q=sideQuest){return map===2&&q?.phase==="active"&&!!q.cart&&!q.cart.cleansed&&state==="play"&&!sideQuestBusy()&&p.hp>0&&time<=q.deadline&&dist(p,q)<=RANGE;}
 const target=q=>q.cart.water>0?q.cart.pour:q.cart.load;
 function near(q=sideQuest){return active(q)&&dist(p,target(q))<=REACH&&!LocationGeometry.firstBlock(2,p.x,p.y,target(q).x-p.x,target(q).y-p.y,0);}
 function prompt(){return near()?sideQuest.cart.water>0?"ОБМЫТЬ ПОВОЗКУ · E":"НАБРАТЬ ВОДУ · E":"";}
 function interact(){
  if(!near())return false;const q=sideQuest,s=q.cart;
  if(s.water>0){s.cleansed=true;s.water=0;particle(s.pour.x,s.pour.y,"#a8c9bc",14);toast("ПОВОЗКА ОЧИЩЕНА · УПОКОЙ СТРАЖУ");GameEvents.emit("village:cart-cleansed",{id:q.id});}
  else{s.water=2;particle(s.load.x,s.load.y,"#a8c9bc",10);toast("ВЕДРО ПОЛНО · ВЕРНИСЬ К ПОВОЗКЕ. ДВА УДАРА ПРОЛЬЮТ ВОДУ");GameEvents.emit("village:water-filled",{id:q.id});}
  $("sideQuestInteract").classList.add("hidden");return true;
 }
 GameEvents.on("player:hurt",e=>{if(!active()||!sideQuest.cart.water||!(e.appliedDamage>0))return;const q=sideQuest;splash(q);});
 function splash(q){q.cart.water--;particle(p.x,p.y,"#94b5af",8);toast(q.cart.water?"ВОДА ПРОЛИЛАСЬ · ПОЛОВИНА ВЕДРА":"ВЕДРО ПУСТО · ВЕРНИСЬ К КОЛОДЦУ");GameEvents.emit("village:water-spilled",{id:q.id,remaining:q.cart.water});}
 function markers(q){if(q.cart.cleansed)return [{...q.cart.pour,color:q.def.color,symbol:"⚑",name:"Долг могильщика",track:true}];const t=target(q);return [{...t,color:"#b1cebf",symbol:"◇",name:q.cart.water?"Очистить повозку":"Набрать воду",track:true}];}
 function status(q){const s=q.cart;return s.cleansed?"ВОДА · ✓":s.water?"НЕСИ ВОДУ · "+s.water+"/2":"НАБЕРИ ВОДУ У КОЛОДЦА";}
 function draw(q){if(q.phase!=="active")return;const s=q.cart,t=target(q),x=X(t.x),y=Y(t.y);if(!s.cleansed&&x>-60&&x<W+60&&y>-60&&y<H+60){c.save();c.strokeStyle="#b1cebf";c.globalAlpha=.78;c.lineWidth=2;c.beginPath();c.ellipse(x,y,18,8,0,0,Math.PI*2);c.stroke();c.fillStyle="#cfddd0";c.font="bold 11px sans-serif";c.textAlign="center";c.fillText(s.water?"ОБМЫТЬ · E":"КОЛОДЕЦ · E",x,y-18);c.restore();}}
 function drawCarry(q){if(q?.phase!=="active"||!q.cart?.water)return;const x=X(p.x)+13,y=Y(p.y)-13;c.save();c.translate(x,y);c.fillStyle="#453c32";c.beginPath();c.moveTo(-5,-4);c.lineTo(5,-4);c.lineTo(3,5);c.lineTo(-3,5);c.closePath();c.fill();c.strokeStyle="#b29a71";c.lineWidth=1.3;c.stroke();c.strokeStyle="#759e98";c.beginPath();c.ellipse(0,-3,4,safeWater(q),0,0,Math.PI*2);c.stroke();c.strokeStyle="#caaf88";c.beginPath();c.arc(0,-4,4,Math.PI,0);c.stroke();c.restore();}
 const safeWater=q=>q.cart.water===2?2:1;
 return Object.freeze({layout,prompt,interact,markers,status,draw,drawCarry,RANGE});
})();
// Post-clear Forest cache: genuine tree roots on either side of the existing
// bridge. The original first-run cache/appearance and other maps stay exact.
// A local hand-carved clue is readable only on the real plank, not on the atlas.
const ForestCacheClue=(()=>{
 const REACH=31,VISIBLE=110;
 function layout(){
  const n=save.campaign?.victories?.[0];
  if(map!==0||!CampaignProgress.isCleared(0)||!Number.isSafeInteger(n)||n<1||p.challenge||chosenChallenge||Expedition.active()||GuardianEcho.active()||window.CampaignCoop?.active)return null;
  const objs=LocationGeometry.cell(0,-5,3).objects,bridge=objs.find(o=>o.kind==="bridge"),trees=objs.filter(o=>o.kind==="tree");
  if(!bridge||trees.length!==4)return null;
  const clue={x:bridge.x+bridge.w/2,y:bridge.y+bridge.h/2},westTree=trees.filter(t=>t.x<bridge.x).sort((a,b)=>a.y-b.y)[0],southTree=trees.filter(t=>t.x>bridge.x).sort((a,b)=>b.y-a.y)[0];
  if(!westTree||!southTree)return null;
  const west={x:westTree.x-42,y:westTree.y+westTree.h/2},south={x:southTree.x+southTree.w/2,y:southTree.y+southTree.h+43};
  const bankWest=bridge.x-33,bankEast=bridge.x+bridge.w+23;
  const wp=[clue,{x:bankWest,y:clue.y},{x:west.x,y:clue.y},west],sp=[clue,{x:bankEast,y:clue.y},{x:bankEast,y:south.y},south];
  const legal=pts=>pts.every((a,i)=>!LocationGeometry.blocked(0,a.x,a.y,12)&&(!i||!LocationGeometry.firstBlock(0,pts[i-1].x,pts[i-1].y,a.x-pts[i-1].x,a.y-pts[i-1].y,12)));
  if(!legal(wp)||!legal(sp)||[west,south].some(t=>LocationGeometry.blocked(0,t.x,t.y,42)||dist(t,clue)<115+REACH+24)||dist(west,south)<230)return null;
  const left=n%2===1,spot=left?west:south;
  return {x:spot.x,y:spot.y,clue:{x:clue.x,y:clue.y,left,read:false,path:left?wp:sp,root:left?westTree.id:southTree.id}};
 }
 function current(){const q=sideSecret;return map===0&&q?.clue&&q.phase==="waiting"&&!q.discovered&&!q.rewarded&&!window.CampaignCoop?.active&&!Expedition.active()&&!GuardianEcho.active()?q:null;}
 function near(){const q=current();return !!(q&&state==="play"&&p.hp>0&&!sideQuestBusy()&&!sideQuestActive()&&!RouteChoices.active()&&dist(p,q.clue)<=REACH&&!LocationGeometry.firstBlock(0,p.x,p.y,q.clue.x-p.x,q.clue.y-p.y,0));}
 function prompt(){return near()?"ЗАРУБКА ДОЗОРНОГО · E":"";}
 function inspect(){
  if(!near())return false;const q=current();q.clue.read=true;
  toast(q.clue.left?"ЗАРУБКА · ЗАПАДНЫЙ БЕРЕГ, К СЕВЕРНОМУ ДЕРЕВУ":"ЗАРУБКА · ВОСТОЧНЫЙ БЕРЕГ, К ЮЖНОМУ ДЕРЕВУ");return true;
 }
 function draw(){
  const q=current();if(!q||dist(p,q.clue)>VISIBLE||LocationGeometry.firstBlock(0,p.x,p.y,q.clue.x-p.x,q.clue.y-p.y,0))return;
  // Three cuts carved into a real plank. No glow, floating arrow, marker or
  // new object; readable relief at the native Forest ground-art scale.
  const x=X(q.clue.x),y=Y(q.clue.y),d=q.clue.left?-1:1;
  c.save();c.translate(x,y);c.scale(d,1);c.lineCap="round";
  const cuts=dy=>{c.beginPath();for(const [ax,ay,bx,by] of [[-5,-3,-4,3],[-1,-3,0,3],[3,-3,4,3],[-6,1,6,-1]]){c.moveTo(ax,ay+dy);c.lineTo(bx,by+dy);}};
  cuts(.45);c.strokeStyle="#2a231b";c.lineWidth=2.1;c.stroke();cuts(-.35);c.strokeStyle="#a78b60";c.lineWidth=.85;c.globalAlpha=.86;c.stroke();c.restore();
 }
 return Object.freeze({layout,near,prompt,inspect,draw});
})();
function sideQuestParticipants(){return [{id:"solo",x:p.x,y:p.y,maxHp:p.max,alive:p.hp>0}];}
function sideQuestActive(){return sideQuest?.phase==="active";}
function sideQuestReset(){
 const def=SideQuestRules.defs[map];sideQuest=sideSecret=null;
 $("sideQuestInteract").classList.add("hidden");
 if(!def||p.challenge||chosenChallenge)return;
 const ps=SideQuestRules.positions(map),fortress=map===4&&typeof FortressSiege!=="undefined"?FortressSiege.layout(ps.quest):null,necropolis=map===6&&!window.CampaignCoop?.active&&typeof NecropolisEpitaphs!=="undefined"?NecropolisEpitaphs.layout(ps.quest):null,cart=map===2&&!window.CampaignCoop?.active?VillageCart.layout(ps.quest):null,q=cart?{x:cart.x,y:cart.y}:fortress?{x:fortress.x,y:fortress.y}:necropolis?{x:necropolis.x,y:necropolis.y}:LocationGeometry.clearing(map,ps.quest.x,ps.quest.y,125),forestCache=map===0?ForestCacheClue.layout():null,s=forestCache||LocationGeometry.clearing(map,ps.secret.x,ps.secret.y,42);
 sideQuest={id:++sideQuestSerial,...q,def,phase:"waiting",discovered:false,points:[],targets:[],rewarded:false};if(fortress)sideQuest.fortress=fortress;if(necropolis)sideQuest.necropolis=necropolis;if(cart)sideQuest.cart=cart;
 sideSecret={id:++sideQuestSerial,...s,def,phase:"waiting",discovered:false,rewarded:false};
}
function sideQuestBusy(){return morbiusFight||encounterActive()||randomEncounter?.phase==="offer"||guardianRun?.spawned||p.challenge||portalMode||time>=1730;}
function sideQuestNearby(){
 if(state!=="play"||sideQuestBusy())return null;
 if(sideQuest?.phase==="waiting"&&dist(p,sideQuest)<42)return sideQuest;
 if(sideSecret?.phase==="waiting"&&dist(p,sideSecret)<29&&!sideQuestActive())return sideSecret;
 return null;
}
function sideQuestInteraction(){
 if(GuardianTransformations.prompt())return GuardianTransformations.interact();
 if(typeof GuardianEcho!=="undefined"&&GuardianEcho.active())return GuardianEcho.interact();
 if(Expedition.active())return Expedition.offer();
 if(map===4&&FortressRouteAid.prompt())return FortressRouteAid.interact();
 if(map===2&&VillageCart.prompt())return VillageCart.interact();
 if(map===0&&typeof ForestWatch!=="undefined"&&ForestWatch.prompt())return ForestWatch.interact();
 if(map===7&&AbyssQuestFold.prompt())return AbyssQuestFold.interact();
 if(map===7&&typeof AbyssSeal!=="undefined"&&AbyssSeal.prompt())return AbyssSeal.interact();
 if(map===6&&typeof NecropolisEpitaphs!=="undefined"&&NecropolisEpitaphs.prompt())return NecropolisEpitaphs.interact();
 if(map===6&&NecropolisPassage.prompt())return NecropolisPassage.interact();
 if(map===3&&typeof SwampCrossing!=="undefined"&&SwampCrossing.prompt())return SwampCrossing.interact();
 if(map===5&&typeof CathedralChimes!=="undefined"&&CathedralChimes.prompt())return CathedralChimes.interact();
 if(map===0&&ForestCacheClue.prompt())return ForestCacheClue.inspect();
 const q=sideQuestNearby(),btn=$("sideQuestInteract");
 if(!q)return false;
 q.discovered=true;q.phase="offer";state="sideQuest";release();soundtrack.pause();btn.classList.add("hidden");
 const secret=q===sideSecret,d=q.def;
 panel('<div class="curse-card" style="--soul-color:'+d.color+'"><div class="curse-sigil">'+(secret?"◇":"⚑")+'</div><div class="eyebrow">'+(secret?"ТАЙНИК":"ПОБОЧНОЕ ЗАДАНИЕ")+'</div><h2>'+(secret?d.secret:d.name)+'</h2><p>'+(secret?d.secretHint:q.cart?"Набери воду в деревенском колодце (E), принеси её к повозке и обмой (E). Переулок короче, обход вокруг дома безопаснее. Два полученных удара прольют воду; можно наполнить ведро снова. Одолей могильщика и двух заражённых. Очищение и победа нужны для прежней награды.":q.necropolis?"Пройди в царский склеп. Прочитай три надписи у саркофагов и обелиска (E), одолей хранителя, колесницу и жреца. Можно сражаться до чтения или читать во время боя. Если встретишь Царя, вспомненное имя позволит запечатать один саркофаг его Свиты.":(q.procession?CathedralRouteJourney.offerText(q):q.voidFold?AbyssQuestFold.offerText(q):null)||d.desc)+'</p><div class="curse-good"><b>НАГРАДА</b><span>'+(Economy.format(Economy.amount(secret?SIDE_QUEST_REWARD.secretGold:SIDE_QUEST_REWARD.gold))+" золота · "+(secret?8:16)+" XP")+'</span></div><button class="full start" onclick="resolveSideQuest('+q.id+',true)">'+(secret?"ОТКРЫТЬ":"ПРИНЯТЬ")+'</button><button class="full" onclick="resolveSideQuest('+q.id+',false)">ПРОЙТИ МИМО</button></div>');
 return true;
}
function sideQuestGrant(q){
 if(q.rewarded)return false;
 q.rewarded=true;const secret=q===sideSecret;const gain=Economy.grant(secret?SIDE_QUEST_REWARD.secretGold:SIDE_QUEST_REWARD.gold);p.xp+=secret?SIDE_QUEST_REWARD.secretXP:SIDE_QUEST_REWARD.xp;
 particle(q.x,q.y,q.def.color,16);toast("✦ "+(secret?q.def.secret:q.def.name)+" · +"+Economy.format(gain)+" золота");GameEvents.emit("sidequest:complete",{id:q.def.id,secret,ownerId:"solo",map});return true;
}
function resolveSideQuest(id,accept){
 if(state!=="sideQuest"||typeof accept!=="boolean")return false;
 const q=[sideQuest,sideSecret].find(z=>z?.id===id&&z.phase==="offer");if(!q)return false;
 if(!accept){q.phase="declined";resume();return true;}
 if(q===sideSecret){q.phase="done";sideQuestGrant(q);resume();return true;}
 q.phase="active";q.start=time;q.deadline=time+75;q.hold=0;q.spawned=false;q.targets=[];
 if(q.necropolis)NecropolisEpitaphs.prepare(q);else if(q.def.mode==="collect")for(let j=0;j<3;j++){const a=j*Math.PI*2/3-.5;q.points.push({...LocationGeometry.free(map,q.x+Math.cos(a)*67,q.y+Math.sin(a)*67,15),done:false,hold:0});}
 resume();return true;
}
function sideQuestSpawn(q){
 if(q.spawned||enemies.length>145)return false;
 const def=EnemyTypes.get(q.def.type);if(!def)return false;
 const stats=def.stats(time),scale=mapThreat(),bossPos=q.fortress?{x:q.fortress.defenders[0].x,y:q.fortress.defenders[0].y}:q.necropolis?{x:q.necropolis.defenders[0].x,y:q.necropolis.defenders[0].y}:LocationGeometry.free(map,q.x+74,q.y-15,24);
 const hp=(510+time*.48)*diff[level][1]*scale,damage=Math.min(32,stats[2]*1.18*diff[level][2]*balanceProfile().damageStart);
 const m={...bossPos,questId:q.id,questBoss:true,miniBoss:true,big:true,type:q.def.type,bossTitle:q.def.boss,bossKind:"sideQuest",wave:0,phase:1,hp,max:hp,speed:Math.min(58,enemyMovementSpeed(q.def.type,true,stats)),damage,hit:0,bladeCD:0,dead:false,attack:1.75,warn:0,attackAnim:0,specialActive:0,specialZones:[],specialColor:q.def.color,serial:0};
 // Existing types supply genuine movement and model; custom attacks below.
 if(q.fortress)m.fortSiegeRole="commander";def.init?.(m,{big:true,time,level,map});enemies.push(m);q.targets.push(m);q.boss=m;q.spawned=true;boss=m;
 soundtrack.setMode("boss");GameEvents.emit("boss:spawn",m);
 // Two ordinary attendants with the same map's native enemy type.
 const defaultMinion=map===0?0:map===1?8:map===2?10:21+(map-3)*4;
 for(let j=0;j<2;j++){
  const stationed=(q.fortress||q.necropolis)?.defenders[j+1],minionType=stationed?stationed.type:defaultMinion,md=EnemyTypes.get(minionType),values=md.stats(time);
  const a=j*Math.PI+1.55,pos=stationed?{x:stationed.x,y:stationed.y}:LocationGeometry.free(map,q.x+Math.cos(a)*100,q.y+Math.sin(a)*100,11),life=values[0]*diff[level][1]*scale*(1+time/balanceProfile().hpClock);
  const e={...pos,questId:q.id,big:false,type:minionType,hp:life,max:life,speed:enemyMovementSpeed(minionType,false,values),damage:values[2]*diff[level][2]*balanceProfile().damageStart,hit:0,bladeCD:0,dead:false,warn:0,attack:0,attackAnim:0,shootCD:2,shootWarn:0,immortalBy:null,shieldFlash:0,flankLane:j};
  if(q.fortress&&stationed)e.fortSiegeRole=stationed.role;md.init?.(e,{big:false,time,level,map});enemies.push(e);q.targets.push(e);GameEvents.emit("enemy:spawn",e);
 }
 return true;
}
function sideQuestFinish(success){
 const q=sideQuest;if(q?.phase!=="active")return false;
 q.phase=success?"done":"failed";q.ended=time;
 for(const e of q.targets)if(!e.dead)retireEnemy(e);
 refreshBossPointer();if(success){sideQuestGrant(q);if(q.necropolis)NecropolisEpitaphs.settle(q);}else toast("ОБЕТ НАРУШЕН · "+q.def.name);
 return true;
}
function sideQuestUpdate(dt){
 if(typeof GuardianEcho!=="undefined"&&GuardianEcho.active()){const btn=$("sideQuestInteract"),prompt=GuardianEcho.prompt();btn.classList.toggle("hidden",!prompt);if(prompt)btn.textContent=prompt;return;}
 const btn=$("sideQuestInteract"),routePrompt=GuardianTransformations.prompt()||(map===4?FortressRouteAid.prompt():"")|| (map===2&&VillageCart.prompt()?VillageCart.prompt():map===0&&typeof ForestWatch!=="undefined"?ForestWatch.prompt():map===7&&typeof AbyssSeal!=="undefined"?(AbyssQuestFold.prompt()||AbyssSeal.prompt()):map===3&&typeof SwampCrossing!=="undefined"?SwampCrossing.prompt():map===5&&typeof CathedralChimes!=="undefined"?CathedralChimes.prompt():map===6&&typeof NecropolisEpitaphs!=="undefined"?(NecropolisEpitaphs.prompt()||NecropolisPassage.prompt()):"")||(map===0?ForestCacheClue.prompt():""),near=routePrompt?null:sideQuestNearby();btn.classList.toggle("hidden",!near&&!routePrompt);
 if(routePrompt)btn.textContent=routePrompt;else if(near)btn.textContent=near===sideSecret?"◇ ОТКРЫТЬ ТАЙНИК · E":"⚑ ОСМОТРЕТЬ · E";
 for(const q of [sideQuest,sideSecret])if(q?.phase==="waiting"&&!q.discovered&&dist(p,q)<(q===sideSecret?115:360)){
  q.discovered=true;toast((q===sideSecret?"◇ ТАЙНИК ПОБЛИЗОСТИ":"⚑ ПОБОЧНОЕ ЗАДАНИЕ")+" · "+(q===sideSecret?q.def.secret:q.def.name));
 }
 const q=sideQuest;if(q?.phase!=="active")return;
 if(sideQuestBusy()||time>q.deadline||dist(p,q)>(q.cart?VillageCart.RANGE:q.fortress?440:330)||p.hp<=0){sideQuestFinish(false);return;}
 if(!q.spawned){sideQuestSpawn(q);return;}
 if(q.def.mode==="collect"&&!q.necropolis)for(const a of q.points)if(!a.done){a.hold=dist(p,a)<22?a.hold+dt:0;if(a.hold>=1.2){a.done=true;particle(a.x,a.y,q.def.color,8);}}
 if(q.procession)CathedralRouteJourney.tick(q,dt);else if(q.def.mode==="hold"&&!q.cart&&dist(p,q)<55)q.hold+=dt;
 if(q.fortress)FortressSiege.update(q,dt);
 if(q.boss?.questKilled&&q.targets.every(e=>e.questKilled)&&(q.def.mode!=="collect"||q.points.every(a=>a.done))&&(q.def.mode!=="hold"||(q.cart?q.cart.cleansed:q.procession?CathedralRouteJourney.complete(q):q.hold>=12))&&(!q.fortress||q.fortress.cap))sideQuestFinish(true);
}
function sideQuestCancel(){if(sideQuestActive())sideQuestFinish(false);$("sideQuestInteract").classList.add("hidden");}
function sideQuestMarkers(){
 const points=[];if(sideQuest?.voidFold)points.push(...AbyssQuestFold.markers(sideQuest));if(sideQuest?.procession&&sideQuest.phase==="active")points.push(...CathedralRouteJourney.questMarkers(sideQuest));if(sideQuest?.cart&&sideQuest.phase==="active")points.push(...VillageCart.markers(sideQuest));if(sideQuest?.necropolis&&sideQuest.phase==="active")points.push(...NecropolisEpitaphs.markers(sideQuest));if(sideQuest?.fortress&&sideQuest.phase==="active")points.push(...FortressSiege.markers(sideQuest));for(const q of [sideQuest,sideSecret])if(!((q?.fortress||q?.necropolis||q?.cart||q?.procession)&&q.phase==="active")&&q?.discovered&&["waiting","active","offer"].includes(q.phase))points.push({x:q.x,y:q.y,color:q.def.color,symbol:q===sideSecret?"◇":"⚑",name:q===sideSecret?q.def.secret:q.def.name,track:true});return points;
}
function sideQuestStatus(){const q=sideQuest;if(q?.phase!=="active")return "";const extra=q.voidFold?" · "+AbyssQuestFold.questStatus(q):q.procession?" · "+CathedralRouteJourney.questStatus(q):q.cart?" · "+VillageCart.status(q):q.fortress?" · "+FortressSiege.status(q):q.necropolis?" · "+NecropolisEpitaphs.status(q):q.def.mode==="collect"?" · "+q.points.filter(a=>a.done).length+"/3":q.def.mode==="hold"?" · "+Math.min(12,Math.floor(q.hold))+"/12 с":"";return "⚑ "+q.def.name+" · "+Math.ceil(Math.max(0,q.deadline-time))+" с"+extra;}
BossTypes.register("sideQuest",(e,dt,n)=>{
 if(e.dead||e.frozen>0)return;
 const q=sideQuest;if(q?.phase!=="active"||q.id!==e.questId)return;
 const phase=e.hp/e.max<.4?2:1;
 if(phase!==e.phase){e.phase=phase;e.warn=0;e.specialActive=0;e.attack=.8;particle(e.x,e.y,e.specialColor,12);GameEvents.emit("boss:phase",e);}
 if(e.warn>0){e.warn-=dt;if(e.warn<=0)finishRecurringSpecial(e);return;}
 if(e.specialActive>0){advanceRecurringSpecial(e,dt);return;}
 if((e.attack-=dt)<=0&&n<210){
  e.specialKind="sideQuest";e.specialName=phase===2?"ПОСЛЕДНИЙ ОБЕТ":q.def.boss;
  e.specialOX=e.x;e.specialOY=e.y;e.tx=p.x;e.ty=p.y;e.specialAngle=Math.atan2(p.y-e.y,p.x-e.x);e.specialDamage=e.damage*1.35;e.specialZones=SideQuestRules.zones(q.def.pattern,phase,e,p,e.serial++);
  e.specialDuration=Math.max(...e.specialZones.map(z=>z.t+z.d));e.specialElapsed=0;e.specialHit=false;e.specialActive=0;e.warnMax=1.15;e.warn=e.warnMax;GameEvents.emit("boss:warn",e);
 }
});

// Challenge/expedition modes intentionally have no site; an ordinary enemy
// with no questId must not match an absent quest. Preserve ownership rules.
GameEvents.on("enemy:death",e=>{const q=sideQuest;if(q&&e.questId===q.id&&(!q.necropolis||e.killOwnerId==="solo"))e.questKilled=true;});
