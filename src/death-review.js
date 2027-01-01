// Solo only: bounded 10-second, run-local observations. No RNG, timers,
// gameplay mutation, saved telemetry, fabricated damage or inferred kills.
const DeathReview=(()=>{
 const WINDOW=10,SAMPLE_DT=.125,MAX_SAMPLES=88,MAX_EVENTS=160,MAX_NEAR=6;
 let active=false,events=[],samples=[],lastSample=-Infinity,droppedAt=-Infinity,report=null,healthChoices=null;
 const mobNames=["Скелет","Призрак","Кровавый демон","Падший рыцарь","Лесной мученик","Пепельный рейдер","Хранитель оберега","Морбиус"];
 const kinds={contact:"Контакт",ranged:"Снаряд",pursuit:"Рывок преследования","boss-special":"Спецприём","troll-slam":"Удар о землю",acid:"Кислотный след","blood-rain":"Кровавый дождь","cave-rock":"Каменный снаряд","cave-beam":"Кристальный луч","cave-dive":"Пикирование","cave-hunt":"Рывок охотника","cave-spore":"Облако спор","cave-collapse":"Обвал кристалла","fortress-cache":"Взрыв тайника",forestLog:"Катящееся бревно","elite-rupture":"Кровавый разлом","elite-mark":"Метка охотника","night-venom":"Ядовитая зона","night-ember":"Огненная зона","night-scarab":"Рой скарабеев","encounter-strike":"Удар элиты события","reed-emerge":"Атака из трясины","mire-brood":"Ползущие личинки","village-miasma":"Моровое облако","rift-shard":"Осколок из второго разлома","prisoner-lunge":"Рывок освобождённого пленника","forge-pendulum":"Маятник углей","fortress-chain":"Железная цепь","organ-pulse":"Волна органа","sand-rewind":"Удар после отмотки","abyss-cross-step":"Двойной перехват","abyss-seeker":"Преследующий осколок","village-bone-roll":"Катящиеся кости"};
 // The actual ordinary NightRules attack IDs have distinct geometry. Keep
 // advice tied to the recorded kind, never infer an available escape route.
 const nightLessons=Object.freeze({
  "night-mudLunge":["Грязевой рывок","Сместись вбок от отмеченного коридора рывка, а не убегай вдоль него."],
  "night-bogSnare":["Трясинная ловушка","Покинь круг ловушки до удара; замедление внутри трясины усложняет выход."],
  "night-toadSpit":["Ядовитый плевок","Отойди от группы отмеченных кругов и оставшегося ядовитого следа."],
  "night-shieldRush":["Щитовой наскок","Уходи поперёк линии движения легионера, не оставайся у конца тарана."],
  "night-siegeBolt":["Осадный болт","Не беги вдоль отмеченной полосы; смещение поперёк или физическая преграда может помочь."],
  "night-emberLine":["Огненная цепь","Круги вспыхивают по очереди вдоль линии; отойди вбок от всей цепочки."],
  "night-silentProcession":["Мёртвая процессия","Последовательные круги тянутся вдоль одной оси; обходи цепочку сбоку."],
  "night-choirDive":["Пикирование хора","Уходи с отмеченного коридора полёта и не стой на его конце."],
  "night-glassFan":["Витражный веер","После фиксации веера ищи промежуток между расходящимися полосами, не вдоль луча."],
  "night-tombSlab":["Погребальная плита","После фиксации прямоугольной плиты выходи через ближайшую боковую границу, не вдоль длинной полосы."],
  "night-chariotCharge":["Таран колесницы","Уходи поперёк отмеченной траектории колесницы до её разгона."],
  "night-scarabSwarm":["Рой скарабеев","Покинь всю группу кругов, не только первый; оставшиеся области ещё опасны."],
  "night-voidFissure":["Разлом Бездны","Полосы разлома раскрываются последовательно; не заходи в следующую отмеченную часть."],
  "night-voidGaze":["Взгляд Бездны","Смотри на зафиксированные полосы и смещайся поперёк, учитывая второй луч."],
  "night-shadowLunge":["Рывок тени","Сместись поперёк траектории до рывка, а не вдоль её конца."]
 });
 // The final guardian's actual recorded specialKind distinguishes its
 // unique pressure patterns from ordinary recurring bosses of the same type.
 const guardianLessons=Object.freeze({
  guardianForestSiege:"Корневая осада оставляет просвет. После фиксации смещайся в открытый сектор; при сжатии внешней зоны уходи внутрь арены.",
  guardianCaveFall:"Камнепад сначала отмечает круг, затем короткие полосы на пути отступления. Меняй курс после фиксации, не беги вдоль полос.",
  guardianVillageRift:"Кровавый разлом состоит из пересекающихся полос с задержкой между ударами. Покинь обе отмеченные полосы, не только первую.",
  guardianSwampDive:"Патриарх ныряет и всплывает в обозначенном круге. Оставь место всплытия, не преследуй его прямо по отмеченной траектории.",
  guardianSwampPressure:"Голод трясины оставляет открытый проход между зонами. Уходи через этот просвет; если поднялась вода, сухие островки сохраняют подвижность.",
  guardianFortressShutters:"Печные затворы закрывают участки по очереди. Следуй к свободному просвету, учитывая следующую размеченную полосу.",
  guardianFortressGates:"Огненные ворота перекрывают отмеченные линии. Смещайся в незакрытый промежуток, а не вдоль опасной полосы.",
  guardianCathedralResonance:"Звон проходит несколькими волнами. Следи за просветом и за порядком их активации; обратное эхо меняет последовательность.",
  guardianNecropolisMarch:"Погребальный марш наносит несколько последовательных ударов. Выходи из всей размеченной цепочки плит, не возвращайся после первого удара.",
  guardianAbyssJudgment:"После фиксации луча сместись поперёк его линии. Каменная колонна перекрывает луч, но разлом в полу не служит укрытием.",
  guardianAbyssRift:"Разлом тени отмечает направление отступления. Смени курс после фиксации и покинь все размеченные полосы."
 });
 const uncertain=" Запись не доказывает, что в эту секунду был доступен безопасный путь.";
 const lateLessons=Object.freeze({
  "reed-emerge":[45,"Камышовый ныряльщик выходит у отмеченной точки. Покинь круг до его появления, не беги к месту выхода."],
  "rift-shard":[59,"Смотри на линию от второго разлома: осколок выходит именно там. Уходи поперёк линии или за преграду."],
  "prisoner-lunge":[58,"После разрушения панциря пленник разгоняется по отмеченной траектории. Покинь её сбоку до рывка."],
  "mire-brood":[55,"Две личинки ползут по разным зафиксированным дорожкам. Не пересекай вторую, уходя от первой."],
  "forge-pendulum":[56,"Маятник движется вдоль отмеченной дуги. Уходи внутрь или наружу от дуги, учитывая сам груз и преграды."],
  "fortress-chain":[47,"Железная цепь остаётся поперёк пути впереди. Обойди один из её концов вместо пересечения натянутой линии."],
  "organ-pulse":[50,"В расходящейся волне есть отмеченный безопасный сектор. Следи за ним или используй сплошную преграду."],
  "sand-rewind":[52,"Враг возвращается по собственному следу и ударяет в исходной точке. Не возвращайся к отмеченному началу следа."],
  "abyss-cross-step":[53,"Тень совершает два рывка по зафиксированной ломаной. Смени направление после фиксации и уходи от обеих полос, а не только первой."],
  "village-bone-roll":[43,"Связка костей катится вперёд по прямой. Покинь отмеченный коридор сбоку, не пытайся обогнать её."],
  "village-miasma":[60,"Облако движется по отмеченной полосе и продолжает наносить урон, пока находится рядом. Выйди из него поперёк полосы."]
 });
 const newWarnings=new Set(Object.keys(lateLessons));
 const defenseNames={dawnWard:"Страж рассвета",silentBell:"Колокол Безмолвия",dodge:"Уклонение",reflect:"Отражение",boneShield:"Костяной заслон",caveShelter:"Опора штольни",fortressShield:"Дозорный щит"};
 const esc=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 const finite=(v,f=0)=>Number.isFinite(v)?v:f, n=v=>Math.max(0,finite(v));
 const hp=v=>Math.round(n(v)*100)/100, labelNum=v=>hp(v).toLocaleString("ru-RU",{maximumFractionDigits:2});
 const coordinate=v=>Number.isFinite(v)?Math.round(v*10)/10:null;
 function allowed(){return active&&!window.CampaignCoop?.active;}
 function prune(at){
  const cutoff=at-WINDOW;
  while(events.length&&events[0].at<cutoff)events.shift();
  while(samples.length>1&&samples[0].at<cutoff)samples.shift();
 }
 function reset(){active=false;events=[];samples=[];lastSample=-Infinity;droppedAt=-Infinity;report=null;healthChoices=null;}
 function fragileHealthContext(){
  return !window.CampaignCoop?.active&&map===0&&level===0&&p&&RunWeaponPath.enabled(p)&&!p.challenge&&!chosenChallenge&&!Expedition.active()&&!GuardianEcho.active()&&!portalMode&&CursedVows.current(p).id==="none"&&((hero===1&&HeroBuilds.active(p).id==="gravebind")||(hero===7&&HeroBuilds.active(p).id==="veilward"));
 }
 function begin(){reset();active=!window.CampaignCoop?.active;if(active){sample(true);if(fragileHealthContext()&&p.max<=110)healthChoices={owner:p,startMax:p.max,missed:0,names:0,picked:false};}}
 // This is a bounded, run-local observation of actual committed UI choices,
 // never a forecast of the next offers or a change to the card pool.
 function upgradeCommitted(owner,choices,chosen){
  const q=healthChoices;if(!q||!allowed()||state!=="upgrade"||owner!==p||q.owner!==p||!fragileHealthContext()||!Array.isArray(choices)||!choices.includes(chosen))return;
  const bit=o=>o?.[0]==="Живучесть"?1:o?.[0]==="Закалка"?2:0;
  if(bit(chosen)){q.picked=true;return;}
  const names=choices.reduce((mask,o)=>mask|bit(o),0);if(!names)return;
  q.missed=Math.min(65,q.missed+1);q.names|=names;
 }
 function abandonHealthChoices(){healthChoices=null;}
 function fragileHealthAtDeath(fatal){
  const q=healthChoices,e=events[fatal];
  if(!q||q.owner!==p||q.picked||!q.missed||!p.evoBlades||p.max!==q.startMax||!fragileHealthContext()||e?.type!=="hurt"||e.kind!=="contact")return null;
  return {maxHp:n(p.max),missed:q.missed,names:q.names};
 }
 function sourceInfo(source,forcedKind){
  const s=source||{}, type=Number.isInteger(s.sourceType)?s.sourceType:Number.isInteger(s.type)?s.type:-1;
  const big=!!(s.sourceBig??s.big),kind=forcedKind||s.kind||s.attackKind||(type>=0?"contact":"unknown");
  const kindLabel=kind==="ranged"&&type===49?"Отражённый витражом снаряд":(nightLessons[kind]?.[0]||kinds[kind])||(kind.startsWith("night-")?"Особая атака":kind==="unknown"?"Неизвестный приём":"Атака");
  let title=s.sourceTitle||s.bossTitle||s.sourceBoss?.bossTitle||"";
  if(!title&&big)title=(typeof MapRecurringProfiles!=="undefined"&&MapRecurringProfiles[type]?.title)||RecurringBossProfiles[type]?.title||"Босс";
  if(!title)title=kind==="blood-rain"?"Кровавый дождь":type>=0?(mobNames[type]||(typeof MapEnemyNames!=="undefined"&&MapEnemyNames[type])||"Враг "+type):"Источник неизвестен";
  const special=kind==="boss-special"?(s.attackTitle||s.specialName||s.sourceBoss?.specialName||""):s.attackTitle||"";
  const warned=!!s.reviewWarned||newWarnings.has(kind)||kind==="boss-special"&&!!(s.sourceBoss?.warnMax||s.sourceBoss?.mWarnMax)||["pursuit","troll-slam","cave-beam","cave-dive","cave-hunt","cave-collapse","elite-rupture","elite-mark","blood-rain","encounter-strike"].includes(kind)||(kind.startsWith("night-")&&!["night-venom","night-ember","night-scarab"].includes(kind));
  let tip="Источник или приём не определён достаточно точно. Причину уклонения установить нельзя.",mode="unknown";
  if(kind==="contact"){tip="Контактный урон: держи дистанцию до врага. Запись не доказывает, что в эту секунду был доступен безопасный путь.";mode="contact";}
  else if(warned){tip="Эта атака имеет предупреждение. Следи за выделенной зоной или линией и уходи до её активации. Запись не доказывает, что уклонение было возможно в любой позиции.";mode="warning";}
  else if(kind==="abyss-seeker"){tip="Если покинуть тёмное поле до выпуска, осколок не появится. Уже выпущенный осколок имеет ограниченный поворот. Сменить курс или укрыться за препятствием может помочь; запись не гарантирует, что выход был свободным.";mode="projectile";}
  else if(kind==="ranged"||kind==="cave-rock"){tip="Летящий снаряд: следи за направлением и смещайся поперёк траектории. Не обещает безопасного выхода, если враги перекрыли путь.";mode="projectile";}
  else if(["acid","cave-spore","night-venom","night-ember","night-scarab"].includes(kind)){tip="Опасная область: старайся выходить из неё до следующего тика урона.";mode="zone";}
  if(kind==="fortress-cache")tip="После активации осадного заряда отойди за границу отмеченного круга. Заряд опасен и для героя, и для Маршала."+uncertain;
  if(warned&&nightLessons[kind])tip=nightLessons[kind][1]+uncertain;
  if(warned&&lateLessons[kind]?.[0]===type)tip=lateLessons[kind][1]+uncertain;
  if(kind==="ranged"&&type===49)tip="Когда витраж разворачивается, снаряд отражается по отмеченному направлению. Смещайся вбок или используй укрытие."+uncertain;
  if(warned&&kind==="boss-special"&&s.sourceBoss?.finalGuardian&&guardianLessons[s.sourceBoss.specialKind]){
   const g=s.sourceBoss;
   tip=(g.specialKind==="guardianAbyssJudgment"&&g.abyssJudgment?.echo?
    "Приговор с эхом: после первого луча второй идёт перпендикулярно. Уходи из обоих зафиксированных коридоров; каменная колонна блокирует луч, разлом в полу — нет.":
    guardianLessons[g.specialKind])+uncertain;
  }
  // Only rely on exact recorded name for these recurring boss patterns.
  if(warned&&kind==="boss-special"&&big&&type===33&&["Крышка саркофага","Погребальная плита","Царский приговор"].includes(special)&&s.sourceBoss?.bossKind==="mapRecurring")tip="Следи за всеми отмеченными плитами. Из длинного прямоугольника выходи через ближайшую боковую границу."+uncertain;
  if(mode==="contact"&&(p?.recurringPrimaryFocus||p?.guardianPrimaryFocus)&&!p.challenge&&!chosenChallenge&&!Expedition.active()){
   // The recurring setting stays selected between waves. Do not blame an
   // empty or unreachable priority target for a real contact hit.
   const sentinel={},focusTarget=GuardianPrimaryFocus.choose(sentinel);
   if(RecurringPrimaryFocus.current()||focusTarget!==sentinel)tip="В момент контакта был включён приоритет босса. Если обычные враги перекрывают выход, в Арсенале можно вернуть атаку к ближайшему противнику."+uncertain;
  }
  const icon=big?"♜":mode==="contact"?"⚔":mode==="projectile"?"➶":mode==="warning"?"!":mode==="zone"?"◇":"?";
  // A projectile's current coordinates are the actual impact point, not its remote origin.
  return {sourceType:type,big,kind,kindLabel,title:String(title).slice(0,100),attack:String(special||kindLabel).slice(0,100),mode,tip,icon,sx:coordinate(s.x??s.sourceX),sy:coordinate(s.y??s.sourceY)};
 }
 function snapshotPosition(){return {x:coordinate(p.x),y:coordinate(p.y),hp:n(p.hp),maxHp:n(p.max)};}
 function push(type,data={}){
  if(!allowed())return;
  const at=finite(time);prune(at);
  if(events.length>=MAX_EVENTS){droppedAt=events.shift().at;}
  events.push({type,at,...snapshotPosition(),...data});
 }
 function damage(data){
  if(!allowed()||!(data.appliedDamage>0))return;
  const s=sourceInfo(data.source,data.kind);
  push("hurt",{...s,hpBefore:n(data.hpBefore),hp:n(data.hpAfter),amount:n(data.appliedDamage),armor:n(data.armorAbsorbed),trait:n(data.traitAbsorbed),resolved:n(data.damage),lethal:data.hpBefore>0&&data.hpAfter<=0});
 }
 function defended(kind,source,raw){
  if(!allowed())return;
  push("defended",{...sourceInfo(source),defense:defenseNames[kind]||"Защита",raw:n(raw),amount:0});
 }
 function revive(kind){push("revive",{revival:kind,amount:0});}
 function sample(force=false){
  if(!allowed()||!p||!Number.isFinite(time))return;
  if(!force&&time-lastSample<SAMPLE_DT-1e-6)return;
  prune(time);lastSample=time;
  const near=[];
  // Bounded nearest-six insertion: no sorting/allocation for every distant enemy.
  for(const e of enemies){if(e.dead||!Number.isFinite(e.x)||!Number.isFinite(e.y))continue;const d=(e.x-p.x)**2+(e.y-p.y)**2;if(d>250**2)continue;
   if(near.length>=MAX_NEAR&&d>=near[near.length-1].d)continue;
   near.push({d,x:coordinate(e.x),y:coordinate(e.y),big:!!e.big,type:e.type});near.sort((a,b)=>a.d-b.d);if(near.length>MAX_NEAR)near.pop();
  }
  if(samples.length>=MAX_SAMPLES)samples.shift();
  samples.push({at:time,...snapshotPosition(),near:near.map(({d,...v})=>v)});
 }
 // Snapshot only the actual final run build, and at most one reached
 // weapon requirement. No recommendation is a claim about why the hero died.
 function buildAtDeath(){
  if(!p||!RunWeaponPath.enabled(p)||p.challenge||chosenChallenge||Expedition.active()||GuardianEcho.active())return null;
  const count=evolutionCount(p);if(count>=MAX_RUN_EVOLUTIONS)return null;
  const candidates=Object.keys(allRunSynergies).filter(id=>RunWeaponPath.legal(id,p,hero)).map(id=>RunWeaponPath.requirement(id,p)).filter(q=>q&&q.weaponReady&&!q.evolved);
  const recipe=candidates.find(q=>q.ready)||candidates[0];if(!recipe)return null;
  return {count,cap:MAX_RUN_EVOLUTIONS,name:recipe.name,label:recipe.label,value:recipe.value,need:recipe.need,ready:recipe.ready};
 }
 // Optional build idea, deliberately limited to the tested ordinary
 // Forest/Warrior Huntress context. Record actual observed ordinary contact;
 // never claim an escape path, past card offer, or cause from missing ranks.
 function huntressSurvivalAtDeath(fatal,lastRevive){
  if(hero!==2||map!==0||level!==1||!p?.evoMulti||!RunWeaponPath.enabled(p)||p.challenge||chosenChallenge||Expedition.active()||GuardianEcho.active()||portalMode||CursedVows.current(p).id!=="none"||HeroBuilds.active(p).id!=="default")return null;
  const ordinaryContact=e=>e?.type==="hurt"&&e.kind==="contact"&&!e.big&&e.sourceType>=0;
  const lethal=events[fatal];if(!ordinaryContact(lethal))return null;
  const repeated=events.slice(lastRevive+1,fatal+1).filter(ordinaryContact).length>=2;
  const crowd=samples.some(s=>(lastRevive<0||s.at>=events[lastRevive].at)&&Math.abs(s.at-lethal.at)<=.25&&Number.isFinite(s.x)&&Number.isFinite(s.y)&&s.near.filter(e=>!e.big&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Math.hypot(e.x-s.x,e.y-s.y)<=65).length>=3);
  if(!repeated&&!crowd)return null;
  const cards=[];
  if((p.runSpeedRank||0)<2&&runSpeedAvailable(p))cards.push(["Лёгкая поступь","+"+Math.round(sustainProfile().speedAdd*100)+"% скорости"]);
  if((p.wardRank||0)<1)cards.push(["Страж рассвета","поглощает один удар, восстанавливается"]);
  if(p.armor<.19-1e-8)cards.push(["Броня","−7% входящего урона"]);
  if((p.runRegenRank||0)<2&&runRegenAvailable(p))cards.push(["Регенерация","+"+sustainProfile().regenAdd.toFixed(2).replace(".",",")+" HP/сек"]);
  return cards.length?{repeated,crowd,cards:cards.slice(0,2)}:null;
 }
 function finish(outcome){
  if(!allowed()){active=false;return null;}
  if(outcome!=="dead"){reset();return null;}
  sample(true);prune(time);
  const end=finite(time),start=Math.max(0,end-WINDOW);
  const lastRevive=events.reduce((a,e,i)=>e.type==="revive"?i:a,-1);
  // Only a recorded HP reduction to zero after the last actual resurrection can
  // be named lethal; direct hp manipulation or non-damage exits remain unknown.
  let fatal=-1;
  for(let i=events.length-1;i>lastRevive;i--){const e=events[i];if(e.type==="hurt"&&e.lethal&&end-e.at<=.25){fatal=i;break;}}
  if(p.hp>0)fatal=-1;
  report={start,end,hero,map,maxHp:n(p.max),events:events.map(e=>({...e})),samples:samples.map(s=>({...s,near:s.near.map(v=>({...v}))})),fatal,truncated:droppedAt>=start,build:fatal>=0?buildAtDeath():null};
  const survival=huntressSurvivalAtDeath(fatal,lastRevive);if(survival)report.huntressSurvival=survival;
  const health=fragileHealthAtDeath(fatal);if(health)report.fragileHealth=health;healthChoices=null;
  active=false;return report;
 }
 function getReport(){return report;}
 function offset(at){return (Math.max(0,report.end-at)<.025?"0,0":("−"+Math.max(0,report.end-at).toFixed(1).replace(".",",")))+" с";}
 function eventText(e,i){
  const isFatal=i===report.fatal;
  if(e.type==="hurt")return `<button class="death-event ${isFatal?"death-fatal":""}" onclick="DeathReview.select(${i})"><span class="death-icon">${esc(e.icon)}</span><span class="death-event-copy"><small>${offset(e.at)} · ${isFatal?"РЕШАЮЩИЙ УДАР":e.mode==="warning"?"С ПРЕДУПРЕЖДЕНИЕМ":"ПОПАДАНИЕ"}</small><b>${esc(e.title)}</b><span>${esc(e.attack)} · ${labelNum(e.hpBefore)} → ${labelNum(e.hp)} HP</span></span><strong>−${labelNum(e.amount)} HP</strong></button>`;
  if(e.type==="defended")return `<button class="death-event death-defense" onclick="DeathReview.select(${i})"><span class="death-icon">⛨</span><span class="death-event-copy"><small>${offset(e.at)} · УДАР ОСТАНОВЛЕН</small><b>${esc(e.defense)}</b><span>${esc(e.title)} · ${esc(e.attack)} · ${labelNum(e.hp)} HP</span></span><strong>0 HP</strong></button>`;
  const name=e.type==="revive"?e.revival:e.type==="dash"?"Рывок":"Жертва алтарю";
  return `<button class="death-event death-other" onclick="DeathReview.select(${i})"><span class="death-icon">${e.type==="revive"?"♥":e.type==="dash"?"➤":"◇"}</span><span class="death-event-copy"><small>${offset(e.at)} · ${e.type==="revive"?"СПАСЕНИЕ":e.type==="dash"?"ДЕЙСТВИЕ":"НЕ АТАКА"}</small><b>${esc(name)}</b><span>${labelNum(e.hp)} HP</span></span>${e.type==="cost"?`<strong>−${labelNum(e.amount)} HP</strong>`:""}</button>`;
 }
 function graph(){
  const R=report,pts=[...R.samples,...R.events.filter(e=>e.type==="hurt"||e.type==="revive"||e.type==="cost")].filter(s=>s.at>=R.start).sort((a,b)=>a.at-b.at),W=300,H=78;
  if(!pts.length)return "";
  const x=at=>8+284*Math.min(1,Math.max(0,(at-R.start)/Math.max(.001,R.end-R.start))),y=s=>H-10-58*Math.min(1,n(s.hp)/Math.max(1,s.maxHp));
  const points=pts.map(s=>x(s.at).toFixed(1)+","+y(s).toFixed(1)).join(" ");
  const dots=R.events.filter(e=>e.type==="hurt").map(e=>`<circle cx="${x(e.at).toFixed(1)}" cy="${y(e).toFixed(1)}" r="2.4" fill="#ec786f"/>`).join("");
  return `<svg class="death-hp-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="График доли здоровья за последние секунды"><path d="M8 10H292M8 39H292M8 68H292" stroke="#95866c38" stroke-dasharray="3 4"/><polyline points="${points}" fill="none" stroke="#dba46c" stroke-width="2.4" stroke-linejoin="round"/>${dots}</svg><div class="death-axis"><span>${offset(R.start)}</span><span>ГИБЕЛЬ · 0 с</span></div>`;
 }
 function replay(at,chosen){
  const R=report, valid=R.samples.filter(s=>s.x!==null&&s.y!==null);
  const point=valid.reduce((a,b)=>!a||Math.abs(b.at-at)<Math.abs(a.at-at)?b:a,null);
  if(!point)return '<p class="death-caption">Нет координат для этой части боя.</p>';
  const trail=valid.filter(s=>s.at<=point.at&&s.at>=point.at-3.0);
  const selected=R.events[chosen], focus=selected&&Math.abs(selected.at-at)<.15?selected:null;
  // Hero-centered schematic, fixed scale. Only sampled actors, trail and
  // recorded impact origin appear; no invented terrain or interpolated hitbox.
  const X=x=>150+(x-point.x)*.50,Y=y=>68+(y-point.y)*.45,fmt=x=>x.toFixed(1);
  const trailPts=trail.map(v=>fmt(X(v.x))+","+fmt(Y(v.y))).join(" ");
  const mobs=point.near.map(e=>`<circle cx="${fmt(X(e.x))}" cy="${fmt(Y(e.y))}" r="${e.big?7:4}" fill="${e.big?"#cf8d70":"#cf6c65"}" stroke="#edba9c55"/>`).join("");
  const position=focus&&focus.x!==null&&focus.y!==null?focus:point;
  const hit=focus?.type==="hurt"&&focus.sx!==null&&focus.sy!==null?`<path d="M${fmt(X(focus.sx))} ${fmt(Y(focus.sy))}L${fmt(X(position.x))} ${fmt(Y(position.y))}" stroke="#f08b74" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${fmt(X(position.x))}" cy="${fmt(Y(position.y))}" r="11" fill="none" stroke="#f08b74" stroke-width="2"/>`:"";
  return `<svg class="death-replay-svg" viewBox="0 0 300 136" role="img" aria-label="Наблюдавшиеся позиции героя и ближайших врагов"><defs><pattern id="deathGrid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#b09a6b1a" fill="none"/></pattern></defs><rect width="300" height="136" fill="url(#deathGrid)"/><circle cx="150" cy="68" r="40" fill="#c6a26508" stroke="#c6a26520"/>${trailPts?`<polyline points="${trailPts}" fill="none" stroke="#e0c692" stroke-width="2" stroke-dasharray="3 3"/>`:""}${mobs}${hit}<circle cx="150" cy="68" r="6" fill="#e1c78d" stroke="#fff4cc"/><path d="M150 55V60M150 76V81M137 68H143M157 68H163" stroke="#d9caa4" opacity=".8"/></svg><div class="death-axis"><span>◆ Герой · ● ближайшие враги</span><b>${offset(point.at)} · ${labelNum(point.hp)} HP</b></div>`;
 }
 function detail(e){
  if(!e)return '<p class="death-caption">Перемещай ползунок или выбери эпизод ниже.</p>';
  if(e.type==="hurt")return `<div class="death-detail"><b>${esc(e.title)} · ${esc(e.attack)}</b><div>${esc(e.tip)}</div>${e.armor>0?`<small>Броня уменьшила расчётный удар на ${labelNum(e.armor)} HP.</small>`:""}${e.trait>0?`<small>Врождённая защита уменьшила удар ещё на ${labelNum(e.trait)} HP.</small>`:""}${e.resolved>e.amount+.005?`<small>Из ${labelNum(e.resolved)} HP рассчитанного урона фактически снято ${labelNum(e.amount)} HP; лишний урон не считается.</small>`:""}</div>`;
  if(e.type==="defended")return `<div class="death-detail"><b>${esc(e.defense)} сработал(а)</b><div>Этот удар не отнял HP; потенциальный урон не добавлен в потери.</div></div>`;
  if(e.type==="revive")return `<div class="death-detail"><b>${esc(e.revival)}</b><div>Герой выжил; этот эпизод не был окончательной гибелью.</div></div>`;
  return '<p class="death-caption">Отмечено фактическое действие, а не попадание врага.</p>';
 }
 function buildHint(q,health){
  if(!q&&!health)return "";
  const text=q?(q.ready?"Рецепт уже был готов: «"+q.name+"». Эволюция выбирается при повышении уровня, а не выдаётся автоматически.":"Оружие достигло нужного ранга для «"+q.name+"»; осталось условие «"+q.label+"»: "+q.value+" / "+q.need+"."):"";
  const healthText=health?`Макс. HP ${labelNum(health.maxHp)}. Возможности выбрать здоровье: ${health.missed>=65?"65+":health.missed} (${(health.names&1?['«Живучесть» (+25 HP)']:[]).concat(health.names&2?['«Закалка» (+20 HP)']:[]).join(" или ")}), выбраны другие карты. В новом забеге, если выпадет, попробуй усилить здоровье. Вариант сборки, не причина гибели.`:"";
  return '<div class="death-card"><h3>СБОРКА · '+(q?q.count+'/'+q.cap+' ЭВОЛЮЦИЙ':"ЗДОРОВЬЕ")+'</h3>'+(q?'<div class="death-caption">'+esc(text)+' Это наблюдение о сборке, не причина гибели.</div>':'')+(health?'<div class="death-caption">'+esc(healthText)+'</div>':'')+'</div>';
 }
 function huntressSurvivalHint(q){
  if(!q)return "";
  const context=q.crowd?"Рядом ≥3 врага.":"Повторный контакт.";
  const cards=q.cards.map(([name,effect])=>"«"+name+"» ("+effect+")").join(" или ");
  const text="«Тайная очередь» собрана. "+context+" В новом забеге после неё, если выпадет, попробуй: "+cards+". Вариант сборки, не причина гибели.";
  return '<div class="death-card"><h3>СБОРКА · ПОДВИЖНОСТЬ И ЗАЩИТА</h3><div class="death-caption">'+esc(text)+'</div></div>';
 }
 function render(){
  if(!report)return "";
  const R=report,fatal=R.events[R.fatal],hurt=R.events.filter(e=>e.type==="hurt"),sum=hurt.reduce((a,e)=>a+e.amount,0),def=R.events.filter(e=>e.type==="defended").length,rev=R.events.filter(e=>e.type==="revive").length;
  return `<section class="death-review"><div class="title-kicker">ХРОНИКА ПОСЛЕДНЕГО БОЯ</div><h2>РАЗБОР СМЕРТИ</h2><p class="death-caption">Последние ${Math.min(10,R.end-R.start).toFixed(1).replace(".",",")} с · фактические события игрового движка</p>
  <div class="death-verdict"><small>☠ ПРИЧИНА ГИБЕЛИ</small><b>${fatal?esc(fatal.title):"Не установлена"}</b><span>${fatal?esc(fatal.attack)+" · "+labelNum(fatal.hpBefore)+" → 0 HP":"Ни один зафиксированный удар не довёл здоровье до нуля."}</span>${fatal?`<strong>−${labelNum(fatal.amount)} HP</strong>`:""}</div>
  <div class="death-stats"><div><small>Потеряно в боях</small><b>${labelNum(sum)} HP</b></div><div><small>Защиты</small><b>${def}</b></div><div><small>Спасения</small><b>${rev}</b></div></div>
  ${buildHint(R.build,R.fragileHealth)}${huntressSurvivalHint(R.huntressSurvival)}
  <div class="death-card"><h3>ЗДОРОВЬЕ</h3>${graph()}</div>
  <div class="death-card"><h3>СХЕМА ПОСЛЕДНИХ СЕКУНД</h3><div id="deathReplay">${replay(R.end,R.fatal)}</div><input id="deathSeek" aria-label="Время воспроизведения" type="range" min="0" max="${Math.max(0,R.end-R.start).toFixed(3)}" step=".05" value="${Math.max(0,R.end-R.start).toFixed(3)}" oninput="DeathReview.seek(this.value)"><div id="deathDetail">${detail(fatal)}</div></div>
  <div class="death-card"><h3>СОБЫТИЯ · ОТ ГИБЕЛИ НАЗАД</h3>${R.truncated?'<p class="death-caption">Лимит записи достигнут: показываются последние сохранённые события.</p>':""}${R.events.length?R.events.map((e,i)=>eventText(e,i)).reverse().join(""):'<p class="death-caption">За этот интервал не зафиксировано попаданий.</p>'}</div>
  <button class="full start" onclick="backRunSummary()">НАЗАД К ИТОГУ</button></section>`;
 }
 function seek(value){
  if(!report)return;const at=report.start+Math.max(0,Math.min(report.end-report.start,finite(Number(value))));
  const root=$("deathReplay"),d=$("deathDetail");
  const chosen=report.events.reduce((a,e,i)=>Math.abs(e.at-at)<.13&&(a<0||Math.abs(e.at-at)<Math.abs(report.events[a].at-at))?i:a,-1);
  if(root)root.innerHTML=replay(at,chosen);if(d)d.innerHTML=detail(report.events[chosen]);
 }
 function select(i){
  if(!Number.isInteger(i)||!report?.events[i])return;
  const e=report.events[i],root=$("deathReplay"),d=$("deathDetail"),slider=$("deathSeek");
  if(slider)slider.value=String(Math.max(0,e.at-report.start));
  if(root)root.innerHTML=replay(e.at,i);if(d)d.innerHTML=detail(e);
  if(root?.scrollIntoView)root.scrollIntoView({block:"nearest",behavior:"auto"});
 }
 GameEvents.on("run:beforeStart",reset);GameEvents.on("run:started",begin);
 GameEvents.on("player:dash",()=>push("dash"));
 GameEvents.on("player:revive",()=>revive("Воскрешение охотницы"));
 GameEvents.on("player:hp-cost",v=>push("cost",{amount:n(v.appliedDamage)}));
 return Object.freeze({sample,upgradeCommitted,abandonHealthChoices,damage,defended,revive,finish,getReport,render,seek,select,limits:()=>({events:events.length,samples:samples.length,near:MAX_NEAR})});
})();
window.DeathReview=DeathReview;
function showDeathReview(){if(state==="over"&&DeathReview.getReport())panel(DeathReview.render());}
