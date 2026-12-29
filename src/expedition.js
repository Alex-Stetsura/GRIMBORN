// The Forest's optional short, objective-led expedition. No campaign seals,
// clock gold, quest reward or parallel combat engine: normal actors and loot.
const Expedition=(()=>{
 const title="Погребальный огонь",color="#e7b77d",limit=720,holdRequired=42;
 const base=[25,34,44],huntBonus=[15,20,25],extra=[45,56,68];
 let r=null,serial=0;
 const active=()=>!!r&&!r.settled;
 const reward=(risk=false,path=r?.path)=>Math.floor(Economy.amount(base[level]+(path==="hunt"?huntBonus[level]:0)+(risk?extra[level]:0),0,save.midas,false));
 const pos=(x,y,n=40)=>LocationGeometry.clearing(0,x,y,n);
 function prepare(enabled){
  r=null;
  if(enabled&&map===0){r={id:++serial,phase:"seek",camp:pos(-43,13,35),fire:pos(3420,-1280,120),hunt:pos(4680,840,125),final:pos(-2280,1680,125),hold:0,wave:false,path:null,targets:[],boss:null,risk:false,settled:false};}
  $("sideQuestInteract").classList.add("hidden");
 }
 function open(){
  if(state!=="menu"||map!==0)return false;
  panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ЛЕС ПРОКЛЯТЫХ · ЭКСПЕДИЦИЯ</div><h2>${title}</h2><p>Последний дозор не вернулся. Отыщи их погасший костёр и верни имена павших. Выбери способ снять проклятие, затем реши, рискнуть ли ради дополнительной добычи.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${reward(false,"defend")}–${reward(false,"hunt")} ◈ · с капитаном до ${reward(true,"hunt")} ◈</span></div><p>До 12 минут. Обычная экипировка и развитие героя. Гибель или уход без возвращения лишают награды. Печать Хранителя и главы не открываются.</p>${save.expeditionFire?.clears?`<p>Возвращений: ${save.expeditionFire.clears} · капитан: ${save.expeditionFire.risks||0}</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
  state="expedition-menu";return true;
 }
 function begin(){
  if(!["expedition-menu","over"].includes(state)||map!==0||!readyToStartHero())return false;
  chosenChallenge=null;start({expedition:true});return true;
 }
 function target(){
  if(!active())return null;
  switch(r.phase){case "seek":case "defend":return r.fire;case "hunt":return r.boss&&!r.boss.dead?r.boss:r.hunt;case "return":case "extract":return r.camp;case "final":return r.boss&&!r.boss.dead?r.boss:r.final;}
  return null;
 }
 function near(){
  return active()&&state==="play"&&["seek","hunt","return","extract","final"].includes(r.phase)&&!((r.phase==="hunt"||r.phase==="final")&&r.boss)&&dist(p,target())<=42;
 }
 function spawnAt(site,big=false,role=""){
  if(role==="final")bossSpawnCount=Math.max(3,bossSpawnCount);
  const before=enemies.length;spawn(big);
  if(enemies.length<=before)return null;
  const e=enemies[enemies.length-1],loc=LocationGeometry.free(0,site.x+Math.cos(before*2.399)*85,site.y+Math.sin(before*2.399)*85,big?24:11);
  e.x=loc.x;e.y=loc.y;e.expeditionId=r.id;e.expeditionRole=role;
  if(big){e.miniBoss=true;e.economyWave=undefined;e.bossTitle=role==="final"?"ПРОКЛЯТЫЙ КАПИТАН":"УТРАЧЕННЫЙ ДОЗОРНЫЙ";}
  r.targets.push(e);return e;
 }
 function reinforce(n){
  for(let i=0;i<n&&enemies.length<125;i++)spawnAt(r.fire,false,"siege");
 }
 function offer(){
  if(!near())return false;
  $("sideQuestInteract").classList.add("hidden");
  if(r.phase==="hunt"||r.phase==="final"){
   const role=r.phase==="final"?"final":"hunt";
   r.boss=spawnAt(target(),true,role);if(!r.boss)return false;
   toast(role==="hunt"?"УТРАЧЕННЫЙ ДОЗОРНЫЙ · ПОВЕРГНИ ПРОКЛЯТИЕ":"ПРОКЛЯТЫЙ КАПИТАН · ПОСЛЕДНИЙ ПОЕДИНОК");return true;
  }
  if(r.phase==="extract"){return !!finish(true);}
  state="expedition-choice";release();soundtrack.pause();
  if(r.phase==="seek"){
   panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ПОГАСШИЙ КОСТЁР</div><h2>Имена дозорных</h2><p>Сажа ещё тёплая. На камне — имена погибших. Один из дозорных всё ещё бродит в лесу. Можно помянуть их здесь либо найти источник проклятия.</p><button class="full start" onclick="Expedition.choose('defend')">ЗАЖЕЧЬ КОСТЁР<small>${reward(false,"defend")} ◈ · оборонять круг 42 секунды, не подпуская мертвецов к огню</small></button><button class="full" onclick="Expedition.choose('hunt')">ПОЙТИ ПО СЛЕДУ<small>${reward(false,"hunt")} ◈ · найти дозорного у камней и победить его в бою</small></button></div>`);
  }else{
   panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ПОСЛЕДНИЙ ПРИЮТ ДОЗОРА</div><h2>Имена восстановлены</h2><p>Теперь можно уйти. Но капитан не упокоен: к западу от костра слышен скрежет его доспехов. Если пойдёшь за ним, поставишь на кон всю добычу.</p><button class="full start" onclick="Expedition.choose('safe')">ВЕРНУТЬСЯ · +${reward()} ◈</button><button class="full" onclick="Expedition.choose('risk')">ОХОТА НА КАПИТАНА · +${reward(true)} ◈<small>Победи капитана и вернись к костру живым. Отступление с золотом невозможно.</small></button></div>`);
  }
  return true;
 }
 function choose(path){
  if(!active()||state!=="expedition-choice")return false;
  if(r.phase==="seek"&&["hunt","defend"].includes(path)){
   r.path=path;r.phase=path;
   if(path==="defend")reinforce(7);
   toast(path==="hunt"?"ИДИ ПО СЛЕДУ ДОЗОРНОГО":"ЗАЩИТИ ОГОНЬ · НЕ ПОДПУСКАЙ ВРАГОВ");
  }else if(r.phase==="return"&&["safe","risk"].includes(path)){
   if(path==="safe"){r.phase="extract";return !!finish(true);}
   r.risk=true;r.phase="final";r.boss=null;toast("КАПИТАН ЖДЁТ · ВСЯ ДОБЫЧА НА КОНУ");
  }else return false;
  state="play";resume();return true;
 }
 function update(dt){
  if(!active()||state!=="play")return;
  if(time>=limit){r.expired=true;finish(false);return;}
  if(r.phase==="defend"){
   const contested=enemies.some(e=>!e.dead&&dist(e,r.fire)<52);
   if(dist(p,r.fire)<90&&!contested)r.hold=Math.min(holdRequired,r.hold+dt);
   if(r.hold>=holdRequired*.5&&!r.wave){r.wave=true;reinforce(6);}
   if(r.hold>=holdRequired){r.phase="return";toast("ИМЕНА СОХРАНЕНЫ · ВЕРНИСЬ К КОСТРУ");}
  }
  if((r.phase==="hunt"||r.phase==="final")&&r.boss?.expeditionKilled){
   r.phase=r.phase==="hunt"?"return":"extract";r.boss=null;
   toast("ИМЕНА СОХРАНЕНЫ · ВЕРНИСЬ К КОСТРУ");
  }
  const btn=$("sideQuestInteract");btn.classList.toggle("hidden",!near());
  if(near())btn.textContent=r.phase==="seek"?"ОСМОТРЕТЬ КОСТЁР · E":r.phase==="hunt"?"ВЫЗВАТЬ ДОЗОРНОГО · E":r.phase==="final"?"ВЫЗВАТЬ КАПИТАНА · E":"ВЕРНУТЬСЯ · E";
 }
 function markers(){const t=target();return t?[{x:t.x,y:t.y,color,symbol:"✦",name:r.phase==="return"||r.phase==="extract"?"Костёр возвращения":r.phase==="hunt"?"След дозорного":r.phase==="final"?"Капитан":"Погребальный огонь",track:true}]:[];}
 function status(){
  if(!active())return "";
  const t=target(),distText=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"";
  const label={seek:"Найди костёр",defend:"Защити огонь · "+Math.floor(r.hold)+"/"+holdRequired+" с",hunt:r.boss?"Повергни дозорного":"Найди след дозорного",return:"Вернись к костру",extract:"Возвращение с добычей",final:r.boss?"Повергни капитана":"Найди капитана"}[r.phase];
  return "✦ "+label+distText+" · "+clock(Math.max(0,limit-time));
 }
 function draw(){
  if(!active()||!["play","pause","expedition-choice","upgrade"].includes(state))return;
  // The actual camp and ritual sites are made of the existing native forest
  // gravestones/logs/fire; the objective arrow works even without map purchase.
  const t=target();if(!t)return;
  drawFuneralCamp({...r.camp,map:0},true);
  if(r.phase==="seek"||r.phase==="defend")drawFuneralCamp({...r.fire,map:0},r.phase==="defend");
  else if((r.phase==="hunt"||r.phase==="final")&&!r.boss)drawFuneralCamp({...t,map:0},false);
  let x=X(t.x),y=Y(t.y);
  if(r.phase==="defend"){c.save();c.strokeStyle=color;c.globalAlpha=.6;c.lineWidth=2;c.beginPath();c.ellipse(x,y,90,90*.72,0,0,Math.PI*2);c.stroke();c.lineWidth=4;c.globalAlpha=.95;c.beginPath();c.ellipse(x,y,90,90*.72,0,-Math.PI/2,-Math.PI/2+Math.PI*2*r.hold/holdRequired);c.stroke();c.restore();}
  if(x>30&&x<W-30&&y>65&&y<H-100){c.save();c.fillStyle=color;c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("✦",x,y-52);c.restore();}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.save();c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.fillStyle=color;c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();c.restore();}
 }
 function settle(win){
  if(!active()||state==="over"||win&&(r.phase!=="extract"||p.hp<=0||dist(p,r.camp)>42||time>=limit)||!Economy.beginSettlement())return false;
  r.settled=true;
  const earned=win?reward(r.risk):0;
  if(win){save.gold+=earned;const q=save.expeditionFire&&typeof save.expeditionFire==="object"?save.expeditionFire:{};save.expeditionFire={clears:Math.max(0,Math.floor(+q.clears||0))+1,risks:Math.max(0,Math.floor(+q.risks||0))+(r.risk?1:0),best:Math.max(0,+q.best||0,level+1)};}
  store();window.DeathReview?.finish(win?"win":p.hp<=0?"dead":"exit");RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold:earned,duration:time,hp:p.hp,maxHp:p.max,outcome:win?"win":p.hp<=0?"dead":"exit",player:p});
  $("sideQuestInteract").classList.add("hidden");state="over";soundtrack.pause();release();GuardianArena.reset();DragonCompanion.reset();
  panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ЭКСПЕДИЦИЯ · ${title}</div><h2>${win?"ДОЗОР УПОКОЕН":r.expired?"ОГОНЬ ПОГАС":p.hp<=0?"ТЫ ПАЛ":"ЭКСПЕДИЦИЯ ПРЕРВАНА"}</h2><p>${win?(r.risk?"Капитан упокоен.":"Имена возвращены."):"Добыча осталась в лесу."}<br>${clock(time)} · ${kills} врагов · уровень ${p.lv}</p><p class="gold">+${earned} ◈</p><button class="full start" onclick="Expedition.begin()">ЕЩЁ РАЗ</button><button class="full" onclick="main()">В МЕНЮ</button></div>`);return true;
 }
 GameEvents.on("enemy:death",e=>{if(active()&&e.expeditionId===r.id&&e.killOwnerId==="solo")e.expeditionKilled=true;});
 return Object.freeze({active,prepare,open,begin,offer,choose,update,markers,status,draw,settle,snapshot:()=>r});
})();
