// GRIMBORN | run-only analytics, isolated from game rules and saved progression.
// Authoritative effects emit actual HP differences; the ledger is per owner ID
// so later co-op can dispatch the same events without crediting a teammate.
const RunAnalytics=(()=>{
 const localId="solo",players=new Map();
 let active=false,finalReport=null,summary="",bosses=[],bossByEnemy=new WeakMap();
 const count=(n)=>Number.isFinite(n)?Math.max(0,n):0;
 const timestamp=(n)=>Number.isFinite(n)?Math.max(0,n):0;
 const owner=(id)=>typeof id==="string"&&id?id:localId;
 const weaponNames={
  tollBell:"Колокол Леи",glassBow:"Зеркальный лук",bloodQuill:"Перо Эдрика",starCompass:"Компас изгнанника",

  melee:"Секира варвара",magic:"Тёмная магия",arrow:"Стрелы охотницы",bat:"Летучие мыши",
  fire:"Огненные сферы",lightning:"Молния",blades:"Вращающиеся клинки",multishot:"Мультивыстрел",
  spear:"Метательное копьё",poison:"Выплеск яда",ice:"Ледяная глыба",gust:"Порыв воздуха",dragon:"Маленький дракон",
  raven:"Чёрные вороны",graveChain:"Могильная цепь",funeralLantern:"Погребальный реликварий",chakram:"Лунный чакрам",runeMine:"Рунные мины",hammer:"Небесный молот",vortex:"Вихрь бездны",boneShield:"Костяной щит",voidBeam:"Луч бездны",
  hex:"Проклятие ведьмы",ashasArc:"Золотая нить Малькара",spiderSpit:"Ядовитый плевок",archanitVenom:"Яд Арахнида",archanitBrood:"Паучата",archanitPounce:"Прыжок Арахнида",leinadClaw:"Когти Арахнида",leinadWeb:"Паутина Арахнида",chapaEcho:"Эхо Глашатая",rangerReflect:"Ответный удар охотницы",normal:"Основной удар",caveCollapse:"Обвал кристалла",forestLog:"Лесная ловушка",fortressCache:"Осадный заряд"
 };
 const mobNames=["Скелет","Призрак","Кровавый демон","Падший рыцарь","Лесной мученик","Пепельный рейдер","Хранитель оберега","Морбиус"];
 const attackNames={"contact":"контакт","ranged":"снаряд","boss-special":"спецприём","pursuit":"преследование","troll-slam":"удар о землю","acid":"кислотный след","blood-rain":"кровавый дождь","cave-collapse":"обвал кристалла",forestLog:"Лесная ловушка","fortress-cache":"взрыв осадного заряда"};
 const defenseNames={dodge:"Уклонения",reflect:"Отражения",dawnWard:"Удары, поглощённые Стражем рассвета",boneShield:"Снаряды, поглощённые Костяным щитом",caveShelter:"Удар, поглощённый опорой",fortressShield:"Выстрел, поглощённый дозорным щитом"};
 const baseAttack=heroId=>["melee","magic","arrow","bat","melee","melee","hex","ashasArc","leinadClaw","chapaEcho"][heroId]||"normal";
 function weaponName(key,heroId){
  if(key==="melee"&&heroId===4)return "Двойные секиры Берсерка";
  if(key==="melee"&&heroId===5)return "Проклятый клинок";
  if(key.startsWith("ultimate:")){
   const k=key.slice(9);
   return "Ультимейт: "+(HeroUltimateDefs?.find(d=>d.id===k)?.name||HeroUltimateDefs?.[heroId]?.name||k);
  }
  if(key.startsWith("relic:"))return "Реликвия: "+(RelicDefinitions[key.slice(6)]?.name||key.slice(6));
  return weaponDefinitions.get(key)?.upgrade?.name||weaponNames[key]||key;
 }
 function bossName(enemy){
  if(enemy?.bossTitle)return String(enemy.bossTitle);
  if(enemy?.morbiusBoss||enemy?.type===7)return "МОРБИУС";
  if(enemy?.type!==undefined)return (typeof MapRecurringProfiles!=="undefined"&&MapRecurringProfiles[enemy.type]?.title)||RecurringBossProfiles[enemy.type]?.title||"БОСС";
  return "БОСС";
 }
 function enemyName(type,big,title){
  if(big)return "Босс: "+(title||bossName({type}));
  return mobNames[type]||(typeof MapEnemyNames!=="undefined"&&MapEnemyNames[type])||(type>=0?"Враг "+type:"Неизвестный источник");
 }
 function sourceName(data){
  if(data.kind==="blood-rain")return "Событие: Кровавый дождь";
  if(data.kind==="acid")return "Кислотный слизень · кислотный след";
  if(data.sourceType<0)return attackNames[data.kind]||"Неизвестный источник";
  return enemyName(data.sourceType,data.big,data.sourceTitle)+(attackNames[data.kind]?" · "+attackNames[data.kind]:"");
 }
 function reset(){
  active=false;finalReport=null;summary="";players.clear();bosses=[];bossByEnemy=new WeakMap();
 }
 function playerFor(id,heroId){
  const key=owner(id);
  if(!players.has(key))players.set(key,{ownerId:key,hero:Number.isInteger(heroId)?heroId:null,meta:{},
   damage:0,incoming:0,hits:0,critical:0,lethalHits:0,dashes:0,ultimates:0,relicActivations:0,revives:0,hpCosts:0,
   byWeapon:new Map(),bySource:new Map(),defenses:new Map(),synergies:new Map(),minutes:new Map(),initial:null,last:null});
  const rec=players.get(key);if(rec.hero===null&&Number.isInteger(heroId))rec.hero=heroId;
  return rec;
 }
 function minuteFor(ledger,at){
  const index=Math.floor(timestamp(at)/60);
  if(!ledger.minutes.has(index))ledger.minutes.set(index,{index,damage:0,incoming:0,hp:null,maxHp:null,minHp:null,lastAt:null});
  return ledger.minutes.get(index);
 }
 function sample(ownerId,at,hp,maxHp,heroId){
  if(!active)return;
  const rec=playerFor(ownerId,heroId),t=timestamp(at),h=count(hp),max=count(maxHp);
  if(!max)return;
  const point={at:t,hp:Math.min(max,h),maxHp:max};
  if(rec.initial===null)rec.initial={...point};
  const b=minuteFor(rec,t);
  b.hp=point.hp;b.maxHp=max;b.minHp=b.minHp===null?point.hp:Math.min(b.minHp,point.hp);b.lastAt=t;
  rec.last=point;
 }
 function beginPlayer(meta){
  if(!active)return;
  const rec=playerFor(meta.ownerId,meta.hero);
  rec.meta={...meta};sample(rec.ownerId,meta.at??0,meta.hp,meta.maxHp,rec.hero);
 }
 function begin(meta){
  reset();active=true;beginPlayer(meta);
 }
 function row(map,key,label){
  if(!map.has(key))map.set(key,{id:key,name:label,damage:0,hits:0,critical:0,lethalHits:0});
  return map.get(key);
 }
 function synergyId(kind){return kind==="lightning"?"bolt":kind==="multishot"||kind==="ashasArc"?"multi":kind;}
 function synergy(rec,id,at,used=false){
  if(!Object.hasOwn(allRunSynergies,id))return null;
  let s=rec.synergies.get(id);
  if(!s){s={id,name:allRunSynergies[id].name,unlockedAt:timestamp(at),usedAt:null,damage:0};rec.synergies.set(id,s);}
  if(used&&s.usedAt===null)s.usedAt=timestamp(at);
  return s;
 }
 function cast(data,at){
  if(!active||!data?.kind)return;
  const rec=playerFor(data.ownerId,data.hero),key=String(data.kind);
  row(rec.byWeapon,key,weaponName(key,rec.hero));
  if(data.evolution)synergy(rec,synergyId(key),at,true);
 }
 function recordBossSpawn(enemy,at){
  if(!active||!enemy||!enemy.big)return null;
  if(bossByEnemy.has(enemy))return bossByEnemy.get(enemy);
  const rec={id:"boss-"+(bosses.length+1),name:bossName(enemy),wave:enemy.wave||null,
   category:enemy.miniBoss?"Мини-босс":enemy.finalGuardian?"Финальный хранитель":enemy.trialJudge||enemy.morbiusBoss?"Тайный босс":"Босс",
   spawnedAt:timestamp(at),firstDamageAt:null,defeatedAt:null,killer:null,hp:count(enemy.max),byOwner:new Map()};
  bosses.push(rec);bossByEnemy.set(enemy,rec);return rec;
 }
 function damageDealt(data,at){
  if(!active)return;
  const amount=count(data.appliedDamage);
  if(!amount)return;
  const rec=playerFor(data.ownerId,data.hero);
  let key=String(data.kind||"normal");
  if(data.ultimate)key="ultimate:"+(data.ultimateKind||HeroUltimateDefs?.[rec.hero]?.id||"ability");
  const w=row(rec.byWeapon,key,weaponName(key,rec.hero));
  w.damage+=amount;w.hits++;rec.damage+=amount;rec.hits++;
  if(data.critical){w.critical++;rec.critical++;}
  if(data.lethal){w.lethalHits++;rec.lethalHits++;}
  minuteFor(rec,at).damage+=amount;
  if(data.evolution){const s=synergy(rec,synergyId(key),at,true);if(s)s.damage+=amount;}
  if(data.enemy?.big){
   // Spawn hooks register real appearances. If an extension creates its own
   // boss without emitting the event, never invent a spawn timestamp.
   let b=bossByEnemy.get(data.enemy);
   if(!b){b=recordBossSpawn(data.enemy,at);if(b)b.spawnedAt=null;}
   if(b){if(b.firstDamageAt===null)b.firstDamageAt=timestamp(at);
    b.byOwner.set(rec.ownerId,(b.byOwner.get(rec.ownerId)||0)+amount);if(data.lethal)b.killer=rec.ownerId;}
  }
 }
 function damageTaken(data,at){
  if(!active)return;
  const amount=count(data.appliedDamage);
  if(!amount)return;
  const rec=playerFor(data.ownerId,data.hero),label=sourceName(data);
  const key=[data.sourceType,data.big?"boss":"mob",data.sourceTitle||"",data.kind||"unknown"].join(":");
  const src=row(rec.bySource,key,label);
  src.damage+=amount;src.hits++;rec.incoming+=amount;minuteFor(rec,at).incoming+=amount;
  sample(rec.ownerId,at,data.hpAfter,data.maxHp,rec.hero);
 }
 function bossDeath(enemy,at){
  if(!active||!enemy?.big)return;
  let b=bossByEnemy.get(enemy);
  if(!b){b=recordBossSpawn(enemy,at);if(b)b.spawnedAt=null;}
  if(!b||b.defeatedAt!==null)return;
  b.defeatedAt=timestamp(at);b.killer=b.killer||owner(enemy.killOwnerId);
 }
 function tally(id,key,heroId){
  if(!active)return;
  const rec=playerFor(id,heroId);rec[key]++;
 }
 function defended(data){
  if(!active)return;
  const rec=playerFor(data.ownerId,data.hero),kind=String(data.kind||"defended");
  rec.defenses.set(kind,(rec.defenses.get(kind)||0)+1);
 }
 function rememberOwnedWeapons(rec,player,at){
  row(rec.byWeapon,baseAttack(rec.hero),weaponName(baseAttack(rec.hero),rec.hero));
  const owned=[["fire","fire"],["bolt","lightning"],["blades","blades"],["multi","multishot"],...Array.from(weaponDefinitions.keys(),id=>[id,id])];
  for(const [id,key] of owned)if(Number(player[id])>(id==="multi"?1:0)&&!(id==="multi"&&[0,4,5].includes(rec.hero)))
   row(rec.byWeapon,key,weaponName(key,rec.hero));
  for(const [id,def] of Object.entries(allRunSynergies))if(player[def.flag])synergy(rec,id,at);
 }
 function snapshot(meta){
  const duration=timestamp(meta.duration),rec=playerFor(meta.ownerId,meta.hero);
  sample(rec.ownerId,duration,meta.hp,meta.maxHp,rec.hero);
  if(meta.player)rememberOwnedWeapons(rec,meta.player,duration);
  const records=Array.from(players.values(),v=>({
   ownerId:v.ownerId,hero:v.hero,damage:v.damage,incoming:v.incoming,hits:v.hits,critical:v.critical,lethalHits:v.lethalHits,
   dashes:v.dashes,ultimates:v.ultimates,revives:v.revives,relicActivations:v.relicActivations,hpCosts:v.hpCosts,
   byWeapon:Array.from(v.byWeapon.values(),x=>({...x})).sort((a,b)=>b.damage-a.damage),
   bySource:Array.from(v.bySource.values(),x=>({...x})).sort((a,b)=>b.damage-a.damage),
   synergies:Array.from(v.synergies.values(),x=>({...x})),
   defenses:Array.from(v.defenses,([id,n])=>({id,name:defenseNames[id]||id,count:n})),
   minutes:Array.from(v.minutes.values(),x=>({...x})).sort((a,b)=>a.index-b.index),initial:v.initial&&{...v.initial},last:v.last&&{...v.last}
  }));
  return {duration,outcome:meta.outcome,hero:meta.hero,map:meta.map,difficulty:meta.difficulty,level:meta.level,kills:meta.kills,gold:meta.gold,
   ownerId:rec.ownerId,players:records,bosses:bosses.map(b=>({...b,byOwner:Array.from(b.byOwner,([id,damage])=>({id,damage})),
    duration:b.spawnedAt===null?null:Math.max(0,(b.defeatedAt??duration)-b.spawnedAt)}))};
 }
 function finish(meta){
  if(!active)return finalReport;
  finalReport=snapshot(meta);active=false;return finalReport;
 }
 function getReport(){return finalReport;}
 function setSummary(html){summary=html;}
 function getSummary(){return summary;}
 GameEvents.on("run:beforeStart",reset);
 GameEvents.on("run:started",begin);
 GameEvents.on("analytics:damage-dealt",data=>damageDealt(data,data.at??time));
 GameEvents.on("player:hurt",data=>damageTaken(data,data.at??time));
 GameEvents.on("weapon:cast",data=>cast(data,data.at??time));
 GameEvents.on("run:synergy",data=>{if(active)synergy(playerFor(data.ownerId,data.hero),data.id,data.at??time);});
 GameEvents.on("analytics:synergy-used",data=>{if(active)synergy(playerFor(data.ownerId,data.hero),data.id,data.at??time,true);});
 GameEvents.on("boss:spawn",e=>recordBossSpawn(e,time));
 GameEvents.on("enemy:death",e=>bossDeath(e,time));
 GameEvents.on("player:dash",data=>tally(data?.ownerId,"dashes",data?.hero));
 GameEvents.on("player:ultimate",data=>tally(data?.ownerId||data?.owner,"ultimates",data?.hero));
 GameEvents.on("player:revive",data=>tally(data?.ownerId,"revives",data?.hero));
 GameEvents.on("relic:activation",data=>tally(data?.ownerId,"relicActivations",data?.hero));
 GameEvents.on("player:defended",defended);
 GameEvents.on("player:hp-cost",data=>{if(active){const r=playerFor(data.ownerId,data.hero);r.hpCosts+=count(data.appliedDamage);sample(r.ownerId,time,data.hpAfter,data.maxHp,r.hero);}});
 return Object.freeze({begin,beginPlayer,sample,damageDealt,damageTaken,recordBossSpawn,bossDeath,finish,getReport,setSummary,getSummary});
})();

