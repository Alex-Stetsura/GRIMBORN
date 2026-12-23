// Challenge mode: persistent unlocks, per-player run ledger, no network assumptions.
const ChallengeDefinitions=Object.freeze({
 dash:{title:"Сотня шагов сквозь смерть",description:"Соверши 100 рывков и победи финального хранителя.",hero:4,reward:"Берсерк",symbol:"⚒",target:100},
 solo:{title:"Оружие последнего воина",description:"Победи всех девять боссов и финального хранителя без дополнительных оружий. Основная атака и её улучшения разрешены.",hero:5,reward:"Проклятый рыцарь",symbol:"♜",target:9},
 noheal:{title:"Обет истекающей крови",description:"Победи финального хранителя без восстановления HP и воскрешений. Максимум HP и броню повышать можно.",hero:6,reward:"Ведьма",symbol:"☾",target:1}
});
save.challengeUnlocked=save.challengeUnlocked===true;
save.challengeHeroes=Object.fromEntries(Object.values(ChallengeDefinitions).map(d=>[d.hero,save.challengeHeroes?.[d.hero]===true]));
let chosenChallenge=null,challengeDiscovery=null;
function challengeAvailable(id){return save.challengeUnlocked&&Object.hasOwn(ChallengeDefinitions,id);}
function trialBegin(id,cinematic=true){
 if(state!=="challenges"||!challengeAvailable(id))return false;
 chosenChallenge=id;level=Math.max(1,level);start({cinematic});return true;
}
function startNormalRun(cinematic=true){chosenChallenge=null;start({cinematic});}
function openChallenges(){
 if(!["menu","challenges"].includes(state))return;
 state="challenges";
 panel(`<div class="title-kicker">Обитель Обетов</div><h2>ИСПЫТАНИЯ</h2>${save.challengeUnlocked?
 '<p>Отдельные забеги с первой минуты. Сложность Воин или Кошмар. Победи хранителя, выполнив условие. Награда за первое прохождение — новый игровой герой.</p>'+Object.entries(ChallengeDefinitions).map(([id,d])=>`<button class="full" onclick="trialBegin('${id}')"><b>${d.symbol} ${d.title}</b><small>${d.description}<br>${save.challengeHeroes[d.hero]?"✓ ГЕРОЙ ОТКРЫТ":"НАГРАДА · "+d.reward}</small></button>`).join("") :
 '<p>🔒 На сложности «Кошмар» найди знак вопроса далеко на востоке, победи Судью Обетов и открой режим навсегда.</p>'}
 <button class="title-start" onclick="main()">В МЕНЮ</button>`);
}
function initializeChallenge(player){
 const id=challengeAvailable(chosenChallenge)?chosenChallenge:null;
 player.challenge=id?{id,ownerId:"solo",dashes:0,bossWaves:[],failed:false,completed:false,reward:null}:null;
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
 if(challengeSolo()&&challengeExtraWeapon())p.challenge.failed=true;
 const q=challengeDiscovery;
 if(q&&!q.enemy&&!q.defeated&&!morbiusFight&&!encounterActive()&&dist(p,q)<75)spawnTrialJudge(q);
}
function trialStatus(){
 const r=p.challenge;if(!r)return "";
 if(r.failed)return "✕ ИСПЫТАНИЕ ПРОВАЛЕНО";
 if(r.id==="dash")return "⚒ РЫВКИ "+Math.min(r.dashes,100)+"/100";
 return r.id==="solo"?"♜ БОССЫ "+r.bossWaves.length+"/9 · ОДНО ОРУЖИЕ":"☾ ЛЕЧЕНИЕ ЗАПРЕЩЕНО";
}
function settleChallenge(win){
 const r=p.challenge;if(!r||r.completed||!win||!guardianRun.defeated||r.failed)return null;
 if(r.id==="dash"&&r.dashes<100||r.id==="solo"&&(challengeExtraWeapon()||r.bossWaves.length<9))return null;
 const d=ChallengeDefinitions[r.id];r.completed=true;
 if(!save.challengeHeroes[d.hero]){save.challengeHeroes[d.hero]=true;r.reward=d.reward;store();}
 return r.reward;
}
GameEvents.on("player:dash",()=>{const r=p.challenge;if(r?.id==="dash")r.dashes=Math.min(100,r.dashes+1);});
function challengeCanFinish(){return !challengeSolo()||p.challenge.failed||p.challenge.bossWaves.length>=9;}
GameEvents.on("enemy:death",e=>{const r=p.challenge;if(r?.id==="solo"&&e.big&&!e.trialJudge&&!e.finalGuardian&&!e.morbiusBoss&&!e.encounterId&&e.wave>=1&&e.wave<=9&&!r.bossWaves.includes(e.wave))r.bossWaves.push(e.wave);});
function trialMapMarker(){
 const q=challengeDiscovery;
 return q&&!q.enemy&&!q.defeated?{x:q.x,y:q.y,color:"#c4a4ff",symbol:"?",name:"Обитель Обетов",track:true}:null;
}
function spawnTrialJudge(q){
 if(q.enemy||q.defeated||state!=="play")return;
 const hp=Math.round(3600+Math.min(4500,p.lv*150)+Math.min(3500,time*4));
 const pos=LocationGeometry.free(map,q.x+45,q.y,24);
 const e={...pos,type:3,big:true,trialJudge:true,bossKind:"trialJudge",bossTitle:"СУДЬЯ ОБЕТОВ",wave:0,phase:1,hp,max:hp,speed:57,damage:24,dead:false,hit:0,bladeCD:0,attack:1.75,warn:0,attackAnim:0,specialActive:0,specialZones:[],specialColor:"#baaddb",serial:0};
 q.enemy=e;enemies.push(e);boss=e;soundtrack.setMode("boss");GameEvents.emit("boss:spawn",e);toast("☠ СУДЬЯ ОБЕТОВ · ТАЙНЫЙ БОСС");
 return e;
}
function trialJudgeWarning(e){
 const phase=e.phase,tx=p.x,ty=p.y,a=Math.atan2(ty-e.y,tx-e.x),z=[];
 e.specialKind="trialJudge";e.specialName=["Печать покаяния","Раскол обета","Последний приговор"][phase-1];
 e.specialOX=e.x;e.specialOY=e.y;e.specialDamage=27+(phase-1)*6;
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
