// Challenge mode: persistent unlocks, per-player run ledger, no network assumptions.
const ChallengeDefinitions=Object.freeze({
 dash:{title:"Сотня шагов сквозь смерть",description:"Соверши 100 рывков и победи финального хранителя.",hero:4,reward:"Берсерк",symbol:"⚒",target:100},
 solo:{title:"Оружие последнего воина",description:"Победи всех девять боссов и финального хранителя без дополнительных оружий. Основная атака и её улучшения разрешены.",hero:5,reward:"Проклятый рыцарь",symbol:"♜",target:9},
 noheal:{title:"Обет истекающей крови",description:"Победи финального хранителя без восстановления HP и воскрешений. Максимум HP и броню повышать можно.",hero:6,reward:"Ведьма",symbol:"☾",target:1},
 swiftWaves:{title:"Хронометр палача",description:"Убей первых трёх волновых боссов до начала следующей волны каждого (06:00, 09:00, 12:00), затем победи хранителя.",relic:"executionHourglass",reward:"Часы палача",symbol:"⌛",target:3},
 hunterCount:{title:"Кровь ста пятидесяти",description:"Убей 150 обычных врагов до 10:00. Боссы и призванные сюжетными событиями враги не считаются. Затем победи хранителя.",relic:"huntersShard",reward:"Осколок охотника",symbol:"◆",target:150,deadline:600},
 forge:{title:"Кузница двух стихий",description:"Открой две разные эволюции оружия в одном забеге до 20:00 и победи хранителя.",seal:"forgeSeal",reward:"Печать кузницы",symbol:"✦",target:2,deadline:1200},
 brink:{title:"На грани могилы",description:"До 15:00 проживи суммарно 45 секунд с HP ниже 35% (не в паузе, не в меню), затем победи хранителя.",seal:"brinkSeal",reward:"Печать стойкости",symbol:"☠",target:45,deadline:900},
 echo:{title:"Эхо хранителей",description:"Вызови хранителя у региональной печати с 06:00 до 09:00 и победи до 15:00. Вторая волна и выжившие боссы остаются. Обычная прокачка героя и реликвия действуют.",seal:"echoSeal",reward:"Печать Восьми",symbol:"♛",target:8,deadline:900}
});
save.challengeUnlocked=save.challengeUnlocked===true;
save.challengeHeroes=Object.fromEntries(Object.values(ChallengeDefinitions).filter(d=>Number.isInteger(d.hero)).map(d=>[d.hero,save.challengeHeroes?.[d.hero]===true]));
const oldEchoSeal=save.trialSeals?.echoSeal===true;
save.trialSeals=Object.fromEntries(Object.values(ChallengeDefinitions).filter(d=>d.seal&&d.seal!=="echoSeal").map(d=>[d.seal,save.trialSeals?.[d.seal]===true]));
if(oldEchoSeal)save.trialSeals.echoSeal=true;
let chosenChallenge=null,challengeDiscovery=null,chosenEchoRule="legacy";
// A finite post-campaign rematch in the existing Trials mode. The only
// permanent result is one best time per land/difficulty and a collection seal.
const GuardianEcho=(()=>{
 const START=360,END=540,LIMIT=900,REACH=42;
 const active=()=>p?.challenge?.id==="echo";
 const equalSelected=()=>chosenChallenge==="echo"&&chosenEchoRule==="equal"&&unlocked();
 const equal=()=>active()&&p.challenge.echo?.rule==="equal";
 // This loan is run-local: never overwrite or persist account ranks.
 const LOAN_GLOBAL=8,LOAN_CLASS=6,LOAN_LAND=4;
 const classRank=(max)=>Math.min(max,LOAN_CLASS);
 const rangerLoan=Object.freeze({damage:6,rate:6,crit:6,revives:3,hp:6,regen:6,speed:6,armor:6,dodge:6,reflect:6});
 const landLoan=land=>land>0?{damage:.0375*LOAN_LAND*(land>1?1.25:1),health:.03125*LOAN_LAND*(land>1?1.25:1),armor:.0125*LOAN_LAND*(land>1?1.25:1)}:null;
 const unlocked=()=>!window.CampaignCoop?.active&&CampaignProgress.maps.every(m=>CampaignProgress.isCleared(m.id));
 const current=()=>active()?p.challenge:null;
 function siteFor(land){
  const fork=RouteChoices.layout(land)?.fork,def=RouteChoices.defs[land];
  return fork&&def&&!LocationGeometry.blocked(land,fork.x,fork.y,12)?{x:fork.x,y:fork.y,name:def.name,color:def.color}:null;
 }
 function records(rule="legacy"){
  const raw=rule==="equal"?save.guardianEchoEqual:save.guardianEcho,out={};if(raw?.version!==1||!raw.maps||typeof raw.maps!=="object"||Array.isArray(raw.maps))return out;
  for(const {id} of CampaignProgress.maps)for(const d of [1,2]){
   const q=raw.maps[id]?.[d];if(!q||!Number.isInteger(q.ms)||!Number.isInteger(q.callMs)||!Number.isInteger(q.hero)||q.hero<0||q.hero>=heroes.length||q.callMs<START*1000||q.callMs>=END*1000||q.ms<=q.callMs||q.ms>=LIMIT*1000)continue;
   (out[id]??={})[d]={ms:q.ms,callMs:q.callMs,hero:q.hero};
  }return out;
 }
 const record=(land=map,diffId=Math.max(1,level),rule="legacy")=>records(rule)[land]?.[diffId]||null;
 const nightmareCount=(rows=records())=>CampaignProgress.maps.filter(m=>!!rows[m.id]?.[2]).length;
 const sealed=()=>nightmareCount()===CampaignProgress.maps.length&&save.trialSeals.echoSeal===true;
 function prepare(r){const site=siteFor(r.map);r.echo={site,rule:equalSelected()?"equal":"legacy",calledAt:null,calling:false,reason:null,newRecord:false,pending:false};if(!site){r.failed=true;r.echo.reason="site";}}
 function atSite(r=current()){
  const s=r?.echo?.site;return !!(s&&r.map===map&&dist(p,s)<=REACH&&!LocationGeometry.firstBlock(map,p.x,p.y,s.x-p.x,s.y-p.y,0));
 }
 function canCall(){
  const r=current();return !!(r&&unlocked()&&!r.failed&&!r.completed&&r.ownerId==="solo"&&state==="play"&&p.hp>0&&r.difficulty===level&&time>=START&&time<END&&nextBoss>=END&&bossSpawnCount>=2&&!r.echo.calling&&r.echo.calledAt===null&&!guardianRun.spawned&&!morbiusFight&&!encounterActive()&&!sideQuestActive()&&!RouteChoices.active()&&atSite(r));
 }
 function canSpawn(){const r=current();return !!(r&&!r.failed&&r.echo?.calling&&r.echo.calledAt===time&&time>=START&&time<END&&state==="play"&&r.map===map&&r.difficulty===level&&p.hp>0&&atSite(r));}
 const arenaAllowed=g=>!!(canSpawn()&&g?.echoTrial===true&&g.finalGuardian&&g.guardianMap===map);
 const prompt=()=>canCall()?"♛ ВЫЗВАТЬ ХРАНИТЕЛЯ · E":"";
 function interact(){
  if(!canCall())return false;const r=current();r.echo.calledAt=time;r.echo.calling=true;
  let g;try{g=spawnFinalGuardian();}finally{r.echo.calling=false;}
  if(!g){r.echo.calledAt=null;return false;}
  if(!GuardianArena.active()){r.failed=true;r.echo.reason="site";finish(false);return false;}
  $("sideQuestInteract").classList.add("hidden");
  GameEvents.emit("guardian:echo-called",{ownerId:"solo",map,difficulty:level,at:time,x:p.x,y:p.y,guardian:g.guardianId});
  return true;
 }
 function canFinish(){
  const r=current(),g=guardianRun.enemy;return !!(r&&!r.failed&&!r.completed&&r.echo?.calledAt>=START&&r.echo.calledAt<END&&time<LIMIT&&time>r.echo.calledAt&&p.hp>0&&r.ownerId==="solo"&&r.map===map&&r.difficulty===level&&unlocked()&&guardianRun.defeated&&g?.echoTrial===true&&g.finalGuardian&&g.guardianMap===map&&g.dead&&g.killOwnerId==="solo"&&(!guardianRun.arm||guardianRun.arm.dead&&guardianRun.arm.killOwnerId==="solo"));
 }
 function update(){
  const r=current();if(!r||state!=="play")return false;
  const fail=r.failed||!unlocked()||r.map!==map||r.difficulty!==level||time>=LIMIT||r.echo.calledAt===null&&time>=END;
  if(!fail)return false;r.failed=true;r.echo.reason=r.echo.reason||(time>=LIMIT?"limit":r.echo.calledAt===null&&time>=END?"missed":"invalid");finish(false);return true;
 }
 function settle(win){
  const r=current();if(!r)return null;if(!win){r.failed=true;r.echo.reason??=p.hp<=0?"death":"exit";return null;}if(!canFinish())return null;r.completed=true;
  const ms=Math.min(LIMIT*1000-1,Math.round(time*1000)),callMs=Math.min(END*1000-1,Math.round(r.echo.calledAt*1000)),rule=r.echo.rule,rows=records(rule),before=rows[map]?.[level];
  if(before&&before.ms<=ms)return null;
  (rows[map]??={})[level]={ms,callMs,hero};save[rule==="equal"?"guardianEchoEqual":"guardianEcho"]={version:1,maps:rows};r.echo.newRecord=true;
  const trophy=rule!=="equal"&&nightmareCount(rows)===CampaignProgress.maps.length&&!save.trialSeals.echoSeal;
  if(trophy)save.trialSeals.echoSeal=true;
  if(!store()){r.echo.pending=true;return null;}
  if(trophy)r.reward=ChallengeDefinitions.echo.reward;
  GameEvents.emit("guardian:echo-record",{ownerId:"solo",map,difficulty:level,ms,callMs,hero,rule,seal:trophy});return r.reward;
 }
 function status(){
  const r=current();if(!r)return "";const q=r.echo,label=q.rule==="equal"?"ЭХО РАВНЫХ":"ЭХО";
  if(r.failed)return q.reason==="missed"?"✕ "+label+" · ВЫЗОВ ПРОПУЩЕН":q.reason==="limit"?"✕ "+label+" · ВРЕМЯ ВЫШЛО":q.reason==="death"?"✕ "+label+" · ГИБЕЛЬ":"✕ "+label+" · ИСПЫТАНИЕ ПРЕРВАНО";
  if(r.completed)return q.pending?label+" · РЕКОРД НЕ СОХРАНЁН":q.newRecord?"✧ "+label+" · НОВЫЙ РЕКОРД":"✦ "+label+" · ПОБЕДА";
  if(q.calledAt!==null)return "♛ "+label+" · ДО 15:00 · "+clock(Math.max(0,LIMIT-time));
  return "♛ "+label+" · "+Math.ceil(dist(p,q.site)/10)*10+" м · "+(time<START?"ВЫЗОВ ЧЕРЕЗ "+clock(Math.max(0,START-time)):"ВЫЗОВ ДО 09:00 · "+clock(Math.max(0,END-time)));
 }
 function marker(){const r=current(),s=r?.echo?.site;return s&&!r.failed&&!r.completed&&r.echo.calledAt===null?{...s,symbol:"♛",name:"Эхо · "+s.name,track:true}:null;}
 function draw(){
  const q=marker();if(!q||!["play","pause","upgrade","curse"].includes(state))return;
  const x=X(q.x),y=Y(q.y),col=q.color;c.save();c.strokeStyle=col;c.fillStyle=col;c.globalAlpha=.83;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.lineWidth=2;c.setLineDash(time<START?[5,5]:[]);c.beginPath();c.ellipse(x,y,REACH,REACH*.72,0,Math.PI*2);c.stroke();c.setLineDash([]);c.font="bold 16px serif";c.textAlign="center";c.fillText("♛",x,y-33);c.font="bold 10px sans-serif";c.fillText(q.name,x,y-46);}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();c.rotate(-Math.atan2(dy,dx));c.font="bold 12px serif";c.textAlign="center";c.fillText("♛",0,-11);}
  c.restore();
 }
 function card(){
  if(!unlocked())return "";const label=(d,rule="legacy")=>{const q=record(map,d,rule);return q?clock(q.ms/1000)+","+String(Math.floor(q.ms%1000/10)).padStart(2,"0")+" · "+heroes[q.hero][0]:"—";};
  return `<button class="full" onclick="trialBegin('echo')"><b>♛ ЭХО ХРАНИТЕЛЕЙ</b><small>${CampaignProgress.maps[map].name} · ${diff[Math.max(1,level)][0]}<br>Вызови хранителя у печати с 06:00 до 09:00. Победи до 15:00. Раньше — меньше улучшений; позже — меньше времени на бой. Без золота и повторных наград кампании.<br>Воин: ${label(1)} · Кошмар: ${label(2)}<br>${sealed()?"✓ Печать Восьми":"Печать Восьми · Кошмар "+nightmareCount()+"/8"} · без боевого бонуса</small></button><button class="full" onclick="trialBegin('echo',true,'equal')"><b>♛ ЭХО · РАВНЫЕ УСЛОВИЯ</b><small>Заёмный профиль: общие ранги 8, классовые до 6, земля 4. Без личных реликвий; ульта и по одному инструменту. Темп ×1. Остальные правила те же. Личные покупки не меняются.<br>Воин: ${label(1,"equal")} · Кошмар: ${label(2,"equal")} · отдельные личные рекорды, без печати.</small></button>`;
 }
 return Object.freeze({START,END,LIMIT,REACH,active,equalSelected,equal,LOAN_GLOBAL,classRank,rangerLoan,landLoan,unlocked,siteFor,prepare,prompt,interact,canSpawn,arenaAllowed,canFinish,update,settle,status,marker,draw,card,record,nightmareCount,sealed,records});
})();
function trialRewardOwned(d){return d===ChallengeDefinitions.echo?GuardianEcho.sealed():d.hero!=null?save.challengeHeroes[d.hero]===true:d.relic?save.relics[d.relic]===true:save.trialSeals[d.seal]===true;}
function extendedTrial(id){const d=ChallengeDefinitions[id];return !!(d?.relic||d?.seal);}
function trialRewardLabel(d){return d.hero!=null?"ГЕРОЙ":d.relic?"РЕЛИКВИЯ":"КОЛЛЕКЦИОННАЯ ПЕЧАТЬ";}
function trialJournal(){
 return '<div class="title-kicker">КОЛЛЕКЦИЯ ПЕЧАТЕЙ</div>'+Object.values(ChallengeDefinitions).filter(d=>d.seal&&d!==ChallengeDefinitions.echo).map(d=>`<p><b>${save.trialSeals[d.seal]?"✓":"🔒"} ${d.symbol} ${d.reward}</b><br><small>${d.title} · коллекционная, без боевого бонуса</small></p>`).join("");
}
function challengeAvailable(id){return id==="echo"?GuardianEcho.unlocked():save.challengeUnlocked&&Object.hasOwn(ChallengeDefinitions,id);}
function trialBegin(id,cinematic=true,echoRule="legacy"){
 if(state!=="challenges"||!challengeAvailable(id)||extendedTrial(id)&&!CampaignProgress.isUnlocked(map)||id==="echo"&&!GuardianEcho.siteFor(map)||!readyToStartRun())return false;
 if(!["legacy","equal"].includes(echoRule)||echoRule==="equal"&&id!=="echo")return false;
 chosenChallenge=id;chosenEchoRule=echoRule;level=Math.max(1,level);start({cinematic});return true;
}
function startNormalRun(cinematic=true){if(!readyToStartRun())return false;chosenChallenge=null;chosenEchoRule="legacy";start({cinematic});}
function openChallenges(){
 if(!["menu","challenges"].includes(state))return;
 state="challenges";
 panel(`<div class="title-kicker">Обитель Обетов</div><h2>ИСПЫТАНИЯ</h2>${save.challengeUnlocked?
 '<p>Отдельные забеги с первой минуты. Сложность Воин или Кошмар. Победи хранителя, выполнив условие. Награды первого прохождения: герои, реликвии и коллекционные печати.</p>'+Object.entries(ChallengeDefinitions).filter(([id])=>id!=="echo").map(([id,d])=>`<button class="full" onclick="trialBegin('${id}')"><b>${d.symbol} ${d.title}</b><small>${d.description}<br>${trialRewardOwned(d)?"✓ "+trialRewardLabel(d)+" ПОЛУЧЕНА":trialRewardLabel(d)+" · "+d.reward}</small></button>`).join("")+trialJournal() :
 '<p>🔒 В обычном забеге на «Кошмаре» найди Обитель Обетов до появления Хранителя и победи Судью. Купленная карта покажет знак «?» в паузе.</p>'}${GuardianEcho.card()}
 <button class="title-start" onclick="main()">В МЕНЮ</button>`);
}
function initializeChallenge(player){
 const id=challengeAvailable(chosenChallenge)?chosenChallenge:null;
 player.challenge=id?{id,ownerId:player.ownerId||"solo",dashes:0,bossWaves:[],failed:false,completed:false,reward:null,
  difficulty:level,map,ordinaryKills:0,killSeen:new WeakSet(),waveTimes:{},synergies:new Set(),lowSeconds:0,lastTrialAt:0}:null;
 if(id==="echo")GuardianEcho.prepare(player.challenge);
 challengeDiscovery=level===2&&!save.challengeUnlocked&&!id?{...LocationGeometry.clearing(map,17000,0,130),enemy:null,defeated:false}:null;
 // Central health gate: apply to all healing sources (including encounter or
 // mod grants). It exists only for this player/run; damage remains unchanged.
 if(id==="noheal"){
  let hp=player.hp;
  Object.defineProperty(player,"hp",{enumerable:true,configurable:true,get(){return hp;},set(v){if(Number.isFinite(v))hp=Math.min(hp,v);}});
 }
}
function challengeNoHeal(){return p.challenge?.id==="noheal";}
function challengeSolo(){return p.challenge?.id==="solo";}
function challengeRunOptions(options){
 if(challengeSolo())return options.filter(o=>!["weapon","evolution"].includes(o[4]?.category)||o[4].id==="multi");
 if(challengeNoHeal())return options.filter(o=>!["Регенерация","Вампиризм"].includes(o[0]));
 return options;
}
function challengeExtraWeapon(){
 const ids=new Set(["fire","bolt","blades","spear","poison","ice","gust","dragon",...weaponDefinitions.keys()]);
 ids.delete("multi");return [...ids].some(id=>Number(p[id])>0);
}
function challengeUpdate(){
 if(GuardianEcho.active()){GuardianEcho.update();return;}
 const r=p.challenge;
 if(r&&extendedTrial(r.id)&&state==="play"){
  const now=time,dt=Math.max(0,Math.min(.1,now-r.lastTrialAt));r.lastTrialAt=now;
  if(r.map!==map||r.difficulty!==level||level<1)r.failed=true;
  if(r.id==="brink"&&!r.failed&&now<=900&&p.hp>0&&p.max>0&&p.hp/p.max<.35)r.lowSeconds=Math.min(45,r.lowSeconds+dt);
  if(r.id==="hunterCount"&&now>600&&r.ordinaryKills<150)r.failed=true;
  if(r.id==="forge"&&now>1200&&r.synergies.size<2)r.failed=true;
  if(r.id==="brink"&&now>900&&r.lowSeconds<45-1e-6)r.failed=true;
  if(r.id==="swiftWaves")for(let i=1;i<=3;i++)if(now>(i+1)*180&&r.waveTimes[i]===undefined)r.failed=true;
 }
 if(challengeSolo()&&challengeExtraWeapon())p.challenge.failed=true;
 const q=challengeDiscovery;
 if(q&&!q.enemy&&!q.defeated&&!morbiusFight&&!encounterActive()&&dist(p,q)<75)spawnTrialJudge(q);
}
function trialStatus(){
 const r=p.challenge;if(!r)return "";
 if(r.id==="echo")return GuardianEcho.status();
 if(r.failed)return "✕ ИСПЫТАНИЕ ПРОВАЛЕНО";
 if(r.id==="swiftWaves")return "⌛ В СРОК "+Object.keys(r.waveTimes).length+"/3";
 if(r.id==="hunterCount")return "◆ ОХОТА "+r.ordinaryKills+"/150 · ДО 10:00";
 if(r.id==="forge")return "✦ ЭВОЛЮЦИИ "+r.synergies.size+"/2 · ДО 20:00";
 if(r.id==="brink")return "☠ НА ГРАНИ "+Math.min(45,Math.floor(r.lowSeconds+1e-6))+"/45с · ДО 15:00";
 if(r.id==="dash")return "⚒ РЫВКИ "+Math.min(r.dashes,100)+"/100";
 return r.id==="solo"?"♜ БОССЫ "+r.bossWaves.length+"/9 · ОДНО ОРУЖИЕ":"☾ ЛЕЧЕНИЕ ЗАПРЕЩЕНО";
}
// Only the finished-run panel uses this receipt. Live HUD still uses trialStatus().
function trialSummaryDetail(win,trialReward){
 const r=p.challenge,d=ChallengeDefinitions[r?.id];
 if(!d||r.id==="echo")return trialStatus();
 let goal="",deadline=0,count=0;
 switch(r.id){
  case "dash":
   count=Math.min(d.target,r.dashes);goal="Рывки: "+count+"/"+d.target+(count<d.target?" · не хватает "+(d.target-count):"");break;
  case "solo":
   count=Math.min(d.target,r.bossWaves.length);goal="Волновые боссы: "+count+"/"+d.target+" · "+(r.failed||challengeExtraWeapon()?"условие одного оружия нарушено":"условие одного оружия соблюдено");break;
  case "noheal":
   goal="Обет: лечение и воскрешения запрещены";break;
  case "swiftWaves":{
   const waves=[1,2,3],achieved=w=>r.waveTimes[w]>=w*180&&r.waveTimes[w]<=(w+1)*180;
   count=waves.filter(achieved).length;
   const first=waves.find(w=>!achieved(w));
   goal="Волновые боссы в срок: "+count+"/3"+(first?" · "+(time>(first+1)*180?"первый незасчитанный срок: ":"следующая цель: ")+clock((first+1)*180)+" (волна "+first+")":"");break;
  }
  case "hunterCount":count=r.ordinaryKills;deadline=d.deadline;goal="Обычные враги: "+count+"/"+d.target;break;
  case "forge":count=r.synergies.size;deadline=d.deadline;goal="Разные эволюции: "+count+"/"+d.target;break;
  case "brink":count=r.lowSeconds>=d.target-1e-6?d.target:Math.floor(r.lowSeconds+1e-6);deadline=d.deadline;goal="HP ниже 35%: "+count+"/"+d.target+" с";break;
 }
 if(deadline)goal+=" · до "+clock(deadline)+(time>deadline&&count<d.target?" (срок истёк)":"");
 if(extendedTrial(r.id)&&(r.map!==map||r.difficulty!==level||level<1))goal+=" · земля или сложность изменены";
 const final=win?"Хранитель побеждён.":(guardianRun.defeated?"Хранитель побеждён, финальная победа не засчитана.":"Хранитель не побеждён.")+(p.hp<=0?" Герой погиб.":" Выход из забега.");
 const reward=r.completed?(trialReward?(saveWriteFailed?"Награда получена в этой сессии, сохранение не подтверждено.":""):"Награда уже открыта. Повторная награда не начисляется."):"";
 return d.title+"<br><small>"+goal+"<br>"+final+(reward?"<br>"+reward:"")+"</small>";
}
function settleChallenge(win){
 if(GuardianEcho.active())return GuardianEcho.settle(win);
 const r=p.challenge;if(!r||r.completed||!win||!guardianRun.defeated||r.failed)return null;
 if(r.id==="dash"&&r.dashes<100||r.id==="solo"&&(challengeExtraWeapon()||r.bossWaves.length<9))return null;
 const d=ChallengeDefinitions[r.id];if(!d)return null;
 if(extendedTrial(r.id)){
  if(time<1800||r.map!==map||r.difficulty!==level||level<1||!CampaignProgress.isUnlocked(map))return null;
  if(r.id==="swiftWaves"&&![1,2,3].every(w=>r.waveTimes[w]>=w*180&&r.waveTimes[w]<=(w+1)*180))return null;
  if(r.id==="hunterCount"&&r.ordinaryKills<150||r.id==="forge"&&r.synergies.size<2||r.id==="brink"&&r.lowSeconds<45-1e-6)return null;
 }
 r.completed=true;
 if(!trialRewardOwned(d)){
  if(d.hero!=null)save.challengeHeroes[d.hero]=true;
  else if(d.relic)save.relics[d.relic]=true;
  else if(d.seal)save.trialSeals[d.seal]=true;
  r.reward=d.reward;store();
  if(d.relic)GameEvents.emit("relic:unlocked",{id:d.relic,map,trial:r.id,ownerId:r.ownerId});
 }
 return r.reward;
}
GameEvents.on("player:dash",()=>{const r=p.challenge;if(r?.id==="dash")r.dashes=Math.min(100,r.dashes+1);});
function challengeCanFinish(){return GuardianEcho.active()?GuardianEcho.canFinish():!challengeSolo()||p.challenge.failed||p.challenge.bossWaves.length>=9;}
GameEvents.on("enemy:death",e=>{const r=p.challenge;if(r?.id==="solo"&&e.big&&!e.trialJudge&&!e.finalGuardian&&!e.morbiusBoss&&!e.encounterId&&e.wave>=1&&e.wave<=9&&!r.bossWaves.includes(e.wave))r.bossWaves.push(e.wave);});
// New trial counters use gameplay events only. No UI, wall time or cumulative save
// statistics can progress them; owner and actual death/ability provenance are checked.
GameEvents.on("enemy:death",e=>{
 const r=p.challenge;if(!r||!extendedTrial(r.id)||r.failed||r.completed||state!=="play"||e?.killOwnerId!==r.ownerId||!e.dead)return;
 if(r.id==="hunterCount"&&time<=600&&!e.big&&!e.miniBoss&&!e.trialJudge&&!e.finalGuardian&&!e.morbiusBoss&&!e.encounterId&&!r.killSeen.has(e)){
  r.killSeen.add(e);r.ordinaryKills=Math.min(150,r.ordinaryKills+1);
 }
 if(r.id==="swiftWaves"&&e.big&&!e.miniBoss&&!e.trialJudge&&!e.finalGuardian&&!e.morbiusBoss&&!e.encounterId&&Number.isInteger(e.wave)&&e.wave>=1&&e.wave<=3&&time>=e.wave*180&&time<=(e.wave+1)*180&&r.waveTimes[e.wave]===undefined)r.waveTimes[e.wave]=time;
});
GameEvents.on("run:synergy",v=>{
 const r=p.challenge;
 if(r?.id==="forge"&&!r.failed&&!r.completed&&state==="play"&&v?.ownerId===r.ownerId&&time<=1200&&allRunSynergies[v.id]&&isWeaponEvolved(v.id,p))r.synergies.add(v.id);
});
function trialMapMarker(){
 if(GuardianEcho.active())return GuardianEcho.marker();
 const q=challengeDiscovery;
 return q&&!q.enemy&&!q.defeated&&!guardianRun.spawned?{x:q.x,y:q.y,color:"#c4a4ff",symbol:"?",name:"Обитель Обетов",track:true}:null;
}
function spawnTrialJudge(q){
 if(q.enemy||q.defeated||guardianRun.spawned||state!=="play")return;
 const hp=Math.round(3600+Math.min(4500,p.lv*150)+Math.min(3500,time*4));
 const pos=LocationGeometry.free(map,q.x+45,q.y,24);
 const e={...pos,type:3,big:true,trialJudge:true,bossKind:"trialJudge",bossTitle:"СУДЬЯ ОБЕТОВ",wave:0,phase:1,hp,max:hp,speed:57,damage:24,dead:false,hit:0,bladeCD:0,attack:1.75,warn:0,attackAnim:0,specialActive:0,specialZones:[],specialColor:"#baaddb",serial:0};
 q.enemy=e;enemies.push(e);boss=e;soundtrack.setMode("boss");GameEvents.emit("boss:spawn",e);toast("☠ СУДЬЯ ОБЕТОВ · ТАЙНЫЙ БОСС");
 return e;
}
function trialJudgeWarning(e){
 const phase=e.phase,tx=p.x,ty=p.y,a=Math.atan2(ty-e.y,tx-e.x),z=[];
 e.specialKind="trialJudge";e.specialName=["Печать покаяния","Раскол обета","Последний приговор"][phase-1];
 e.specialOX=e.x;e.specialOY=e.y;e.tx=tx;e.ty=ty;e.specialAngle=a;e.specialDamage=27+(phase-1)*6;
 if(phase===1){
  for(let i=0;i<5;i++){let b=a+i*Math.PI*2/5;z.push({shape:"disc",x:tx+Math.cos(b)*42,y:ty+Math.sin(b)*42,r:23,t:i*.09,d:.25});}
  z.push({shape:"disc",x:tx,y:ty,r:23,t:.52,d:.24});
 }else if(phase===2){
  for(let i=0;i<4;i++){let b=a+i*Math.PI/2+e.serial*.21;z.push({shape:"strip",x:tx-Math.cos(b)*112,y:ty-Math.sin(b)*112,a:b,len:180,w:17,t:i*.14,d:.24});}
 }else{
  const gap=a+Math.PI*(e.serial%2?.5:-.5);
  for(let i=1;i<=5;i++)z.push({shape:"sector",x:e.x,y:e.y,a:gap+Math.PI,r:i*34,w:24,arc:Math.PI-.46,t:i*.16,d:.22});
  z.push({shape:"disc",x:tx,y:ty,r:31,t:.92,d:.28});
 }
 e.serial++;e.specialZones=z;e.specialDuration=Math.max(...z.map(q=>q.t+q.d));e.specialElapsed=0;e.specialHit=false;e.specialActive=0;e.warnMax=1.30-(phase-1)*.07;e.warn=e.warnMax;GameEvents.emit("boss:warn",e);
}
BossTypes.register("trialJudge",(e,dt,n)=>{
 if(e.dead||e.frozen>0)return;
 const phase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 if(phase!==e.phase){e.phase=phase;e.warn=0;e.specialActive=0;e.attack=.8;particle(e.x,e.y,e.specialColor,24);GameEvents.emit("boss:phase",e);}
 if(e.warn>0){e.warn-=dt;if(e.warn<=0)finishRecurringSpecial(e);return;}
 if(e.specialActive>0){advanceRecurringSpecial(e,dt);return;}
 if((e.attack-=dt)<=0&&n<365)trialJudgeWarning(e);
});
GameEvents.on("enemy:death",e=>{
 if(!e.trialJudge||e!==challengeDiscovery?.enemy||challengeDiscovery.defeated)return;
 challengeDiscovery.defeated=true;save.challengeUnlocked=true;store();refreshBossPointer();
 particle(e.x,e.y,"#e2cbff",35);toast("✦ КЛЮЧ ОБЕТОВ ПОЛУЧЕН · ИСПЫТАНИЯ В ГЛАВНОМ МЕНЮ");
});