// Results are rendered from a completed snapshot only; reopening the report
// never calls finish() again or modifies the wallet/save.
const RunReportUI=(()=>{
 const esc=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 const number=v=>{const n=Math.max(0,Number(v)||0);return n>0&&n<1?n.toFixed(2):Math.round(n).toLocaleString("ru-RU");};
 const stamp=v=>v===null||v===undefined?"—":clock(Math.max(0,v));
 const ratio=(n,total)=>total?Math.round(n/total*1000)/10:0;
 const colors=["#d9b36b","#bf685a","#83b9bd","#b2a1ce","#a9b57b","#c19a80","#9a8da4"];
 function statsCard(label,value,cls=""){return `<div class="report-stat ${cls}"><span>${esc(label)}</span><b>${esc(value)}</b></div>`;}
 function horizontalBars(rows,total){
  if(!rows.length)return '<p class="report-empty">Нет зафиксированного урона.</p>';
  const max=Math.max(1,...rows.map(r=>r.damage));
  return rows.map((r,i)=>{
   const share=ratio(r.damage,total),width=Math.max(0,Math.min(100,r.damage/max*100));
   return `<div class="report-bar-row"><div class="report-bar-title"><b>${esc(r.name)}</b><strong>${number(r.damage)} HP</strong></div><div class="report-bar-track"><div style="width:${width.toFixed(2)}%;background:${colors[i%colors.length]}"></div></div><div class="report-bar-detail"><span>${share.toLocaleString("ru-RU")}% · ${number(r.hits)} попад.</span>${r.lethalHits?'<span>Добивания: '+number(r.lethalHits)+'</span>':""}</div></div>`;
  }).join("");
 }
 function svg(lines,labels,opts={}){
  const W=320,H=142,left=35,right=9,top=12,bottom=22,iw=W-left-right,ih=H-top-bottom;
  const peak=Math.max(1,...lines.flatMap(l=>l.values.map(n=>Number.isFinite(n)?n:0)));
  const max=peak*1.04,columns=Math.max(1,...lines.map(l=>l.values.length));
  const posX=i=>left+iw*(columns===1?.5:i/(columns-1));
  const posY=v=>top+ih*(1-Math.max(0,v||0)/max);
  const grid=[0,.5,1].map(mult=>{
   const y=top+ih*(1-mult),v=number(max*mult);
   return `<path d="M${left} ${y}H${W-right}" stroke="#c6a26533" stroke-width=".7" stroke-dasharray="3 4"/><text x="${left-4}" y="${y+3}" text-anchor="end">${esc(v)}</text>`;
  }).join("");
  const tickIds=Array.from(new Set([0,Math.floor((columns-1)/2),columns-1]));
  const ticks=tickIds.map(i=>`<text x="${posX(i)}" y="${H-4}" text-anchor="${i===0&&columns>1?"start":i===columns-1&&columns>1?"end":"middle"}">${esc(labels[i]||"")}</text>`).join("");
  const rendered=lines.map((l,i)=>{
   const valid=l.values.map((v,j)=>({v,j})).filter(q=>Number.isFinite(q.v));if(!valid.length)return "";
   const points=valid.map(({v,j})=>posX(j).toFixed(2)+","+posY(v).toFixed(2)).join(" ");
   return `<polyline points="${points}" fill="none" stroke="${l.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${l.dash?' stroke-dasharray="4 3"':""}/>${valid.length===1?`<circle cx="${posX(valid[0].j)}" cy="${posY(valid[0].v)}" r="3" fill="${l.color}"/>`:""}`;
  }).join("");
  return `<svg class="report-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title||"График")}"><title>${esc(opts.title||"График")}</title>${grid}${rendered}${ticks}</svg><div class="report-chart-key">${lines.map(l=>`<span><i style="background:${l.color}"></i>${esc(l.label)}</span>`).join("")}</div>`;
 }
 function minuteData(report,record){
  const map=new Map(record.minutes.map(b=>[b.index,b]));
  const dmgBuckets=record.minutes.filter(b=>b.damage||b.incoming);
  const end=Math.max(1,Math.ceil(report.duration/60),...dmgBuckets.map(b=>b.index+1));
  const source=Array.from({length:end},(_,i)=>map.get(i)||{index:i,damage:0,incoming:0,hp:null,maxHp:null,minHp:null,lastAt:null});
  const hp=[record.initial||{at:0,hp:0,maxHp:1}];
  for(const b of source)if(b.hp!==null)hp.push({at:b.lastAt??Math.min(report.duration,(b.index+1)*60),hp:b.hp,maxHp:b.maxHp});
  if(record.last&&hp[hp.length-1].at!==record.last.at)hp.push(record.last);
  const hpPoints=hp.length>1&&hp[0].at===hp[1].at?hp.slice(1):hp;
  return {source,hp:hpPoints};
 }
 function tabDamage(rec){
  return `<div class="report-section"><h3>⚔ НАНЕСЁННЫЙ УРОН</h3><p class="report-intro">Фактически снято здоровья у врагов, после критов и модификаторов. Лишний урон сверх оставшихся HP не учитывается.</p>${horizontalBars(rec.byWeapon,rec.damage)}</div>
  <div class="report-section"><h3>♥ ПОЛУЧЕННЫЙ УРОН</h3><p class="report-intro">После брони. Уклонения, щиты и неуязвимость не считаются полученным уроном.</p>${horizontalBars(rec.bySource,rec.incoming)}</div>`;
 }
 function tabTimeline(report,rec){
  const {source,hp}=minuteData(report,rec),labels=source.map((b,i)=>stamp(Math.min(report.duration,(i+1)*60)));
  const hlabels=hp.map(v=>stamp(v.at));
  return `<div class="report-section"><h3>ЗДОРОВЬЕ ПО МИНУТАМ</h3><p class="report-intro">Текущий и максимальный запас HP на конец каждой минуты и в момент завершения.</p>${svg([{label:"Текущее HP",color:"#c96865",values:hp.map(v=>v.hp)},{label:"Максимум HP",color:"#d5b36c",dash:true,values:hp.map(v=>v.maxHp)}],hlabels,{title:"Здоровье по минутам"})}</div>
  <div class="report-section"><h3>УРОН В КАЖДУЮ МИНУТУ</h3><p class="report-intro">Не накопительный график: количество фактически нанесённого урона за отдельную минуту.</p>${svg([{label:"Нанесено HP",color:"#d9b36b",values:source.map(v=>v.damage)}],labels,{title:"Нанесённый урон по минутам"})}</div>
  <div class="report-section"><h3>ПОЛУЧЕНО В КАЖДУЮ МИНУТУ</h3>${svg([{label:"Получено HP",color:"#c96865",values:source.map(v=>v.incoming)}],labels,{title:"Полученный урон по минутам"})}</div>`;
 }
 function tabBosses(report){
  if(!report.bosses.length)return '<div class="report-section"><h3>БОССЫ</h3><p class="report-empty">Ни один босс ещё не появился.</p></div>';
  return `<div class="report-section"><h3>ХРОНИКА БОССОВ</h3><p class="report-intro">Время по таймеру забега. Длительность — от появления до победы или окончания забега.</p>${report.bosses.map(b=>{
   const won=b.defeatedAt!==null,ownDamage=b.byOwner.find(v=>v.id===report.ownerId)?.damage||0;
   return `<article class="report-boss ${won?"won":"pending"}"><div class="report-boss-top"><span>${esc(b.category)}${b.wave?" · ВОЛНА "+number(b.wave):""}</span><b>${won?"✓ ПОВЕРЖЕН":"НЕ ПОВЕРЖЕН"}</b></div><h4>${esc(b.name)}</h4><div class="report-boss-times"><div><span>Появление</span><strong>${stamp(b.spawnedAt)}</strong></div><div><span>Убийство</span><strong>${stamp(b.defeatedAt)}</strong></div><div><span>${won?"Длительность":"До конца"}</span><strong>${stamp(b.duration)}</strong></div></div><small>Первый нанесённый урон: ${stamp(b.firstDamageAt)} · Нанесено тобой: ${number(ownDamage)} HP</small></article>`;
  }).join("")}</div>`;
 }
 function tabSkills(rec){
  const used=rec.synergies.filter(s=>s.usedAt!==null);
  return `<div class="report-section"><h3>СИНЕРГИИ · ${used.length} ИСПОЛЬЗОВАНО / ${rec.synergies.length} ПОЛУЧЕНО</h3><p class="report-intro">Учитываются реально применённые эволюции, включая защитные. Полученные, но не применённые, показаны отдельно.</p>${rec.synergies.length?rec.synergies.map(s=>`<div class="report-synergy"><div><b>✧ ${esc(s.name)}</b><small>Получено: ${stamp(s.unlockedAt)} · ${s.usedAt!==null?"Использовано: "+stamp(s.usedAt):"Не применялось"}</small></div><strong>${number(s.damage)} HP</strong></div>`).join(""):'<p class="report-empty">Синергии не получены.</p>'}</div>
  <div class="report-section"><h3>ДЕЙСТВИЯ В БОЮ</h3><div class="report-stats">${statsCard("Рывки",number(rec.dashes))}${statsCard("Ультимейты",number(rec.ultimates))}${statsCard("Попадания",number(rec.hits))}${statsCard("Криты",number(rec.critical))}${statsCard("Реликвия: активации",number(rec.relicActivations))}${statsCard("Воскрешения",number(rec.revives))}${statsCard("Здоровье отдано алтарю",number(rec.hpCosts)+" HP")}${rec.defenses.map(d=>statsCard(d.name,number(d.count))).join("")}</div></div>`;
 }
 function render(report,tab="damage"){
  if(!report)return "";
  const rec=report.players.find(r=>r.ownerId===report.ownerId);if(!rec)return "";
  const labels=[["damage","УРОН"],["timeline","ГРАФИКИ"],["bosses","БОССЫ"],["skills","СИНЕРГИИ"]];
  if(!labels.some(([id])=>id===tab))tab="damage";
  const heroName=heroes[report.hero]?.[0]||"Герой",mapName=(typeof CampaignProgress!=="undefined"&&CampaignProgress.maps[report.map]?.name)||"Локация";
  const best=rec.byWeapon[0];
  const content=tab==="timeline"?tabTimeline(report,rec):tab==="bosses"?tabBosses(report):tab==="skills"?tabSkills(rec):tabDamage(rec);
  return `<div class="run-report"><div class="title-kicker">ХРОНИКА ТВОИХ СРАЖЕНИЙ</div><h2>РАЗБОР ЗАБЕГА</h2><p class="report-subtitle">${esc(heroName)} · ${esc(mapName)} · ${esc(diff[report.difficulty]?.[0]||"")}<br>${stamp(report.duration)} · ${number(report.level)} уровень · ${report.outcome==="win"?"ПОБЕДА":report.outcome==="dead"?"ГИБЕЛЬ":"ЗАБЕГ ЗАВЕРШЁН"}</p>
   <div class="report-stats">${statsCard("Нанесено",number(rec.damage)+" HP","gold")}${statsCard("Получено",number(rec.incoming)+" HP","hurt")}${statsCard("В среднем урона/с",report.duration>0?(rec.damage/report.duration).toFixed(1):"0")}${statsCard("Боссы",report.bosses.filter(b=>b.defeatedAt!==null).length+"/"+report.bosses.length)}</div>
   ${best&&best.damage>0?`<div class="report-highlight"><span>ГЛАВНОЕ ОРУЖИЕ</span><b>${esc(best.name)}</b><small>${ratio(best.damage,rec.damage).toLocaleString("ru-RU")}% общего урона</small></div>`:""}
   <div class="report-tabs">${labels.map(([id,text])=>`<button class="${id===tab?"selected":""}" onclick="showRunAnalytics('${id}')">${text}</button>`).join("")}</div>${content}
   ${report.outcome==="dead"&&window.DeathReview?.getReport()?'<button class="full death-open" onclick="showDeathReview()">☠ РАЗБОР СМЕРТИ · 10 СЕКУНД</button>':""}
   <button class="full start" onclick="backRunSummary()">НАЗАД К ИТОГУ</button></div>`;
 }
 return Object.freeze({render,number});
})();
function showRunAnalytics(tab="damage"){
 if(state!=="over"||!RunAnalytics.getReport())return;
 panel(RunReportUI.render(RunAnalytics.getReport(),tab));
}
function backRunSummary(){
 if(state!=="over"||!RunAnalytics.getSummary())return;
 panel(RunAnalytics.getSummary());
}
