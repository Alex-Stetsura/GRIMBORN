// Optional short, objective-led expeditions in unlocked lands. No campaign seals,
// clock gold, quest reward or parallel combat engine: normal actors and loot.
const Expedition=(()=>{
 const title="Погребальный огонь",color="#e7b77d",limit=720,holdRequired=42;
 const base=[25,34,44],huntBonus=[15,20,25],extra=[45,56,68];
 let r=null,serial=0;
 const active=()=>!!r&&!r.settled;
 const supported=id=>id===0||id===1&&CampaignProgress.isUnlocked(1);
 const cave=()=>r?.map===1;
 const caveName="Последний спуск",caveColor="#9cc5d4";
 const caveBase=[38,48,60],caveExtra=[37,48,60],caveRepeat=[12,15,18],caveRepeatExtra=[8,10,12],LEASH=142,ESCORT_SPEED=76;
 const name=id=>id===1?caveName:title;
 const bit=()=>1<<level;
 const mask=(q,k)=>Math.max(0,Number(q?.[k])||0)&7;
 const caveReward=(risk=false)=>{const q=save.expeditionCave,repeat=!!(mask(q,"clearMask")&bit()),repeatedRisk=!!(mask(q,"riskMask")&bit());return Math.floor(Economy.amount((repeat?caveRepeat:caveBase)[level]+(risk?(repeatedRisk?caveRepeatExtra:caveExtra)[level]:0),1,save.midas,false));};
 const runLimit=()=>limit;
 function cavePos(x,y,n=40){return LocationGeometry.clearing(1,x,y,n);}

 const reward=(risk=false,path=r?.path)=>Math.floor(Economy.amount(base[level]+(path==="hunt"?huntBonus[level]:0)+(risk?extra[level]:0),0,save.midas,false));
 const pos=(x,y,n=40)=>LocationGeometry.clearing(0,x,y,n);
 function prepare(enabled){
  r=null;
  if(enabled&&map===0){r={id:++serial,phase:"seek",camp:pos(-43,13,35),fire:pos(3420,-1280,120),hunt:pos(4680,840,125),final:pos(-2280,1680,125),hold:0,wave:false,path:null,targets:[],boss:null,risk:false,settled:false};}
  if(enabled&&map===1&&supported(map)){
   const camp=cavePos(-43,13,35),mine=cavePos(3200,-1200,95),archive=cavePos(4100,700,95);
   r={id:++serial,map:1,phase:"seek",camp,mine,mineActor:LocationGeometry.free(1,mine.x-24,mine.y+8,12),archive,risk:false,settled:false,logRecovered:false,guardDefeated:false,escort:null,targets:[],boss:null,hold:0,wave:false,path:null,ambushes:0,nextAmbush:650};
  }
  $("sideQuestInteract").classList.add("hidden");
 }
 function open(){
  if(state!=="menu"||!supported(map))return false;
  if(map===1){
   const q=save.expeditionCave;
   panel(`<div class="curse-card" style="--soul-color:${caveColor}"><div class="eyebrow">ПЕЩЕРА · ЭКСПЕДИЦИЯ</div><h2>${caveName}</h2><p>Мастер подземных проходов остался в забое. Отыщи его у шахтного фонаря и выведи к входу. Он ранен: не уходи далеко, расчищай дорогу. Можно спасти его сразу или пройти к охраняемому архиву и вернуть журнал рухнувшей шахты.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${caveReward(false)} ◈ · с журналом ${caveReward(true)} ◈</span></div><p>До 12 минут. Первый успех на каждой сложности даёт полную награду, повторный — меньшую. Если мастер отстал, вернись за ним. Гибель или уход без него лишают награды. Печать Хранителя и главы не открываются.</p>${q?.clears?`<p>Спасений: ${q.clears} · журналов: ${q.risks||0}</p>`:""}${q?.risks?`<p><b>Запись из последнего журнала:</b> «Седьмой день. Молот больше не нужен: каменные стражи сами выколачивают себе дорогу. Закрыли забой, пока остальные ещё наверху».</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
   state="expedition-menu";return true;
  }
  panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ЛЕС ПРОКЛЯТЫХ · ЭКСПЕДИЦИЯ</div><h2>${title}</h2><p>Последний дозор не вернулся. Отыщи их погасший костёр и верни имена павших. Выбери способ снять проклятие, затем реши, рискнуть ли ради дополнительной добычи.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${reward(false,"defend")}–${reward(false,"hunt")} ◈ · с капитаном до ${reward(true,"hunt")} ◈</span></div><p>До 12 минут. Обычная экипировка и развитие героя. Гибель или уход без возвращения лишают награды. Печать Хранителя и главы не открываются.</p>${save.expeditionFire?.clears?`<p>Возвращений: ${save.expeditionFire.clears} · капитан: ${save.expeditionFire.risks||0}</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
  state="expedition-menu";return true;
 }
 function begin(){
  if(!["expedition-menu","over"].includes(state)||!supported(map)||!readyToStartRun())return false;
  chosenChallenge=null;start({expedition:true});return true;
 }
 function target(){
  if(!active())return null;
  if(cave()){
   if(r.phase==="seek")return r.mine;
   if(r.phase==="archiveGuard"&&r.boss&&!r.boss.dead)return r.boss;
   if(r.escort&&dist(p,r.escort)>LEASH)return r.escort;
   return r.phase==="archive"?r.archive:r.camp;
  }
  switch(r.phase){case "seek":case "defend":return r.fire;case "hunt":return r.boss&&!r.boss.dead?r.boss:r.hunt;case "return":case "extract":return r.camp;case "final":return r.boss&&!r.boss.dead?r.boss:r.final;}
  return null;
 }
 function near(){
  if(cave()){
   if(!active()||state!=="play"||p.hp<=0||time>=runLimit())return false;
   if(r.phase==="seek")return dist(p,r.mine)<=42&&!LocationGeometry.firstBlock(1,p.x,p.y,r.mine.x-p.x,r.mine.y-p.y,0);
   if(!r.escort||(r.escort.coverUntil>time||r.escort.waiting==="cover"))return false;
   const dest=r.phase==="archive"||r.phase==="archiveGuard"?r.archive:r.camp;
   return ["archive","return"].includes(r.phase)&&dist(p,dest)<=42&&dist(r.escort,dest)<=64&&!LocationGeometry.firstBlock(1,p.x,p.y,dest.x-p.x,dest.y-p.y,0)&&!LocationGeometry.firstBlock(1,r.escort.x,r.escort.y,dest.x-r.escort.x,dest.y-r.escort.y,0);
  }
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
  if(cave())return caveOffer();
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
  if(cave()){
   if(r.phase!=="seek"||!["safe","risk"].includes(path))return false;
   r.path=path;r.risk=path==="risk";r.phase=r.risk?"archive":"return";
   const spawn=r.mineActor;
   r.escort={x:spawn.x,y:spawn.y,travel:0,moving:false,face:1,coverUntil:0,waiting:""};
   caveReinforce(r.mine,4);state="play";resume();
   toast(r.risk?"МАСТЕР С ТОБОЙ · ПУТЬ К АРХИВУ":"НЕ ОТРЫВАЙСЯ ОТ МАСТЕРА · ВЕДИ ЕГО К ВХОДУ");return true;
  }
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
  if(cave()){caveUpdate(dt);return;}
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
 function markers(){const t=target();if(cave())return t?[{x:t.x,y:t.y,color:caveColor,symbol:"✦",name:t===r.escort?"Отставший мастер":r.phase==="seek"?"Шахтный фонарь":r.phase==="archiveGuard"?"Страж архива":r.phase==="archive"?"Архив шахты":"Вход в шахту",track:true}]:[];return t?[{x:t.x,y:t.y,color,symbol:"✦",name:r.phase==="return"||r.phase==="extract"?"Костёр возвращения":r.phase==="hunt"?"След дозорного":r.phase==="final"?"Капитан":"Погребальный огонь",track:true}]:[];}
 function status(){
  if(!active())return "";
  if(cave()){
   const t=target(),distance=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"",e=r.escort;
   const label=r.phase==="archiveGuard"?"Одолей стража архива":r.phase==="seek"?"Найди мастера":e?.waiting==="distance"?"Вернись за мастером":e?.waiting==="cover"?"Охраняй мастера — он укрылся":r.phase==="archive"?"Веди мастера к архиву":"Выведи мастера к входу";
   return "✦ "+label+distance+" · "+clock(Math.max(0,runLimit()-time));
  }
  const t=target(),distText=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"";
  const label={seek:"Найди костёр",defend:"Защити огонь · "+Math.floor(r.hold)+"/"+holdRequired+" с",hunt:r.boss?"Повергни дозорного":"Найди след дозорного",return:"Вернись к костру",extract:"Возвращение с добычей",final:r.boss?"Повергни капитана":"Найди капитана"}[r.phase];
  return "✦ "+label+distText+" · "+clock(Math.max(0,limit-time));
 }
 function draw(){
  if(!active()||!["play","pause","expedition-choice","upgrade"].includes(state))return;
  if(cave()){caveDraw();return;}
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
  if(cave())return caveSettle(win);
  if(!active()||state==="over"||win&&(r.phase!=="extract"||p.hp<=0||dist(p,r.camp)>42||time>=limit)||!Economy.beginSettlement())return false;
  r.settled=true;
  const earned=win?reward(r.risk):0;
  if(win){save.gold+=earned;const q=save.expeditionFire&&typeof save.expeditionFire==="object"?save.expeditionFire:{};save.expeditionFire={clears:Math.max(0,Math.floor(+q.clears||0))+1,risks:Math.max(0,Math.floor(+q.risks||0))+(r.risk?1:0),best:Math.max(0,+q.best||0,level+1)};}
  store();window.DeathReview?.finish(win?"win":p.hp<=0?"dead":"exit");RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold:earned,duration:time,hp:p.hp,maxHp:p.max,outcome:win?"win":p.hp<=0?"dead":"exit",player:p});
  $("sideQuestInteract").classList.add("hidden");state="over";soundtrack.pause();release();GuardianArena.reset();DragonCompanion.reset();
  panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ЭКСПЕДИЦИЯ · ${title}</div><h2>${win?"ДОЗОР УПОКОЕН":r.expired?"ОГОНЬ ПОГАС":p.hp<=0?"ТЫ ПАЛ":"ЭКСПЕДИЦИЯ ПРЕРВАНА"}</h2><p>${win?(r.risk?"Капитан упокоен.":"Имена возвращены."):"Добыча осталась в лесу."}<br>${clock(time)} · ${kills} врагов · уровень ${p.lv}</p><p class="gold">+${earned} ◈</p><button class="full start" onclick="Expedition.begin()">ЕЩЁ РАЗ</button><button class="full" onclick="main()">В МЕНЮ</button></div>`);return true;
 }
 function caveReinforce(site,count){
  const kinds=[13,14,15,16,r.phase==="return"&&r.logRecovered?20:17];
  let made=0;
  for(let i=0;i<count&&enemies.length<125;i++){
   const angle=i*2.399+r.ambushes*.7,spot=LocationGeometry.free(1,site.x+Math.cos(angle)*155,site.y+Math.sin(angle)*155,13);
   if(dist(p,spot)<105)continue;
   const before=enemies.length;spawn(false,kinds[i%kinds.length]);if(enemies.length===before)continue;
   const enemy=enemies.at(-1);enemy.x=spot.x;enemy.y=spot.y;enemy.expeditionId=r.id;enemy.expeditionRole="rescue";r.targets.push(enemy);made++;
  }
  r.ambushes++;GameEvents.emit("expedition:rescue-wave",{id:r.id,made});
 }
 function caveOffer(){
  if(r.phase==="seek"){
   state="expedition-choice";release();soundtrack.pause();
   panel(`<div class="curse-card" style="--soul-color:${caveColor}"><div class="eyebrow">ШАХТНЫЙ ФОНАРЬ</div><h2>Мастер жив</h2><p>«Я дойду, но быстро не побегу. В архиве ещё лежит журнал погибших. Если решишь идти туда, держись рядом.»</p><button class="full start" onclick="Expedition.choose('safe')">Вывести мастера · ${caveReward(false)} ◈</button><button class="full" onclick="Expedition.choose('risk')">Вместе забрать журнал · ${caveReward(true)} ◈</button></div>`);return true;
  }
  if(r.phase==="archive"){
   if(!r.guardDefeated){
    const before=enemies.length;spawn(true);if(enemies.length===before)return false;const guard=enemies.at(-1),loc=LocationGeometry.free(1,r.archive.x+130,r.archive.y,26);
    guard.x=loc.x;guard.y=loc.y;guard.miniBoss=true;guard.economyWave=undefined;guard.expeditionId=r.id;guard.expeditionRole="archiveGuard";guard.bossTitle="СТРАЖ АРХИВА";r.boss=guard;r.targets.push(guard);r.phase="archiveGuard";
    toast("МАСТЕР УКРЫЛСЯ · УНИЧТОЖЬ СТРАЖА");return true;
   }
   r.logRecovered=true;r.phase="return";r.escort.waiting="";caveReinforce(r.archive,5);
   toast("ЖУРНАЛ ВЗЯТ · ВЫВЕДИ МАСТЕРА К ВХОДУ");GameEvents.emit("expedition:mine-log",{id:r.id});return true;
  }
  if(r.phase==="return"){r.phase="extract";return !!caveSettle(true);}
  return false;
 }
 function caveUpdate(dt){
  if(time>=runLimit()){r.expired=true;caveSettle(false);return;}
  if(r.phase==="archiveGuard"&&r.boss?.expeditionKilled){r.guardDefeated=true;r.boss=null;r.phase="archive";toast("СТРАЖ ПОВЕРЖЕН · ВОЗЬМИ ЖУРНАЛ");}
  const e=r.escort;
  if(e){
   const n=dist(p,e),dest=r.phase==="archive"||r.phase==="archiveGuard"?r.archive:r.camp;
   // The master is not a second damage actor with invisible HP. He hides
   // while enemies are physically nearby or the escort just took a real hit.
   const contested=enemies.some(q=>!q.dead&&dist(q,e)<31&&!LocationGeometry.firstBlock(1,q.x,q.y,e.x-q.x,e.y-q.y,0));
   e.waiting=r.phase==="archiveGuard"?"guard":n>LEASH?"distance":contested||e.coverUntil>time?"cover":"";
   e.moving=false;
   // Once in the final safe pocket he does not follow the player away again.
   if(!e.waiting&&dist(e,dest)>35&&n>30){
    const dx=p.x-e.x,dy=p.y-e.y,step=Math.min(ESCORT_SPEED*dt,n-25),x=e.x,y=e.y;
    if(step>0)LocationGeometry.steer(1,e,dx/n*step,dy/n*step,12,1);
    const traveled=Math.hypot(e.x-x,e.y-y);if(traveled>.001){e.travel+=traveled;e.moving=true;if(Math.abs(e.x-x)>.03)e.face=e.x>x?1:-1;}
   }
   if(e.moving&&e.travel>=r.nextAmbush&&r.ambushes<5&&dist(e,dest)>90){r.nextAmbush+=650;caveReinforce(e,3);}
  }
  const btn=$("sideQuestInteract"),ready=near();btn.classList.toggle("hidden",!ready);
  if(ready)btn.textContent=r.phase==="seek"?"ПОГОВОРИТЬ · E":r.phase==="archive"?"ЗАБРАТЬ ЖУРНАЛ · E":"ВЫЙТИ ВМЕСТЕ · E";
 }
 function caveDraw(){
  const drawPost=(site,kind)=>{
   const x=X(site.x),y=Y(site.y);if(x<-100||x>W+100||y<-100||y>H+100)return;
   // Real GRIMBORN Cave lantern and native encounter chest, no foreign prop.
   LocationVisuals.drawStatic({kind:"minersLantern",x:site.x-20,y:site.y+5,w:20,h:22,map:1,variant:0});
   LocationVisuals.drawStatic({kind:"minersLantern",x:site.x+20,y:site.y+4,w:20,h:22,map:1,variant:1});
   if(kind==="archive")EncounterPropArt.draw("chest",x+33,y+3,43,38);
   if(kind==="camp")LocationVisuals.drawStatic({kind:"minersLantern",x:site.x-6,y:site.y-25,w:18,h:20,map:1,variant:2});
  };
  drawPost(r.camp,"camp");drawPost(r.mine,"mine");
  if(r.phase==="seek")encounterPerson(X(r.mineActor.x),Y(r.mineActor.y),"#9bb2b5","smith",0,false,1);
  if(r.risk)drawPost(r.archive,"archive");
  const e=r.escort;if(e){const x=X(e.x),y=Y(e.y);if(x>-45&&x<W+45&&y>-56&&y<H+45){
   encounterPerson(x,y,"#9bb2b5","smith",e.travel,e.moving,e.face);
   c.save();c.strokeStyle=e.waiting==="cover"?"#da9a63":caveColor;c.globalAlpha=.7;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,13,7,0,0,Math.PI*2);c.stroke();c.restore();
  }}
  const t=target();if(!t)return;let x=X(t.x),y=Y(t.y);c.save();c.fillStyle=caveColor;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("✦",x,y-52);}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();}
  c.restore();
 }
 function caveSettle(win){
  if(!active()||state==="over"||win&&(r.phase!=="extract"||p.hp<=0||dist(p,r.camp)>42||!r.escort||dist(r.escort,r.camp)>64||r.risk&&(!r.logRecovered||!r.guardDefeated)||time>=runLimit())||!Economy.beginSettlement())return false;
  r.settled=true;const earned=win?caveReward(r.risk):0;
  if(win){save.gold+=earned;const q=save.expeditionCave&&typeof save.expeditionCave==="object"?save.expeditionCave:{};save.expeditionCave={clears:Math.max(0,Math.floor(+q.clears||0))+1,risks:Math.max(0,Math.floor(+q.risks||0))+(r.risk?1:0),best:Math.max(0,+q.best||0,level+1),clearMask:mask(q,"clearMask")|bit(),riskMask:mask(q,"riskMask")|(r.risk?bit():0)};}
  store();window.DeathReview?.finish(win?"win":p.hp<=0?"dead":"exit");RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold:earned,duration:time,hp:p.hp,maxHp:p.max,outcome:win?"win":p.hp<=0?"dead":"exit",player:p});
  $("sideQuestInteract").classList.add("hidden");state="over";soundtrack.pause();release();GuardianArena.reset();DragonCompanion.reset();
  panel(`<div class="curse-card" style="--soul-color:${caveColor}"><div class="eyebrow">ЭКСПЕДИЦИЯ · ${caveName}</div><h2>${win?"МАСТЕР СПАСЁН":r.expired?"ШАХТА ЗАКРЫЛАСЬ":p.hp<=0?"ТЫ ПАЛ":"ЭКСПЕДИЦИЯ ПРЕРВАНА"}</h2><p>${win?(r.risk?"Мастер и журнал доставлены.":"Мастер вышел живым."):"Мастер остался под землёй."}<br>${clock(time)} · ${kills} врагов · уровень ${p.lv}</p><p class="gold">+${earned} ◈</p><button class="full start" onclick="Expedition.begin()">ЕЩЁ РАЗ</button><button class="full" onclick="main()">В МЕНЮ</button></div>`);return true;
 }
 GameEvents.on("player:hurt",ev=>{if(cave()&&active()&&r.escort&&ev.appliedDamage>0&&dist(p,r.escort)<=LEASH){r.escort.coverUntil=Math.max(r.escort.coverUntil,time+1.15);}});
 GameEvents.on("enemy:death",e=>{if(active()&&e.expeditionId===r.id&&e.killOwnerId==="solo")e.expeditionKilled=true;});
 return Object.freeze({active,supported,name,prepare,open,begin,offer,choose,update,markers,status,draw,settle,snapshot:()=>r});
})();
