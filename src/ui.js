// GRIMBORN | ui
// One canonical release label: the actual HTML title, including portable boot.
// The constrained match prevents arbitrary document-title markup entering UI.
function grimbornBuildLabel(){const m=String(document.title||'').match(/^GRIMBORN\s+(\d+\.\d+\.\d+[a-z]?)\s*·\s*(3D SOLO TEST\.\d+)$/i);return m?m[1]+" "+m[2]:"GRIMBORN";}
function toast(text){
$("toast").textContent=text;
$("toast").classList.remove("hidden");
clearTimeout(toastTimer);
toastTimer=setTimeout(()=>{
$("toast").classList.add("hidden");
},2400);
}

function award(i){
if(typeof GuardianEcho!=="undefined"&&GuardianEcho.active()||save.awards.includes(i))return;
save.awards.push(i);
const persisted=store();
toast("🏆 "+awards[i]+(persisted?"":" · НЕ СОХРАНЕНО"));
}

function panel(html){
if(!html.includes('class="dashboard-screen"'))CampaignMapLoad.cancel();
const panelEl=$("panel");
panelEl.classList.toggle("title-mode",html.includes("class=\"title-screen\""));
panelEl.classList.toggle("opening-mode",html.includes("class=\"opening-screen\""));
panelEl.classList.toggle("dashboard-mode",html.includes("class=\"dashboard-screen\""));
panelEl.classList.toggle("story-film-mode",html.includes("story-dialog story-film"));
panelEl.innerHTML=html;
Atlas.full=html.includes('id="fullMap"');
Atlas.lastFrame=-Infinity;
panelEl.scrollTop=0;
$("menu").classList.remove("hidden");
}

$( "menu" ).addEventListener("click",event=>{const b=event.target?.closest?.("button");if(b&&!b.disabled)soundtrack.menuCue?.(b.classList.contains("opening-screen")||b.classList.contains("dashboard-start"));},true);
function clock(t){
return String(Math.floor(t/60)).padStart(2,"0")
+":"+String(Math.floor(t%60)).padStart(2,"0");
}

const MainHeroInfo=[
 ["⚒","Размашистая секира","Ближний бой · 10% брони"],
 ["✧","Тёмная магия","Дальний бой · высокий урон"],
 ["➶","Ловкость и стрелы","Дальний бой · высокая скорость"],
 ["☠","Летучие мыши","Вампиризм · быстрые атаки"],
 ["⚔","Две секиры","Ярость при низком HP"],
 ["⛨","Проклятый клинок","Щит · широкие взмахи"],
 ["☽","Проклятие","Магический взрыв по области"],
 ["✧","Золотая нить","Каждый третий разрез стягивает узел и ранит врагов рядом"],
 ["◇","Когти и паутина","Когти, плевок и паутина"],
 ["◎","Крик-эхо","Круговая звуковая атака · ближний бой"]
];
let openingEntered=false;
function showOpening(){
 state="lobby";
 panel(`<button class="opening-screen" onclick="enterOpening()" aria-label="Начать игру — открыть главное меню">
 <span class="opening-art"></span><span class="opening-fog"></span><span class="opening-embers">${Array.from({length:16},(_,i)=>`<i style="--x:${(i*53+7)%100}%;--delay:-${(i*1.7)%9}s;--duration:${5+(i%5)}s"></i>`).join("")}</span>
 <span class="opening-top"><span class="opening-mark">†</span><small>ПРОКЛЯТЫЕ ЗЕМЛИ</small></span>
 <span class="opening-title"><strong>GRIMBORN</strong><small>Выживание начинается здесь</small></span>
 <span class="opening-enter">КОСНИСЬ, ЧТОБЫ НАЧАТЬ <b>›</b></span>
 <span class="opening-footer">ТЁМНОЕ ФЭНТЕЗИ · SURVIVAL RPG <small>${grimbornBuildLabel()}</small></span>
 </button><button class="opening-music" onclick="playOpeningMusic()" aria-label="Включить музыку заставки">♫ Музыка</button>`);
}
function playOpeningMusic(){
 if(state!=="lobby")return;
 if(!gameSettings.music){gameSettings.music=true;saveGameSettings();soundtrack.setEnabled(true);}
 soundtrack.startMenu?.();soundtrack.unlock?.();
}
addEventListener("keydown",event=>{if(state==="lobby"&&!event.target?.classList?.contains("opening-music")&&["Enter","Space"].includes(event.code)&&!event.repeat){event.preventDefault();soundtrack.menuCue?.(true);enterOpening();}});
function enterOpening(){if(state!=="lobby")return;openingEntered=true;main();if(map===0&&!CampaignMapLoad.ready(0))CampaignMapLoad.choose(0);}
// Derived from live balance data, not duplicated magic numbers. Only high
// tiers show restrictions; permanent ranks remain independently effective.
function difficultyDebuffs(tier){
 if(tier===0)return [];
 const s=sustainProfile(tier),b=DifficultyBalance[tier],easy=DifficultyBalance[0],fmt=n=>Number(n.toFixed(2)).toLocaleString("ru-RU"),pct=n=>fmt(n*100)+"%";
 return [
  ["Реген / ранг","+"+fmt(s.regenAdd)+" HP/с · до "+s.regenRanks],
  ["После ранения","−"+pct(1-s.regenWounded)+" на "+s.regenDelay+" с"],
  ["Вампиризм","×"+fmt(s.leechBaseScale)+" лимит"],
  ["Рывок",fmt(3+s.dashPenalty)+" с · −"+fmt(s.dashRank)+" с/ранг тени"],
  ["Скорость / ранг","+"+pct(s.speedAdd)+" · до "+s.speedRanks],
  ["Лечение ур./босс",pct(b.levelHeal)+" / "+pct(b.bossHeal)],
  ["Опыт","−"+Math.round((1-b.xpScale/easy.xpScale)*100)+"%"],
  ["Враги · старт","+"+Math.round((diff[tier][1]/diff[0][1]-1)*100)+"% HP · +"+Math.round((diff[tier][2]*b.damageStart/(diff[0][2]*easy.damageStart)-1)*100)+"% урон"]
 ];
}
function renderDifficultyDebuffs(tier){
 const rows=difficultyDebuffs(tier);
 return rows.length?'<div class="difficulty-debuffs" aria-label="Ограничения '+diff[tier][0]+'"><div class="debuff-caption">ОГРАНИЧЕНИЯ</div>'+rows.map(([label,value])=>'<div class="debuff-line"><span>'+label+'</span><b>'+value+'</b></div>').join("")+'</div>':"";
}
function selectDifficulty(tier){
 if(!Number.isInteger(tier)||!diff[tier]||state!=="menu")return;
 level=tier;main(true);
}
const CampaignMapColors=["#314b40","#324a60","#60383d","#435a45","#694438","#564459","#524b52","#4b354f"];
function campaignMapStatus(id){
 if(CampaignProgress.isUnlocked(id))return map===id?"ВЫБРАНА":CampaignProgress.isCleared(id)?"✓ ПРОЙДЕНА":"ДОСТУПНА";
 return "🔒 "+CampaignProgress.lockReason(id);
}
// Only commit a new land after its exact final guardian is available.
 // A back/menu change or newer choice cancels the intent, not the fetched bytes.
const CampaignMapLoad=(()=>{
 let generation=0,pending=null,failed=null;
 const art=()=>typeof BossArtV2!=="undefined"?BossArtV2:null;
 const mobs=()=>window.RegionMobArt;
 function cancel(){generation++;pending=failed=null;}
 function active(){return pending!==null||failed!==null;}
 function ready(id){return art()?.readyRegion?.(id)===true&&mobs()?.ready?.(id)===true;}
 function choose(id){
  if(state!=="menu"||!CampaignProgress.isUnlocked(id))return false;
  cancel();
  if(ready(id)){map=id;main();return true;}
  if(!art()?.ensureRegion||!mobs()?.ensureRegion){failed=id;main(false,true);return false;}
  const ticket=generation;pending=id;main(false,true);
  Promise.all([art().ensureRegion(id),mobs().ensureRegion(id)]).then(()=>{
   if(ticket!==generation||state!=="menu"||!CampaignProgress.isUnlocked(id))return;
   if(!ready(id))throw Error("Incomplete region art");
   pending=null;map=id;main();
  }).catch(()=>{if(ticket===generation&&state==="menu"){pending=null;failed=id;main(false,true);}});
  return true;
 }
 function status(){
  const cancelButton='<button class="full" onclick="main()">ОТМЕНА</button>';
  if(pending!==null)return '<div class="gold" role="status">Загрузка модели хранителя: '+CampaignProgress.maps[pending].name+' и местных противников…'+cancelButton+'</div>';
  if(failed!==null){
   const forestMissing=failed===0&&(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="0"]')||[]).length!==3;
   const reload=!art()?.ensureRegion||!mobs()?.ensureRegion||forestMissing||art().brokenRegion(failed)||mobs().brokenRegion(failed);
   return '<div class="gold" role="status">Не удалось загрузить модель хранителя: '+CampaignProgress.maps[failed].name+' или противников. <button class="full" onclick="'+(reload?'location.reload()':'selectCampaignMap('+failed+')')+'">'+(reload?'ПЕРЕЗАГРУЗИТЬ':'ПОВТОРИТЬ')+'</button>'+cancelButton+'</div>';
  }
  return "";
 }
 return Object.freeze({choose,cancel,active,ready,status});
})();
function selectCampaignMap(id){
 if(!CampaignProgress.valid(id)||state!=="menu")return false;
 if(!CampaignProgress.isUnlocked(id)){openCampaignMaps();return false;}
 if(id!==map)ChapterReplayChoice.clear();
 return CampaignMapLoad.choose(id);
}
function buyCampaignMap(id){
 if(state!=="menu"||!CampaignProgress.purchase(id))return false;
 const selected=CampaignMapLoad.choose(id);toast("✦ НОВАЯ ЗЕМЛЯ · "+CampaignProgress.maps[id].name);return selected;
}
function openCampaignMaps(){
 if(state!=="menu")return;
 const blocks=[[0,1,2],[3,4,5],[6,7]],titles=["I · ПРОКЛЯТЫЕ ЗЕМЛИ","II · ДОЛГ КОРОЛЯ","III · ПОСЛЕДНИЙ ОГОНЬ"];
 panel(`<section class="campaign-route"><div class="title-kicker">Восемь земель · печати Хранителей</div><h2>ПУТЬ ПРОКЛЯТОГО</h2><p>Каждая печать финального Хранителя открывает следующую землю бесплатно. Все открытые земли и победы сохраняются.</p>
 ${blocks.map((group,j)=>`<div class="campaign-route-group"><h3>${titles[j]}</h3>${group.map(id=>{
 const d=CampaignProgress.maps[id],unlocked=CampaignProgress.isUnlocked(id),purchasable=CampaignProgress.canPurchase(id);
 return `<article class="campaign-route-card ${map===id?"route-selected":""}" style="--map-color:${CampaignMapColors[id]}"><div class="campaign-art art-${id}"><span>${d.mark}</span><small>${id+1}/8</small></div><div><h4>${d.name}</h4><p>${CampaignStory.chapters[id].title}</p>${unlocked?`<p style="color:#e8c996">✧ ${ChapterJourney.definition(id).goal} · ${ChapterJourney.record(id)?"записано":"+"+ChapterJourney.amount(id)+" ◈ после победы"}</p>`:""}<small>${campaignMapStatus(id)} · Золото ×${Economy.format(Economy.maps[id])}</small>${unlocked?`<small class="expedition-ledger-locked">◇ ${ExpeditionLedger.badge(id)}</small>`:""}</div>${unlocked?`<button onclick="selectCampaignMap(${id})">${map===id?"ВЫБРАНА":"ВЫБРАТЬ"} ›</button>`:`<button ${purchasable?"":"disabled"} onclick="buyCampaignMap(${id})">${purchasable?"ОТКРЫТЬ ПО ПЕЧАТИ":"НУЖНА ПЕЧАТЬ"}</button>`}${ChapterReplayChoice.controls(id)}</article>`;
 }).join("")}</div>`).join("")}<button class="full start" onclick="main()">НАЗАД В МЕНЮ</button></section>`);
}
function main(showDifficulty=false,keepMapLoad=false){
 window.DeathReview?.abandonHealthChoices();
 runDevelopmentReturn=null;
 if(!keepMapLoad)CampaignMapLoad.cancel();
 HeroSelectionLoad.cancel();
 window.NocturnePrewarm?.menu(hero,map);
 state="menu";
 Expedition.prepare(false);
 DragonCompanion.reset();
 resetRunIntroduction();
 chosenChallenge=null;chosenEchoRule="legacy";challengeDiscovery=null;
 Atlas.reset();GemField.reset();enemies=[];clearProjectiles();gems=[];clearEffects();
 resetBossEncounter();resetBossGifts();resetGuardians();resetMapEnemyHazards();resetCaveHazards();bossSpawnCount=0;altar=null;GoldAltar.reset();
 p={x:0,y:0,inv:0};
 if(openingEntered)soundtrack.startMenu?.();
 const info=MainHeroInfo[hero]||MainHeroInfo[0],h=heroes[hero]||heroes[0];
 if(!CampaignProgress.isUnlocked(map))map=0;
 const location=CampaignProgress.maps[map],cleared=CampaignProgress.maps.filter(d=>CampaignProgress.isCleared(d.id)).length;
 panel(`<div class="dashboard-screen">
 <header class="dashboard-head"><div class="dashboard-brand"><b>†</b><div><h1>GRIMBORN</h1><small>ПРИГОТОВЬСЯ К ЗАБЕГУ</small></div></div><div class="dashboard-gold"><span>◈</span> ${save.gold}</div></header>
 <button class="dashboard-hero" onclick="heroSelect()"><span class="dashboard-icon" style="--hero-accent:${h[5]}">${MenuIcons.hero(hero)}</span><span><b>${h[0]}</b><small>${info[2]}${level===0&&[6,7,8].includes(hero)?" · +"+heroInnateRegen(hero).toFixed(2)+" HP/с на Страннике":""}</small><em>♥ ${h[1]}　⚔ ${h[2]}</em></span><i>›</i></button>
 <button class="full" onclick="openCursedVows()"><b>Клятва: ${CursedVows.selected().name}</b><small>Добровольный договор · цена за силу ›</small></button>
 <button class="full" onclick="openHeroBuilds()"><b>Архетип: ${heroBuildSummary()}</b><small>Выбрать стиль боя${RunWeaponPath.planStatus()} ›</small></button>
 <div class="dashboard-label">ПУТЬ ПРОКЛЯТОГО <button class="dashboard-route-link" onclick="openCampaignMaps()">ВСЕ 8 ЗЕМЕЛЬ ›</button></div>
 <button class="dashboard-expedition art-${map}" onclick="openCampaignMaps()" style="--map-color:${CampaignMapColors[map]}"><span class="expedition-emblem">${location.mark}</span><span class="expedition-copy"><small>ГЛАВА ${map+1}/8 · ${cleared} ПРОЙДЕНО</small><b>${location.name}</b><em>${CampaignStory.chapters[map].title}</em><em style="color:#e8c996">✧ ${ChapterJourney.definition(map).goal}${ChapterJourney.record(map)?" · ✓":" · +"+ChapterJourney.amount(map)+" ◈ при победе"}</em></span><i>›</i><span class="expedition-progress" style="--chapter-progress:${cleared/8*100}%"></span></button>
 <div class="dashboard-map-strip" aria-label="Локации · прокручивается">${CampaignProgress.maps.map(d=>`<button class="dash-map map-${d.id} ${map===d.id?"selected":""}" style="--map-color:${CampaignMapColors[d.id]}" onclick="${CampaignProgress.isUnlocked(d.id)?'selectCampaignMap('+d.id+')':'openCampaignMaps()'}"><span>${d.mark}</span><b>${d.name}</b><small>${campaignMapStatus(d.id)}</small></button>`).join("")}</div>
 ${CampaignMapLoad.status()}
 <div class="dashboard-label">СЛОЖНОСТЬ <small>${level===0?diff[level][0]:level===1?"Прогресс важен":"Ранения замедляют лечение"}</small></div>
 <div class="dashboard-difficulty">${diff.map((d,i)=>`<div class="difficulty-tile ${level===i?"difficulty-active":""}"><button class="${level===i?"selected":""}" onclick="selectDifficulty(${i})" aria-expanded="${i===level&&showDifficulty===true&&i>0}">${["Ⅰ","Ⅱ","Ⅲ"][i]} <b>${d[0]}</b></button></div>`).join("")}</div>
 <small class="gold" style="text-align:center;display:block;margin:4px 0">Полная победа: ≈ ${Math.floor(Economy.amount(Economy.fullVictory(level),map,save.midas,false))} ◈ (все 9 боссов + Хранитель)</small>
 ${showDifficulty===true&&level>0?`<div class="difficulty-detail difficulty-active">${renderDifficultyDebuffs(level)}</div>`:""}
 <div class="dashboard-actions"><button class="dashboard-start" ${CampaignMapLoad.active()?"disabled":""} onclick="startStoryRun()"><span>⚔</span> <b>ПРОДОЛЖИТЬ ПУТЬ<small>ОБЫЧНЫЙ ЗАБЕГ · СЮЖЕТ${ChapterReplayChoice.summary()}</small></b><i>›</i></button><button class="dashboard-challenge" onclick="openChallenges()"><span>♜</span> ИСПЫТАНИЯ <i>${save.challengeUnlocked||GuardianEcho.unlocked()?"›":"🔒"}</i></button></div>
 ${Expedition.supported(map)?`<button class="full" onclick="Expedition.open()"><b>Экспедиция · ${Expedition.name(map)}</b><small>${ExpeditionLedger.badge(map)} · до 12 минут ›</small></button>`:""}
 <div class="dashboard-label">СНАРЯЖЕНИЕ И ЛЕТОПИСЬ</div>
 <div class="dashboard-nav">
 <button onclick="characterProgression()"><span>✦</span><b>Прокачка</b></button><button onclick="openRelics()"><span>♛</span><b>Реликвии</b></button><button onclick="shop()"><span>⚒</span><b>Магазин</b></button>
 <button onclick="book()"><span>♜</span><b>Трофеи <small>${save.awards.length}/10</small></b></button><button onclick="bestiary()"><span>☠</span><b>Бестиарий</b></button><button onclick="openGrimoires()"><span>✧</span><b>Гримуары</b></button><button onclick="openSettings()"><span>⚙</span><b>Настройки</b></button><button onclick="openStoryJournal()"><span>☾</span><b>Летопись</b></button>
 </div>
 <footer class="dashboard-footer"><span>РЕКОРД ${clock(save.best)} · ☠ ${save.kills}</span><small>${grimbornBuildLabel()}</small></footer>
 </div>`);
 const rail=$("panel").querySelector?.(".dashboard-map-strip"),selected=rail?.querySelector?.(".selected");
 if(rail&&selected)rail.scrollLeft=Math.max(0,selected.offsetLeft-(rail.offsetLeft||0));
}
function unlockAshlands(){return buyCampaignMap(2);}

// Only commit a new actor after its exact authored motion group has loaded.
// A late request may populate the cache, but it never changes the selection
// after the player backs out or clicks another hero.
const HeroSelectionLoad=(()=>{
 let generation=0,pending=null,failed=null;
 function cancel(){generation++;pending=failed=null;}
 function choose(id){
  if(!heroUnlocked(id))return false;
  cancel();
  if(window.HeroMotion?.readyHero?.(id)===true){if(hero!==id)RunWeaponPath.clearPlan();hero=id;heroSelect(true);return true;}
  if(!window.HeroMotion?.ensureHero){failed=id;heroSelect(true);return false;}
  const ticket=generation;pending=id;heroSelect(true);
  window.HeroMotion.ensureHero(id).then(()=>{
   if(ticket!==generation||state!=="heroes"||!heroUnlocked(id))return;
   if(!window.HeroMotion.readyHero(id))throw Error("Incomplete motion group");
   pending=null;if(hero!==id)RunWeaponPath.clearPlan();hero=id;heroSelect(true);
  }).catch(()=>{if(ticket===generation&&state==="heroes"){pending=null;failed=id;heroSelect(true);}});
  return true;
 }
 function status(){
  if(pending!==null)return '<p class="gold" role="status">Загрузка модели: '+heroes[pending][0]+'…</p>';
  if(failed!==null)return '<p class="gold" role="status">Не удалось загрузить модель: '+heroes[failed][0]+'. <button class="full" onclick="'+(window.HeroMotion?.ensureHero?'selectHero('+failed+')':'location.reload()')+'">ПОВТОРИТЬ</button></p>';
  return "";
 }
 return Object.freeze({choose,cancel,status});
})();
function selectHero(id){return HeroSelectionLoad.choose(id);}
function heroSelect(keepLoad=false){
 if(!keepLoad)HeroSelectionLoad.cancel();
 window.NocturnePrewarm?.menu(hero,map);
 state="heroes";
 const descriptions=["Ближний бой · широкие размашистые удары","Тёмная магия · высокий урон","Скорость · ловкость","Вампир · похищение жизни","Две секиры · ярость при низком HP","Щит · широкие взмахи · 16% брони","Сгусток проклятия · взрыв по области","Первый проклятый · рывок и возврат по нити","Когти, плевок и паутина","Человеческий герой · круговой крик-эхо"];
 const cards=heroes.map((v,i)=>({name:v[0],desc:heroUnlocked(i)?descriptions[i]||MainHeroInfo[i]?.[2]||"Герой":i===3?"След крови · первые три земли. Победите Морбиуса":Object.values(ChallengeDefinitions).some(d=>d.hero===i)?"Награда · "+Object.values(ChallengeDefinitions).find(d=>d.hero===i).title:"Герой пока недоступен",index:i,open:heroUnlocked(i)}));
 const rosterNote=(heroes.length>=10?"Шесть героев доступны сразу: Варвар, Некромант, Охотница, Малькар, Арахнид и Глашатай.":"Три героя доступны сразу.")+" "+(save.morbiusHero?"Морбиус уже открыт.":"Морбиус скрыт в первых трёх землях: обычный забег до появления Хранителя. Карта из магазина покажет След крови в паузе.")+" Ещё трое открываются испытаниями.";

 panel('<div class="hero-select-screen"><div class="title-kicker">Избранники проклятых земель</div><h2>ГЕРОИ</h2><p>'+rosterNote+'</p>'+HeroSelectionLoad.status()+(hero===8?Archanit.description():'')+(HeroProfiles.valid(hero)?'<button class="full" onclick="HeroProfiles.open('+hero+',0)"><b>'+heroes[hero][0]+' · ИСТОРИЯ И АРТ</b><small>Личная история и стиль боя ›</small></button>':'')+(window.ClassTraits?.selectionHtml(hero)||'')+'<button class="full" onclick="openHeroBuilds()">Архетип выбранного героя · '+heroBuildSummary()+'</button><div class="hero-grid">'+cards.map(v=>'<button class="hero-card '+(v.open?(hero===v.index?'selected':''):'locked')+'" '+(v.open?'onclick="selectHero('+v.index+')"':'disabled')+'><span class="hero-card-symbol">'+MenuIcons.hero(v.index)+'</span><b>'+v.name+'</b><small>'+v.desc+'</small><em>'+(v.open?(hero===v.index?'ВЫБРАН':'ДОСТУПЕН'):'ЗАБЛОКИРОВАН')+'</em></button>').join('')+'</div><button class="title-start" onclick="main()">НАЗАД В ГЛАВНОЕ МЕНЮ</button></div>');
}
function shop(){
 const items=[
  {id:"mapChart",name:"Карта Леса проклятых",desc:"Карта в меню паузы: путь, объекты, направление к золотым алтарям и алый След крови.",price:Economy.prices.mapChart,owned:save.mapChart},
  {id:"bestiary",name:"Бестиарий",desc:"Статистика убийств по каждому типу врагов и боссов.",price:Economy.prices.bestiary,owned:save.bestiary},
  {id:"purse",name:"Кошель",desc:"Потери при смерти: 20% → 15% → 10% → 5%. До 3 рангов.",price:Economy.pursePrices[save.purse]??0,owned:save.purse>=3,level:save.purse},
  {id:"soulStone",name:"Камень души",desc:"Постоянный. Хранит одну потерю золота при гибели: вернись в ту же землю к месту гибели. Новый тайник не заменяет старый.",price:Economy.prices.soulStone,owned:save.soulStone},
  {id:"midas",name:"Мидас",desc:"Увеличивает всё новое полученное золото на 25%.",price:Economy.prices.midas,owned:save.midas},
  {id:"clock",name:"Часы",desc:"Ускоряют игровой процесс и ход игрового времени в 2 раза.",price:Economy.prices.clock,owned:save.clock},
  {id:"morbius",name:"Свиток Морбиуса",desc:"Открывает уникальную ультимативную способность каждого героя. Заряд: 100 побеждённых врагов. Убийства самой ультой не заряжают новую.",price:Economy.prices.morbius,owned:save.morbius},
  ...grimoireShopItems(),
  ...RunShop.items()
 ];
 panel(`<div class="title-kicker">Торговец у проклятого алтаря</div><h2>МАГАЗИН</h2><p class="gold">🪙 ${save.gold} золота</p>
 ${items.map(v=>{const owned=v.owned;return `<button class="full" ${owned||save.gold<v.price?"disabled":""} onclick="purchaseItem('${v.id}')">${v.name}${v.level!==undefined?" · "+v.level+"/3":""}<small>${owned?(v.id==="soulStone"&&save.pendingSoul?"Тайник: "+save.pendingSoul.gold+" золота · "+CampaignProgress.maps[save.pendingSoul.map].name+"":"Уже приобретено"):v.desc+" · "+v.price+" золота"}</small></button>`;}).join("")}
 <button class="full" onclick="openGrimoires()">ОТКРЫТЬ ГРИМУАРЫ</button>
 <div class="section-label">Постоянные улучшения</div>
 ${[["damage","Урон +5%"],["health","Здоровье +10"],["speed","Скорость · "+PermanentSpeed.info(save.speed,true)]].map(([id,name])=>{const price=60+save[id]*50;return `<button class="full" ${save.gold<price||save[id]>=10?"disabled":""} onclick="buy('${id}')">${name} · ${save[id]}/10 <small>${save[id]>=10?"Максимум":price+" золота"}</small></button>`;}).join("")}
 <button class="full" onclick="main()">НАЗАД</button>`);
}
function purchaseItem(id){
 if(Object.hasOwn(GrimoireDefinitions,id))return purchaseGrimoire(id);
 if(Object.hasOwn(RunShop.defs,id)){if(RunShop.purchase(id))shop();return;}
 const prices={mapChart:Economy.prices.mapChart,bestiary:Economy.prices.bestiary,purse:Economy.pursePrices[save.purse],soulStone:Economy.prices.soulStone,midas:Economy.prices.midas,clock:Economy.prices.clock,morbius:Economy.prices.morbius};
 const price=prices[id];if(!price||save.gold<price)return;
 if((id==="mapChart"&&save.mapChart)||(id==="bestiary"&&save.bestiary)||(id==="purse"&&save.purse>=3)||(id==="soulStone"&&(save.soulStone||save.pendingSoul))||(["midas","clock","morbius"].includes(id)&&save[id]))return;
 const oldGold=save.gold,oldValue=save[id];
 if(!persistPurchase(()=>{save.gold-=price;if(id==="purse")save.purse++;else save[id]=true;},()=>{save.gold=oldGold;save[id]=oldValue;}))return;
 toast("ПРИОБРЕТЕНО: "+id.toUpperCase());shop();
}
// Cartographer: transient run-only history, no changes to save format.
const Atlas={
 active:false,full:false,overview:false,trail:[],cx:0,cy:0,
 lastFrame:-Infinity,reset(){
  this.active=false;this.full=false;this.overview=false;
  this.trail=[];this.cx=this.cy=0;this.lastFrame=-Infinity;
 }
};
GameEvents.on("run:beforeStart",()=>Atlas.reset());
function atlasTravel(){
 if(!save.mapChart||state!=="play")return;
 atlasRecordPosition();
}
function atlasRecordPosition(){
 if(!Atlas.active){Atlas.active=true;Atlas.cx=p.x;Atlas.cy=p.y;}
 const last=Atlas.trail[Atlas.trail.length-1];
 if(!last||dist(last,p)>=26){
  Atlas.trail.push({x:p.x,y:p.y});
  if(Atlas.trail.length>720)Atlas.trail.shift();
 }
 // Keep the map north-up, moving the player within a comfortable tracking window.
 const margin=220;
 if(p.x-Atlas.cx>margin)Atlas.cx=p.x-margin;
 if(Atlas.cx-p.x>margin)Atlas.cx=p.x+margin;
 if(p.y-Atlas.cy>margin)Atlas.cy=p.y-margin;
 if(Atlas.cy-p.y>margin)Atlas.cy=p.y+margin;
}
function atlasMarkers(active){
 const points=[];
 if(active){
  const trial=trialMapMarker();if(trial)points.push(trial);
  const rare=encounterEventMarker();if(rare)points.push(rare);
  points.push(...sideQuestMarkers(),...RouteChoices.markers(),...Expedition.markers());
  const chapter=ChapterJourney.target(true);if(chapter&&!points.some(q=>q.x===chapter.x&&q.y===chapter.y))points.push(chapter);
  const goldAltar=GoldAltar.marker();if(goldAltar)points.push(goldAltar);
  if(portal&&!portalMode)points.push({x:portal.x,y:portal.y,color:"#c080ee",symbol:"◎",name:"Портал",track:true});
  if(soulCache)points.push({x:soulCache.x,y:soulCache.y,color:"#7fd7e6",symbol:"◇",name:"Камень души",track:true});
  for(const e of activeBosses())points.push({x:e.x,y:e.y,color:e.finalGuardian?e.specialColor:"#df7767",symbol:e.finalGuardian?"♛":"✕",name:e.finalGuardian||e.trialJudge||e.questBoss?e.bossTitle:e.morbiusBoss?"Морбиус":"Босс "+e.wave,track:!!(e.finalGuardian||e.trialJudge)});
  for(const s of bossSouls)points.push({x:s.x,y:s.y,color:s.color,symbol:"♦",name:"Душа босса",track:false});
  // The purchase reveals the genuine clue and an edge marker at any distance,
  // but does not name or mark the hidden boss himself.
  const trail=MorbiusTrail.lead(p);
  if(trail)points.push({x:trail.x,y:trail.y,color:MorbiusTrail.color,symbol:"♦",name:"След крови",track:true,bloodTrail:true});
 }else if(save.pendingSoul&&save.pendingSoul.map===map){
  points.push({x:save.pendingSoul.x,y:save.pendingSoul.y,color:"#7fd7e6",symbol:"◇",name:"Камень души",track:true});
 }
 return points;
}
function atlasZoom(overview){
 if(state!=="pause"||!save.mapChart||!Atlas.full)return;
 Atlas.overview=!!overview;
 $("mapLocal").classList.toggle("selected",!Atlas.overview);
 $("mapOverview").classList.toggle("selected",Atlas.overview);
 Atlas.lastFrame=-Infinity;
}
function drawAtlas(canvasId,now,large){
 if(state!=="pause"||!save.mapChart||!Atlas.full)return;
 const element=$(canvasId),ctx=element?.getContext?.("2d");if(!ctx)return;
 const w=element.width||(large?420:160),h=element.height||(large?285:116);
 const active=Atlas.active&&state!=="menu"&&state!=="heroes"&&state!=="progression";
 const points=atlasMarkers(active);
 const bloodTrail=active?MorbiusTrail.atlasPoints():[];
 const player=active?p:{x:0,y:0};
 let cx=active?Atlas.cx:0,cy=active?Atlas.cy:0;
 let scale=(large?Math.min(w,h)/1150:Math.min(w,h)/1050);
 if(large&&Atlas.overview){
  let xMin=player.x-450,xMax=player.x+450,yMin=player.y-450,yMax=player.y+450;
  for(const a of Atlas.trail){xMin=Math.min(xMin,a.x-150);xMax=Math.max(xMax,a.x+150);yMin=Math.min(yMin,a.y-150);yMax=Math.max(yMax,a.y+150);}
  for(const a of bloodTrail){xMin=Math.min(xMin,a.x-150);xMax=Math.max(xMax,a.x+150);yMin=Math.min(yMin,a.y-150);yMax=Math.max(yMax,a.y+150);}
  for(const a of points){xMin=Math.min(xMin,a.x-120);xMax=Math.max(xMax,a.x+120);yMin=Math.min(yMin,a.y-120);yMax=Math.max(yMax,a.y+120);}
  cx=(xMin+xMax)/2;cy=(yMin+yMax)/2;
  scale=Math.min((w-26)/(xMax-xMin),(h-26)/(yMax-yMin));
 }
 const X=x=>w/2+(x-cx)*scale,Y=y=>h/2+(y-cy)*scale;
 const visible=(x,y,pad=0)=>x>=-pad&&x<=w+pad&&y>=-pad&&y<=h+pad;
 ctx.clearRect(0,0,w,h);
 ctx.fillStyle=map===2?"#201518":map===1?"#141c23":map>=3?CampaignMapColors[map]:"#111c1b";ctx.fillRect(0,0,w,h);
 // Old cartographic paper grain, always tied to world coordinates, not the player.
 const step=Math.max(100,Math.ceil(25/scale/100)*100);
 const x0=Math.floor((cx-w/2/scale)/step)*step,y0=Math.floor((cy-h/2/scale)/step)*step;
 ctx.lineWidth=.6;ctx.strokeStyle="#bfa57919";
 ctx.beginPath();
 for(let x=x0;X(x)<w;x+=step){ctx.moveTo(X(x),0);ctx.lineTo(X(x),h);}
 for(let y=y0;Y(y)<h;y+=step){ctx.moveTo(0,Y(y));ctx.lineTo(w,Y(y));}ctx.stroke();
 // Show explored corridor (not secret locations or invented terrain).
 if(active&&Atlas.trail.length){
  ctx.strokeStyle="#a5bb8b23";ctx.lineWidth=Math.max(8,scale*175);
  ctx.lineJoin="round";ctx.lineCap="round";ctx.beginPath();
  const first=Atlas.trail[0];ctx.moveTo(X(first.x),Y(first.y));
  for(let i=1;i<Atlas.trail.length;i++){const a=Atlas.trail[i];ctx.lineTo(X(a.x),Y(a.y));}
  ctx.lineTo(X(player.x),Y(player.y));ctx.stroke();
  ctx.strokeStyle="#d6b36a9c";ctx.lineWidth=large?1.5:1.2;ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
 }
 // Survey only nearby physical objects, not unexplored regions or secrets.
 if(active){
  for(const o of LocationGeometry.query(map,player.x-400,player.y-400,player.x+400,player.y+400,false)){
   const ox=X(o.x),oy=Y(o.y);if(!visible(ox,oy,30))continue;
   ctx.fillStyle=o.solid?o.kind==="stream"?"#49737b9c":o.kind==="plagueHouse"||o.kind==="villageFence"?"#a56d7099":o.kind==="caveWall"||o.kind==="stalagmite"?"#667887a6":o.kind==="crystalClump"?"#7582939c":"#a6a39781":o.kind==="villageLane"?"#a589759c":o.kind==="cavePass"?"#b6ad829c":o.kind==="dripPool"?"#507d829c":"#c3a8759c";
   ctx.fillRect(ox,oy,Math.max(1,o.w*scale),Math.max(1,o.h*scale));
  }
 }
 MorbiusTrail.drawAtlas(ctx,bloodTrail,X,Y,visible,large);
 // Nearby enemies only; unexplored offscreen mobs remain hidden.
 if(active){ctx.fillStyle="#a95c57b9";let counted=0;
  for(const e of enemies){if(counted>=45)break;if(e.dead||e.big||dist(e,p)>240)continue;
   const ex=X(e.x),ey=Y(e.y);if(!visible(ex,ey))continue;ctx.fillRect(ex-1,ey-1,2,2);counted++;}
 }
 const pulse=(Math.sin(now/280)+1)/2;
 // Ring compass and map border.
 ctx.strokeStyle="#a7884d80";ctx.lineWidth=1;ctx.strokeRect(4,4,w-8,h-8);
 ctx.fillStyle="#a99576";ctx.font=(large?12:9)+"px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.fillText("С",w/2,11);ctx.fillText("Ю",w/2,h-10);ctx.fillText("З",10,h/2);ctx.fillText("В",w-10,h/2);
 for(const a of points){
  let x=X(a.x),y=Y(a.y),edge=false;
  if(!visible(x,y,-14)){
   if(!a.track)continue;
   const dx=x-w/2,dy=y-h/2,edgePad=a.bloodTrail?26:14;
   const k=Math.min((w/2-edgePad)/Math.max(Math.abs(dx),.001),(h/2-edgePad)/Math.max(Math.abs(dy),.001));
   x=w/2+dx*k;y=h/2+dy*k;edge=true;
  }
  ctx.fillStyle="#0a1018";ctx.beginPath();ctx.arc(x,y,large?10:7,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=a.color;ctx.globalAlpha=.5+pulse*.5;ctx.beginPath();ctx.arc(x,y,(large?10:7)+pulse*2,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  ctx.fillStyle=a.color;ctx.font=(large?14:11)+"px Georgia";
  if(a.bloodTrail){
   // A blood drop is distinct from the ordinary red cross (enemy).
   ctx.beginPath();ctx.moveTo(x,y-6);ctx.quadraticCurveTo(x+7,y+1,x+4,y+5);ctx.quadraticCurveTo(x,y+8,x-4,y+5);ctx.quadraticCurveTo(x-7,y+1,x,y-6);ctx.fill();
   if(edge&&large){ctx.font="bold 10px Georgia";ctx.fillText("СЛЕД",clamp(x,30,w-30),y<h-28?y+18:y-18);}
  }else ctx.fillText(a.symbol,x,y+.5);
  if(large&&!edge){ctx.font="11px Georgia";ctx.fillText(a.name,clamp(x,60,w-60),y<h-28?y+18:y-18);}
 }
 if(active){
  const px=X(player.x),py=Y(player.y);
  ctx.strokeStyle="#efd6a485";ctx.beginPath();ctx.arc(px,py,6+pulse*3,0,Math.PI*2);ctx.stroke();
  const angle=Math.atan2(player.dy||0,player.dx||0);
  ctx.save();ctx.translate(px,py);ctx.rotate(angle);
  ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-4,-4);ctx.lineTo(-2,0);ctx.lineTo(-4,4);ctx.closePath();
  ctx.fillStyle="#fbdea2";ctx.fill();ctx.strokeStyle="#594728";ctx.stroke();ctx.restore();
 }else{
  ctx.fillStyle="#c5ab7d";ctx.font="13px Georgia";ctx.fillText("Маршрут появится в забеге",w/2,h/2);
 }
}
function refreshAtlas(now){
 // Record the route in the simulation, render it only inside the paused atlas.
 if(state!=="pause"||!save.mapChart||!Atlas.full||now-Atlas.lastFrame<50)return;
 drawAtlas("fullMap",now,true);
 Atlas.lastFrame=now;
}
function worldMap(){
 if(state!=="pause")return;
 if(!save.mapChart){toast("Сначала купи карту в магазине");return;}
 if(!Atlas.active)atlasRecordPosition();
 Atlas.overview=false;
 const title=(CampaignProgress.maps[map]?.name||"АТЛАС ЗЕМЕЛЬ").toUpperCase();
 const blood=MorbiusTrail.lead(p),clue=blood?
  'СЛЕД КРОВИ · Алые капли отмечают настоящий след. Метка на краю указывает направление; «Весь маршрут» показывает цепочку целиком. До следующей метки: '+Math.round(dist(p,blood))+' ед.':
  save.morbiusHero?"Тайна Следа крови раскрыта.":morbiusFight?"След крови привёл к дуэли.":guardianRun.spawned&&MorbiusTrail.active()?"След крови нельзя завершить после появления Хранителя. Попробуй в следующем забеге.":"В этих землях нет открытого Следа крови.";
 const trialClosed=guardianRun.spawned&&challengeDiscovery&&!challengeDiscovery.enemy&&!challengeDiscovery.defeated?"<br>Обитель Обетов недоступна после появления Хранителя.":"";
 panel(`<div class="title-kicker">Атлас проклятых земель</div><h2>${title}</h2>
 <div class="atlas"><div class="atlas-frame"><canvas id="fullMap" width="420" height="285"></canvas></div>
 <div class="atlas-toolbar"><button id="mapLocal" class="selected" onclick="atlasZoom(false)">ВБЛИЗИ</button><button id="mapOverview" onclick="atlasZoom(true)">ВЕСЬ МАРШРУТ</button></div>
 <div class="atlas-legend"><span><b style="color:#f4d18a">➤</b>Герой / путь</span><span><b style="color:#efc46d">✦</b>Алтарь</span><span><b style="color:#c080ee">◎</b>Портал</span><span><b style="color:#7fd7e6">◇</b>Камень души</span><span><b style="color:#df7767">✕</b>Ближайшая угроза</span><span><b style="color:#dba3bb">?</b>Тайна</span>${blood?'<span><b style="color:#eb7a88">♦</b>След крови</span>':''}</div>
 <div class="atlas-status">${clue}${trialClosed}<br>Карта обновляется из текущего забега. Пунктир — пройденный путь.</div></div>
 <button class="full start" onclick="resume()">ВЕРНУТЬСЯ В ИГРУ</button><button class="full" onclick="pauseTab(&quot;game&quot;)">К ПАУЗЕ</button>`);
 drawAtlas("fullMap",performance.now(),true);
}
function openWorldMap(){
 // Keep this compatibility entry point gated; it may never pause the game.
 if(state==="pause")worldMap();
}
function bestiary(){
 if(!save.bestiary){panel(`<h2>БЕСТИАРИЙ ЗАКРЫТ</h2><p>Купи Бестиарий в магазине, чтобы вести летопись поверженных существ.</p><button class="full" onclick="shop()">В МАГАЗИН</button><button class="full" onclick="main()">НАЗАД</button>`);return;}
 const entries=[...["Скелет","Призрак","Кровавый демон","Падший рыцарь","Лесной мученик","Пепельный рейдер","Хранитель оберега","Морбиус"].map((name,id)=>[id,name]),...Object.entries(MapEnemyNames).map(([id,name])=>[Number(id),name])];
 const caveNotes={0:"Давит числом и входит в ближний бой. Держи свободный путь вокруг толпы.",1:"На миг становится бесплотным, затем выполняет рывок по отмеченному направлению. Уходи поперёк.",2:"Преследует героя в ближнем бою. Не давай группе сомкнуться.",3:"Тяжёлый медленный противник: держи дистанцию и обходи фланги.",5:"Натягивает лук и выпускает физическую стрелу. Сместись после выстрела или укройся.",6:"Даёт одному союзнику неуязвимость. Сначала уничтожь самого хранителя оберега.",8:"Готовит удар по земле. После фиксации отойди от отмеченной точки.",9:"Оставляет кислотный след; не беги вслед за слизнем.",10:"Основная толпа деревни. Не позволяй мертвецам перекрыть путь отхода.",11:"Готовит захват когтем, затем притягивает героя при подтверждённом попадании. Смещайся поперёк.",13:"Бросает камни, которые катятся и рикошетят от породы.",14:"Меняет маршрут полёта и внезапно пикирует после предупреждения.",15:"Оставляет липкую паутину, замедляющую передвижение.",16:"Выслеживает движение и бросается на зафиксированный источник шума.",17:"Использует преломляющиеся кристаллические лучи.",18:"Оставляет ограниченные облака токсичных спор.",20:"Полностью восстанавливает раненого союзника: до двух раз на одну цель, до шести ритуалов на шамана. Прерви ритуал."};
 Object.assign(caveNotes,{60:"Разгоняет облако мора по видимой полосе: выйди вбок, иначе оно ранит и ослабляет восстановление здоровья.",21:"Грязевой рывок по зафиксированной траектории.",22:"Ставит трясинную ловушку, замедляющую героя.",23:"Три плевка яда оставляют опасные зоны.",24:"Накладывает оберег на союзников.",25:"Предупреждает о щитовом наскоке.",26:"Даёт осадный залп по линии.",27:"Последовательно разжигает перед собой угли.",28:"Воодушевляет соседних врагов.",29:"Вызывает ряд ударов по земле.",30:"Каменное пике с резким разворотом.",31:"Выпускает веер осколков.",32:"Лечит раненого союзника.",33:"Закрывает проход ударом плиты.",34:"Разгоняет костяную колесницу.",35:"Создаёт опасный рой скарабеев.",36:"Накладывает щит на союзника.",37:"Создаёт ломаный разлом.",38:"Ведёт взглядом Бездны по фиксированным направлениям.",39:"Натиск тени с ударом в конце.",40:"Проклятие уменьшает наносимый героем урон.",41:"Звонком направляет до двух уже живых мертвецов на обозначенный фланг. Другой путь остаётся открытым.",42:"Устанавливает настоящий короткий заслон из крышки гроба. Он преграждает путь и стрелы; его можно обойти.",43:"Ищет настоящие останки убитого мертвеца, собирает кости и катит по заметной траектории. Добычу героя не трогает.",44:"Готовит засаду и идёт по отмеченному флангу, не телепортируется; бьёт только с обычной дистанции.",45:"Ныряет к отмеченной трясине на пути героя; уходит в сторону после появления ряби.",46:"Быстро собирает до пяти близких кристаллов опыта, затем убегает. При перехвате или через семь секунд бросает всю добычу.",47:"Натягивает поперёк пути железную цепь: пройти можно за её концом, а рывок помогает пересечь.",48:"Закрывает стрелка или кузнеца собственным телом и щитом; обойдите его сбоку.",49:"Поднимает витражное зеркало, однократно отражающее фронтальный снаряд. Удар сбоку проходит свободно.",50:"Раздувает орган и выпускает движущуюся волну с видимым широким разрывом; пройдите через него или укройтесь.",51:"Устанавливает низкий костяной заслон: он задерживает два физических снаряда, но его можно обойти или перешагнуть.",52:"Отмечает исходное место, преследует героя и отматывает собственный путь назад к метке; обойдите отмеченную точку.",53:"Пересекает направление бега двумя боковыми рывками по видимому маршруту. Смените курс после фиксации.",54:"Затмевает землю; если задержаться внутри, выпускает один медленный поворачивающий осколок. Выйдите, смените курс или укройтесь.",55:"Раскрывает панцирь и выпускает две личинки по отмеченным путям. Сместитесь поперёк или убейте маточник до выпуска.",56:"Раскручивает раскалённую гирю на цепи. Урон наносит только движущаяся гиря; уйдите за пределы дуги или остановите жаровник.",57:"Разворачивает переносную решётку перед героем. Она на время физически перекрывает путь, но оставляет обход и не создаёт дополнительного урона.",58:"При сильном повреждении ломает клетку и становится быстрым костяным беглецом. Он остаётся тем же противником с оставшимся здоровьем.",59:"Открывает две каменные щели. Осколок входит в первую и вылетает из второй по отмеченной линии: уклонитесь поперёк или используйте укрытие."});
 const total=entries.reduce((n,[id])=>n+(Number(save.bestiaryKills[id])||0),0);
 const regular=[[0,1,2,3,5,6],[8,9,13,14,15,16,17,18,20],[10,11,41,42,43,44,60],...CampaignProgress.maps.slice(3).map(d=>NightRules.roster(d.id))];
 const renderEntry=(id,name)=>{const killed=Number(save.bestiaryKills[id])||0;
  const copy='<div><span>'+name+'</span>'+(caveNotes[id]&&killed?'<small>'+caveNotes[id]+'</small>':"")+'</div>';
  // Only an already defeated creature gets its existing native front pose.
  // The static lossless sheet needs no region loaders or runtime art cache.
  const observed=killed>0?'<div class="bestiary-observed"><span class="bestiary-portrait" aria-hidden="true" data-enemy-id="'+id+'" style="--face-x:'+(-48*(id%8))+'px;--face-y:'+(-48*Math.floor(id/8))+'px"></span>'+copy+'</div>':copy;
  return '<div class="bestiary-entry">'+observed+'<b class="gold">'+killed+'</b></div>';};
 const groups=CampaignProgress.maps.map((d,i)=>{const ordinary=regular[i],special=i===0?[4,7]:i===2?[12]:[],all=[...ordinary,...special];const kills=all.reduce((n,id)=>n+(Number(save.bestiaryKills[id])||0),0);
 return '<details class="bestiary-region"'+(i===map?' open':'')+'><summary><span>'+d.name+'</span><small>'+ordinary.length+' обычных · '+kills+' повержено</small></summary><div class="section-label">ОБЫЧНЫЕ ПРОТИВНИКИ</div>'+ordinary.map(id=>renderEntry(id,entries.find(row=>row[0]===id)[1])).join("")+(special.length?'<div class="section-label">ОСОБЫЕ ПРОТИВНИКИ</div>'+special.map(id=>renderEntry(id,entries.find(row=>row[0]===id)[1])).join(""):"")+'</details>';});
 panel(`<div class="title-kicker">Полевые записи охотника</div><h2>БЕСТИАРИЙ</h2><p class="gold">Всего повержено: ${total}</p>
 ${GuardianFieldNotes.markup()}${GuardianFieldNotes.recurringMarkup()}
 ${groups.join("")}

 <button class="full" onclick="main()">НАЗАД</button>`);
}

function buy(id){
let price=60+save[id]*50;
if(save.gold>=price&&save[id]<10){
const oldGold=save.gold,oldRank=save[id];
if(!persistPurchase(()=>{save.gold-=price;save[id]++;},()=>{save.gold=oldGold;save[id]=oldRank;}))return;
shop();
}
}

function book(){
panel(`
<h2>ДОСТИЖЕНИЯ</h2>
${awards.map((a,i)=>`
<p style="text-align:left">
${save.awards.includes(i)?"🏆":"🔒"} ${a}
</p>`).join("")}
<button class="full" onclick="main()">НАЗАД</button>
`);
}

// Post-run shortcut uses the existing class shop and confirmed settlement.
var runDevelopmentReturn=null;
function runDevelopmentClass(){
 if(!heroUnlocked(hero))return null;
 return hero===2?"ranger":Object.keys(permanentClassDefinitions).find(id=>permanentClassDefinitions[id].hero===hero)||null;
}
function openRunDevelopment(){
 const report=RunAnalytics.getReport(),id=runDevelopmentClass();
 if(state!=="over"||!report||Math.abs(report.duration-time)>1e-6||report.map!==map||report.hero!==hero||!RunAnalytics.getSummary()||!id||p.challenge||GuardianEcho.active()||Expedition.active()||window.CampaignCoop?.active)return false;
 runDevelopmentReturn=report;state="progression";
 if(id==="ranger")rangerPermanentMenu();else classPermanentMenu(id);
 return true;
}
function postRunBackControl(){
 return state==="progression"&&runDevelopmentReturn&&runDevelopmentReturn===RunAnalytics.getReport()?'<button class="full" onclick="backPostRunDevelopment()">← ВЕРНУТЬСЯ К ИТОГУ ЗАБЕГА</button>':"";
}
function backPostRunDevelopment(){
 if(state!=="progression"||!runDevelopmentReturn||runDevelopmentReturn!==RunAnalytics.getReport())return false;
 runDevelopmentReturn=null;state="over";backRunSummary();return true;
}
function characterProgression(){
 state="progression";
 const cards=[
  ["barbarian",0,"⚒","Варвар","Ярость · Стойкость · Железная кожа"],
  ["necromancer",1,"✧","Некромант","Тёмная магия · Знание душ · Покров теней"],
  ["ranger",2,"➶","Охотница","Меткость · Тропа охоты · Лесная защита"],
  ["morbius",3,"☠","Морбиус","Ночная охота · Кровавый обет · Тёмный покров"],
  ["berserker",4,"⚔","Берсерк","Бешенство · Выносливость · Неукротимость"],
  ["cursedKnight",5,"⛨","Проклятый рыцарь","Клинок могил · Бессмертный обет · Щит проклятых"],
  ["witch",6,"☽","Ведьма","Ведьмин ритуал · Алхимия · Печать луны"]
 ];
 const represented=new Set(cards.map(card=>card[1]));
 for(const [id,def] of Object.entries(permanentClassDefinitions)){
  if(represented.has(def.hero))continue;
  cards.push([id,def.hero,def.symbol,def.name,Object.values(def.branches).map(branch=>branch.name).join(" · ")]);
  represented.add(def.hero);
 }
 cards.sort((a,b)=>a[1]-b[1]);
 panel(`<div class="hero-select-screen"><div class="title-kicker">Постоянное развитие</div><h2>ПРОКАЧКА ПЕРСОНАЖЕЙ</h2><p>У каждого героя свои навыки. Улучшения приобретаются за золото, действуют только на выбранного героя и сохраняются между забегами.</p><div class="hero-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${cards.map(([id,n,symbol,name,desc])=>{
  const unlocked=id==="ranger"||classProgressionUnlocked(getClassProgression(id));
  const handler=id==="ranger"?"rangerPermanentMenu()":`classPermanentMenu('${id}')`;
  return `<button class="hero-card ${unlocked?(hero===n?"selected":""):"locked"}" ${unlocked?`onclick="${handler}"`:"disabled"}><span class="hero-card-symbol">${MenuIcons.hero(n)}</span><b>${name}</b><small>${unlocked?desc:n===3?"Победи Морбиуса, чтобы открыть его навыки":Object.values(ChallengeDefinitions).some(d=>d.hero===n)?"Пройди обет · "+Object.values(ChallengeDefinitions).find(d=>d.hero===n).title:"Герой пока недоступен"}</small><em>${unlocked?"ОТКРЫТ":"ЗАБЛОКИРОВАН"}</em></button>`;
 }).join("")}</div><p class="gold">🪙 ${save.gold} золота</p>${postRunBackControl()}<button class="title-start" onclick="main()">НАЗАД В ГЛАВНОЕ МЕНЮ</button></div>`);
}
function classPermanentMenu(id){
 if(state!=="progression")return;
 const def=getClassProgression(id);if(!classProgressionUnlocked(def))return;
 const ranks=save.classRanks[id];
 panel(`<div class="hero-select-screen"><div class="title-kicker">Постоянное развитие · ${def.name}</div><h2>ВЕТКИ ПРОКАЧКИ</h2><p class="gold">🪙 ${save.gold} золота</p><div class="hero-grid">${Object.entries(def.branches).map(([key,b])=>{
  const acquired=b.nodes.reduce((sum,[node])=>sum+ranks[node],0),max=b.nodes.reduce((sum,[,,,cap])=>sum+cap,0);
  return `<button class="hero-card" onclick="classPermanentBranch('${id}','${key}')"><span class="hero-card-symbol">${b.symbol}</span><b>${b.name}</b><small>${b.summary}</small><em>${acquired}/${max} РАНГОВ</em></button>`;
 }).join("")}</div><button class="full mastery-open" onclick="openChapterMastery(${def.hero})">✧ ОСВОЕНИЕ ЗЕМЕЛЬ · РАНГИ 9–64<small>Три новых узла на каждой следующей карте</small></button>${postRunBackControl()}<button class="title-start" onclick="characterProgression()">НАЗАД</button></div>`);
}
function classPermanentBranch(id,key){
 if(state!=="progression")return;
 const def=getClassProgression(id);if(!classProgressionUnlocked(def)||!Object.hasOwn(def.branches,key))return;
 const b=def.branches[key],ranks=save.classRanks[id];
 panel(`<div class="hero-select-screen"><div class="title-kicker">${def.name} · ${b.name}</div><h2>${b.name}</h2><p class="gold">🪙 ${save.gold} золота</p><p>Эффекты указаны за один приобретённый ранг.</p>${b.nodes.map(([node,name,desc,max])=>{
  const rank=ranks[node],price=classUpgradePrice(rank),done=rank>=max;
  return `<button class="full" ${done||save.gold<price?"disabled":""} onclick="buyClassUpgrade('${id}','${key}','${node}')"><b>${name}</b><small>${node==="speed"?PermanentSpeed.info(rank):["damage","rate"].includes(node)?PermanentCombat.info(def.hero,node,rank):desc} · Ранг ${rank}/${max}</small><small>${done?"МАКСИМУМ":price+" золота"}</small></button>`;
 }).join("")}<button class="title-start" onclick="classPermanentMenu('${id}')">НАЗАД К ВЕТКАМ</button></div>`);
}
function buyClassUpgrade(id,key,node){
 if(state!=="progression")return;
 const def=getClassProgression(id);if(!classProgressionUnlocked(def)||!Object.hasOwn(def.branches,key))return;
 const entry=def.branches[key].nodes.find(n=>n[0]===node);if(!entry)return;
 const ranks=save.classRanks[id],rank=ranks[node],price=classUpgradePrice(rank);
 if(rank>=entry[3]||!Number.isFinite(Number(save.gold))||save.gold<price)return;
 const oldGold=save.gold;
 if(!persistPurchase(()=>{save.gold-=price;ranks[node]=rank+1;},()=>{save.gold=oldGold;ranks[node]=rank;}))return;
 classPermanentBranch(id,key);
}
// Huntress keeps the original durable ranger save keys and purchased ranks;
// only her presentation now matches the other class-specific branch trees.
const HuntressBranches={
 damage:{name:"МЕТКОСТЬ",symbol:"➶",summary:"Урон стрел · Скорость натяжения · Критические попадания",nodes:[
  ["damage","ОСТРЫЕ СТРЕЛЫ","+12% к урону",8],
  ["rate","БЫСТРАЯ ТЕТИВА","−10% к интервалу основной атаки",8],
  ["crit","ВЗОР ОХОТНИЦЫ","+7 п.п. критического шанса",8]]},
 health:{name:"ТРОПА ОХОТЫ",symbol:"☽",summary:"Выживание · Восстановление · Скорость",nodes:[
  ["revives","ПОСЛЕДНЯЯ СТРЕЛА","+1 воскрешение (максимум 3)",3],
  ["hp","ЛЕСНАЯ СТОЙКОСТЬ","+20 максимального HP",8],
  ["regen","ЦЕЛЕБНЫЕ ТРАВЫ","+0,6 HP/с регенерации",7],
  ["speed","БЕСШУМНЫЙ СЛЕД","Плавное ускорение · до +15%",8]]},
 armor:{name:"ЛЕСНАЯ ЗАЩИТА",symbol:"⛨",summary:"Кожаный доспех · Уклонение · Ответная стрела",nodes:[
  ["armor","КЛЁПАНАЯ КОЖА","+6 п.п. поглощения урона",8],
  ["dodge","УСКОЛЬЗАЮЩАЯ ТЕНЬ","+5 п.п. уклонения",7],
  ["reflect","ОТВЕТНАЯ СТРЕЛА","+5 п.п. шанса отражения атаки",6]]}
};
function rangerPermanentMenu(){
 state="progression";
 panel(`<div class="hero-select-screen"><div class="title-kicker">Постоянное развитие · Охотница</div><h2>ВЕТКИ ПРОКАЧКИ</h2><p class="gold">🪙 ${save.gold} золота</p><div class="hero-grid">${Object.entries(HuntressBranches).map(([key,b])=>{
  const acquired=b.nodes.reduce((sum,[id])=>sum+(save.ranger[id]||0),0),max=b.nodes.reduce((sum,[,,,cap])=>sum+cap,0);
  return `<button class="hero-card" onclick="rangerPermanentBranch('${key}')"><span class="hero-card-symbol">${b.symbol}</span><b>${b.name}</b><small>${b.summary}</small><em>${acquired}/${max} РАНГОВ</em></button>`;
 }).join("")}</div><button class="full mastery-open" onclick="openChapterMastery(2)">✧ ОСВОЕНИЕ ЗЕМЕЛЬ · РАНГИ 9–64<small>Три новых узла на каждой следующей карте</small></button>${postRunBackControl()}<button class="title-start" onclick="characterProgression()">НАЗАД</button></div>`);
}
function rangerPermanentBranch(k){
 if(!Object.hasOwn(HuntressBranches,k))return;
 state="progression";const b=HuntressBranches[k];
 panel(`<div class="hero-select-screen"><div class="title-kicker">Охотница · ${b.name}</div><h2>${b.name}</h2><p class="gold">🪙 ${save.gold} золота</p><p>Эффекты указаны за один приобретённый ранг.</p>${b.nodes.map(([id,name,desc,max])=>{const rank=save.ranger[id]||0,price=classUpgradePrice(rank),done=rank>=max;return `<button class="full" ${done||save.gold<price?"disabled":""} onclick="buyRangerUpgrade('${id}',${max},'${k}')"><b>${name}</b><small>${id==="speed"?PermanentSpeed.info(rank):["damage","rate"].includes(id)?PermanentCombat.info(2,id,rank):desc} · Ранг ${rank}/${max}</small><small>${done?"МАКСИМУМ":price+" золота"}</small></button>`;}).join("")}<button class="title-start" onclick="rangerPermanentMenu()">НАЗАД К ВЕТКАМ</button></div>`);
}
function buyRangerUpgrade(id,max,k){
 if(state!=="progression"||!Object.hasOwn(HuntressBranches,k))return;
 const node=HuntressBranches[k].nodes.find(n=>n[0]===id);if(!node)return;
 const rank=save.ranger[id]||0,price=classUpgradePrice(rank);
 if(rank>=node[3]||!Number.isFinite(Number(save.gold))||save.gold<price)return;
 const oldGold=save.gold,oldRank=save.ranger[id];
 if(!persistPurchase(()=>{save.gold-=price;save.ranger[id]=rank+1;},()=>{save.gold=oldGold;save.ranger[id]=oldRank;}))return;
 rangerPermanentBranch(k);
}
function getRunUpgradeOptions(){
let options=[
["Сила","+20% урона",()=>p.damage*=1.2],
["Живучесть","+25 HP",()=>{p.max+=25;p.hp+=25;}],
["Пламя","+1 огненная сфера",()=>p.fire++,p.fire<5,{category:"weapon",id:"fire"}],
["Молния","+1 цель разряда",()=>p.bolt++,p.bolt<6,{category:"weapon",id:"bolt"}],
["Клинки","+1 вращающийся клинок",()=>p.blades++,p.blades<7,{category:"weapon",id:"blades"}],
["Мультивыстрел",hero===7?"Ещё одна цель и +12% базовой силы главной нити":"+1 снаряд",()=>p.multi++,!isMeleeHero(hero)&&p.multi<6,{category:"weapon",id:"multi"}],
["Магнит","+25 радиуса сбора",()=>p.magnet+=25],
["Регенерация","+"+sustainProfile().regenAdd.toFixed(2)+" HP/сек"+(level>0?" · "+(p.runRegenRank||0)+"/"+sustainProfile().regenRanks+" за забег":""),()=>buyRunRegen(),runRegenAvailable()],
["Броня","−7% входящего урона",()=>p.armor+=.07,p.armor<.49],
["Вампиризм","+1% лечения от урона"+(level>0?" · лимит восстановления ниже на этой сложности":""),()=>p.leech+=.01,p.leech<.05],
["Точность","+8% критического шанса",()=>p.crit+=.08,p.crit<.72],
["Ярость","Атака быстрее на 14%",()=>p.rate*=.86,p.rate>.12],
["Жадность","+20% получаемого опыта",()=>p.xpBonus+=.2,p.xpBonus<1.01],
["Ускоренные снаряды",hero===7?"+15% скорости снарядов и шире узел":"+15% скорости снарядов",()=>p.projectileSpeed*=1.15,p.projectileSpeed<500],
["Охотничий инстинкт",basicRangeCardText(),()=>p.range+=25,p.range<390],
["Смертельный удар","+0.25× критического урона",()=>p.critPower+=.25,p.critPower<4],
["Метательное копьё","Больше урона и пробиваемых врагов",()=>p.spear++,p.spear<5,{category:"weapon",id:"spear"}],
["Выплеск яда","+1 уровень ядовитого выброса",()=>p.poison++,p.poison<5,{category:"weapon",id:"poison"}],
["Ледяная глыба","+1 уровень замораживающей атаки",()=>p.ice++,p.ice<5,{category:"weapon",id:"ice"}],
["Порыв воздуха","+1 уровень отталкивающей волны",()=>p.gust++,p.gust<5,{category:"weapon",id:"gust"}],
["Маленький дракон","Дракон растёт, урон плевка увеличивается, пауза между атаками уменьшается",()=>p.dragon++,p.dragon<5,{category:"weapon",id:"dragon"}],
["Закалка","+20 к максимуму здоровья и лечение",()=>{p.max+=20;p.hp=Math.min(p.max,p.hp+20);},p.max<300],
["Лёгкая поступь","+"+(sustainProfile().speedAdd*100).toFixed(1).replace(/\.0$/,"")+"% скорости движения"+(level>0?" · "+(p.runSpeedRank||0)+"/"+sustainProfile().speedRanks+" за забег":""),()=>buyRunSpeed(),runSpeedAvailable()],
["Тяжёлые удары","+12% базового урона",()=>p.damage*=1.12],
["Притяжение","+35 радиуса сбора опыта",()=>p.magnet+=35,p.magnet<300]
].filter(o=>o[3]!==false);

for(const [id,evo] of Object.entries(LegacyWeaponSynergies)){
 if(canEvolveWeapon(id))options.push(["Эволюция: "+evo.name,evo.description,()=>evolveRunWeapon(id),true,{category:"evolution",id}]);
}

for(const [id,def] of weaponDefinitions){
 if(def.upgrade && p[id]<(def.maxLevel??5))options.push([def.upgrade.name,def.upgrade.description,()=>p[id]++,true,{category:"weapon",id}]);
}
for(const [id,evo] of Object.entries(weaponSynergies)){
 if(canEvolveWeapon(id))options.push(["Эволюция: "+evo.name,evo.description,()=>evolveRunWeapon(id),true,{category:"evolution",id}]);
}
for(const def of runPassiveDefinitions){
 if(p[def.id]<def.max)options.push([def.name,def.description,()=>p[def.id]++,true,{category:"passive",id:def.id}]);
}
const signature=HeroBuilds.signatureOption();if(signature)options.push(signature);
return challengeRunOptions(options);
}
function rollRunUpgradeChoices(opts=getRunUpgradeOptions()){
 const signature=opts.find(o=>o[4]?.category==="signature"&&HeroBuilds.signatureReady()&&o[4].id===HeroBuilds.active().id);
 const pool=challengeRunOptions(opts).filter(o=>o[4]?.category!=="signature"&&(o[4]?.category!=="evolution"||canEvolveWeapon(o[4].id))),choices=[];
 const take=(predicate)=>{
  const matching=pool.filter(predicate);if(!matching.length)return false;
  const selected=matching[Math.floor(Math.random()*matching.length)];choices.push(selected);pool.splice(pool.indexOf(selected),1);return true;
 };
 // A larger pool should not strand a build: offer an available evolution first,
 // then prioritize a real acquired-weapon rank (not the starter's base shot).
 // Retain a passive and/or discovery slot so fresh arsenals still have room to grow.
 const evolution=o=>o[0].startsWith("Эволюция:");
 const active=o=>o[4]?.category==="weapon"&&p[o[4].id]>(o[4].id==="multi"?1:0);
 const fresh=o=>o[4]?.category==="weapon"&&!active(o);
 const passive=o=>o[4]?.category!=="weapon"&&!evolution(o);
 const pathId=RunWeaponPath.active();
 if(!pathId||!take(o=>evolution(o)&&o[4]?.id===pathId))take(evolution);
 if(choices.length<3){
  const owned=pool.filter(active),highest=Math.max(0,...owned.map(o=>p[o[4].id]||0));
  // Bias toward the player's invested weapon, rather than forcing each new weapon
  // to level 1; still keep an owned weapon choice whenever any legal one exists.
  if(!pathId||!take(o=>active(o)&&o[4]?.id===pathId)){
   if(highest>=2&&!take(o=>active(o)&&(p[o[4].id]||0)===highest))take(active);
   else if(highest<2)take(active);
  }
 }
 if(choices.length<3){
  const partner=[];
  if(evolutionCount()<MAX_RUN_EVOLUTIONS){
  for(const [id,evo] of Object.entries(weaponSynergies))if(!p[evo.flag]&&p[id]>=3&&p[evo.passive]<evo.rank)partner.push({id:evo.passive,priority:p[id]>=5?2:1,rank:p[id]});
  if(!p.evoFire&&p.fire>=3&&p.critPower<2.5)partner.push({name:"Смертельный удар",priority:p.fire>=5?2:1,rank:p.fire});
  if(!p.evoBolt&&p.bolt>=3&&p.range<265)partner.push({name:"Охотничий инстинкт",priority:p.bolt>=6?2:1,rank:p.bolt});
  if(!p.evoBlades&&p.blades>=3&&p.armor<.14)partner.push({name:"Броня",priority:p.blades>=7?2:1,rank:p.blades});
  if(!isMeleeHero(hero)&&!p.evoMulti&&p.multi>=3&&p.projectileSpeed<224)partner.push({name:"Ускоренные снаряды",priority:p.multi>=6?2:1,rank:p.multi});
  }
  partner.sort((a,b)=>b.priority-a.priority||b.rank-a.rank);
  const defense=new Set(["Живучесть","Закалка","Регенерация","Броня","Страж рассвета","Шаг тени","Лёгкая поступь","Вампиризм"]);
  // Roughly a third of levels provide a survival option, another third explicitly
  // helps finish an invested combo. A maxed weapon waiting for a partner is favored
  // on non-defense levels, so synergy is reachable with the larger selection pool.
  let found=p.lv%3===0&&take(o=>passive(o)&&defense.has(o[0]));
  const focused=pathId?RunWeaponPath.partner(pathId):null;
  if(!found&&(p.lv%3===1||partner[0]?.priority===2||focused?.priority===2)){
   if(focused)found=take(o=>passive(o)&&RunWeaponPath.optionPartner(o,pathId));
   if(!found)for(const needed of partner){if(take(o=>passive(o)&&(needed.id?o[4]?.id===needed.id:o[0]===needed.name))){found=true;break;}}}
  if(!found)take(passive);
 }
 let discovery=null;
 if(choices.length<3&&take(fresh))discovery=choices.at(-1);
 while(choices.length<3&&pool.length)take(()=>true);
 // An unowned declared recipe may replace only the already rolled fresh
 // discovery slot. Roll all three ordinary choices first, keep every other
 // selected card and RNG call, and do nothing if the goal already appeared.
 if(pathId&&RunWeaponPath.pending(pathId)&&discovery){
  const wanted=pool.find(o=>fresh(o)&&o[4]?.id===pathId);
  if(wanted)choices[choices.indexOf(discovery)]=wanted;
 }
 // One optional signature card can replace an ordinary non-protected
 // discovery/passive slot once every third rank. Existing defense/evolution,
 // owned weapon and chosen recipe offers are never displaced. No extra RNG.
 if(signature&&p.lv%3===2){
  const replace=choices.find(o=>fresh(o)&&!RunWeaponPath.matchesOption(o))||choices.find(o=>passive(o)&&!RunWeaponPath.matchesOption(o)&&!["Живучесть","Закалка","Регенерация","Броня","Страж рассвета","Шаг тени","Лёгкая поступь","Вампиризм"].includes(o[0]));
  if(replace)choices[choices.indexOf(replace)]=signature;
 }
 // Randomize positions; no slot is a predictable 'correct' choice.
 for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
 return choices;
}
// Show the effects of the actual offered rank with the current run's
// modifiers. No new roll, no auto-choice and no mutation of the player.
function runUpgradeDescription(o,player=p,tier=level){
 if(o[4]?.category==="evolution"&&o[4].id==="multi"&&hero===7)return evolutionPresentationDescription("multi");
 const fmt=n=>Number(n.toFixed(2)).toLocaleString("ru-RU"),whole=n=>Math.round(n),arrow=(a,b)=>fmt(a)+" → "+fmt(b),rule=sustainProfile(tier);
 switch(o[0]){
  case "Сила":case "Тяжёлые удары":return "Базовый урон "+arrow(player.damage,player.damage*(o[0]==="Сила"?1.2:1.12));
  case "Магнит":case "Притяжение":return "Радиус сбора "+arrow(player.magnet,player.magnet+(o[0]==="Магнит"?25:35));
  case "Точность":return "Шанс крита "+arrow(player.crit*100,player.crit*100+8)+"%";
  case "Ярость":{const t=player.rate*(hero===8?Archanit.rate(player):1);return "Интервал атак "+arrow(t,t*.86)+" с";}
  case "Жадность":return "Бонус опыта "+arrow(player.xpBonus*100,player.xpBonus*100+20)+"%";
  case "Смертельный удар":return "Критический урон "+arrow(player.critPower,player.critPower+.25)+"×";
  case "Ускоренные снаряды":return "Скорость снарядов "+arrow(player.projectileSpeed,player.projectileSpeed*1.15)+(hero===7?" · шире узел":"");
  case "Охотничий инстинкт":return hero===7?"Предел нитей и доп. оружия "+arrow(player.range,player.range+25)+" · эхо "+arrow(player.range*.9,(player.range+25)*.9)+" · нити только по видимым целям":isMeleeHero(hero)?o[1]:"Дальность атаки и выбора цели "+arrow(player.range,player.range+25);
  case "Покров":return "Неуязвимость при рывке "+arrow(320+35*player.veilRank,355+35*player.veilRank)+" мс";
  case "Первая кровь":return "Бонус урона "+arrow(9*player.hunterRank,9*player.hunterRank+9)+"% · у цели ≥90% HP";
  case "Последний уголь":return "Бонус урона "+arrow(8*player.emberRank,8*player.emberRank+8)+"% · у вас меньше 40% HP";
  case "Шаг палача":return "Бонус урона "+arrow(6*player.rushRank,6*player.rushRank+6)+"% на 1,5 с после рывка";
  case "Ритм ритуала":return "Сокращение перезарядки доп. оружия "+arrow(5*player.ritualRank,5*player.ritualRank+5)+"%";
  case "Убийца великанов":return "Бонус урона по боссам "+arrow(8*player.giantRank,8*player.giantRank+8)+"%";
  case "Кровавая метка":return "Порог добивания обычных врагов "+arrow(2.5*player.execution,2.5*player.execution+2.5)+"% HP";
  case "Зоркий ворон":return "Бонус урона "+arrow(5*player.farHunt,5*player.farHunt+5)+"% · дистанция свыше 135";
  case "Обет железа":return "Бонус урона "+arrow(5*player.closeOath,5*player.closeOath+5)+"% · дистанция меньше 65";
  case "Погребальный воск":return "Снижение урона "+arrow(3*player.crowdGuard,3*player.crowdGuard+3)+"% · от 3 обычных врагов в радиусе 65";
  case "Кристалл эха":return "Бонус радиуса взрывов, облаков и зон "+arrow(6*player.areaRank,6*player.areaRank+6)+"%";
  case "Живучесть":
  case "Закалка":{
   const n=o[0]==="Живучесть"?25:20,noHeal=player.challenge?.id==="noheal";
   return "Макс. HP "+arrow(whole(player.max),whole(player.max+n))+(noHeal?" · без лечения в испытании":" · сразу +"+n+" HP");
  }
  case "Регенерация":{
   const base=player.regen||0,next=base+rule.regenAdd,out=arrow(base,next)+" HP/с";
   return time<(player.woundUntil||0)&&rule.regenWounded<1?out+" · после удара "+arrow(base*rule.regenWounded,next*rule.regenWounded)+" HP/с":out;
  }
  case "Броня":return "Поглощение урона "+arrow((player.armor||0)*100,((player.armor||0)+.07)*100)+"%";
  case "Вампиризм":{
   const old=player.leech||0,next=old+.01,cap=leechRecoveryRate({...player,leech:next},tier);
   return "Лечение от урона "+arrow(old*100,next*100)+"% · до "+fmt(cap)+" HP/с";
  }
  case "Шаг тени":return "Перезарядка рывка "+arrow(runDashCooldown(player,tier),runDashCooldown({...player,shadowStep:(player.shadowStep||0)+1},tier))+" с";
  case "Страж рассвета":return "Блок одного удара · "+(player.wardRank>0?arrow(22-2*player.wardRank,20-2*player.wardRank):"раз в 20")+" с";
  case "Лёгкая поступь":{
   const speed=player.speed*CursedVows.movement(player);
   return "Скорость "+arrow(whole(speed),whole(speed*(1+rule.speedAdd)))+" шагов/с";
  }
  default:return o[1];
 }
}
function upgrade(){
state="upgrade";
release();
const choices=rollRunUpgradeChoices(),choiceOwner=p;
let choicesShown=false;
const commitChoice=i=>{
if(state!=="upgrade"||!choices[i])return;
if(choices[i][4]?.category==="evolution"&&!canEvolveWeapon(choices[i][4].id)){upgrade();return;}
choices[i][2]();
if(choicesShown&&window.selectSkill===commitChoice)window.DeathReview?.upgradeCommitted(choiceOwner,choices,choices[i]);
rankFlash(i);
resume();
};
window.selectSkill=commitChoice;
window.selectUpgradeWeaponPath=()=>{
 if(state!=="upgrade")return false;
 const id=$("upgradeWeaponPath")?.value;
 if(!id||!RunWeaponPath.chooseDuringUpgrade(id))return false;
 // Keep this exact captured legal choice set; no RNG, re-selection or rank.
 panel(rankPanel(choices));return true;
};

panel(rankPanel(choices));choicesShown=true;
}

function rankFlash(i){
 const el=$("panel").querySelectorAll(".upgrade-option")[i];
 if(!el||!el.animate||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
 const r=el.querySelector(".game-icon").getBoundingClientRect(),v=document.createElement("div");
 v.style.cssText=`position:fixed;pointer-events:none;z-index:90;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:50%;border:2px solid #fff4bd;box-shadow:0 0 15px #fdbe5d,inset 0 0 24px #ffd78b`;
 const tint=getComputedStyle(el).getPropertyValue("--hue");
 v.style.color="rgb("+tint+")";v.style.borderColor="currentColor";
 document.body.appendChild(v);
 const count=el.classList.contains("evolution")?16:9;
 for(let j=0;j<count;j++){
  const shard=document.createElement("i"),dir="rotate("+360*j/count+"deg) ";
  shard.style.cssText="position:absolute;top:50%;left:50%;width:2px;height:7px;background:currentColor;box-shadow:0 0 6px currentColor";
  v.appendChild(shard);
  shard.animate([{transform:dir+"translateY(-13px)"},{transform:dir+"translateY(-"+(32+j%3*8)+"px) scale(.25)",opacity:0}],{duration:310,easing:"ease-out"});
 }
 v.animate([{transform:"scale(.6)"},{transform:"scale(1.7)",opacity:0}],{duration:320,easing:"ease-out"}).onfinish=()=>v.remove();
}
function rankCard(o,i){
 const {category:k="stat",id}=o[4]||{},e=k==="evolution",w=k==="weapon",sig=k==="signature",
 // Both run-stat cards already have difficulty-specific true rank caps.
 // Expose them like ordinary passive ranks instead of hiding them in the
 // raw description (runUpgradeDescription replaces that description).
 rule=sustainProfile(),statRank=k==="stat"&&level>0?(o[0]==="Регенерация"?[p.runRegenRank||0,rule.regenRanks]:o[0]==="Лёгкая поступь"?[p.runSpeedRank||0,rule.speedRanks]:null):null,
 n=statRank?statRank[0]:p[id]||0,
 limit=w?(LegacyWeaponSynergies[id]?.max??weaponDefinitions.get(id)?.maxLevel??5):k==="passive"?runPassiveDefinitions.find(x=>x.id===id).max:statRank?statRank[1]:0,
 evo=w&&weaponSynergies[id],pass=evo&&runPassiveDefinitions.find(x=>x.id===evo.passive),
 recipe=evo?`${evo.name} · оружие ${limit} + ${pass.name} ${evo.rank}`:w?RunWeaponPath.legacyRecipe(id):RunWeaponPath.linkHint(o),
 title=e?evolutionPresentationName(id):weaponPresentationName(id,o[0]),origin=e?weaponPresentationName(id,({fire:"Пламя",bolt:"Молния",blades:"Клинки",multi:"Мультивыстрел",spear:"Метательное копьё",poison:"Выплеск яда",ice:"Ледяная глыба",gust:"Порыв воздуха",dragon:"Маленький дракон"}[id]||weaponDefinitions.get(id)?.upgrade?.name)):"";
 return `<button class="full upgrade-option ${k} ${e?"upgrade-evolved":""}" style="--delay:${i*45}ms" onclick="selectSkill(${i})">
 ${sig?MenuIcons.arm(o[4].weapon,false,hero):MenuIcons.option(o,hero)}<span class="upgrade-copy"><span class="rank-line">${sig?"ЛИЧНЫЙ ПРИЁМ · ОДИН РАЗ":e?"Эволюция":w?"Оружие":k==="passive"?"Пассивка":"Характеристика"}${limit?`<strong>${statRank?n+" → "+(n+1):n?n+" → "+(n+1):"Новое · 1"}/${limit}</strong>`:""}</span>
 ${RunWeaponPath.matchesOption(o)?'<span class="gold">✧ Цель забега</span>':""}
 <b>${origin?`<em>${origin} → </em>`:""}${title}</b>
 ${limit?`<span class="pips" aria-hidden="true">${Array.from({length:limit},(_,j)=>`<i class="${j<n?"lit":j===n?"next":""}"></i>`).join("")}</span>`:""}
 <small>${runUpgradeDescription(o)}</small>${recipe?`<span class="recipe">✧ ${recipe}</span>`:""}</span></button>`;
}
function rankPanel(choices){
 return `<style>
 #panel:has(.relics){width:min(510px,100%);padding:14px!important;background:radial-gradient(ellipse at top,#2b2223,#111018 58%);border:1px solid #90704a}
 .relics h2{font: bold 22px Georgia,serif;letter-spacing:2px;color:#ffe1a3;margin:0 0 5px}
 .relics header{font-size:12px;color:#e3d8c3;margin-bottom:12px}
 #panel .relics button.upgrade-option{--hue:167,223,204;overflow:hidden;padding:13px 12px!important;border-radius:6px;border:1px solid rgba(var(--hue),.44)!important;background:radial-gradient(ellipse at left,rgba(var(--hue),.15),transparent 74%),linear-gradient(125deg,#191a25,#110f17)!important;box-shadow:inset 0 0 0 3px #0e0b1066,0 3px 8px #0005;width:100%;margin:8px 0;letter-spacing:0}
 #panel .relics button.weapon{--hue:245,175,113}
 #panel .relics button.signature{--hue:193,225,172}
 #panel .relics button.passive{--hue:192,164,255}
 #panel .relics button.evolution{--hue:255,213,101;box-shadow:inset 0 0 28px #ff8c1933,0 0 10px #feac2633}
 #panel .relics button:is(:hover,:focus-visible){border-color:rgb(var(--hue))!important}
 #panel .relics button:active{filter:brightness(1.4)}
 #panel .relics .game-icon{flex:0 0 auto;width:clamp(54px,17vw,80px);height:auto;aspect-ratio:1;border:1px solid rgba(var(--hue),.43);border-radius:50%;background:radial-gradient(circle,rgba(var(--hue),.28),#09070f);overflow:visible;box-shadow:0 0 0 3px #0006,inset 0 0 10px #000}
 #panel .relics svg{width:108%;height:108%;overflow:visible;filter:drop-shadow(0 3px 3px #000)}
 .relics svg>path{display:none}
 .relics .upgrade-copy{text-transform:none;overflow-wrap:anywhere;gap:4px}
 .relics .upgrade-copy b{font:bold clamp(16px,4.6vw,19px)/1.12 Georgia,serif;color:#fff4db}
 .relics em{font:14px Georgia,serif;color:#dec894}
 .relics .upgrade-copy small{color:#e2dee6;font-size:13px;line-height:1.26}
 .rank-line{display:flex;flex-wrap:wrap;justify-content:space-between;color:rgb(var(--hue));font-size:10px;text-transform:uppercase;letter-spacing:.08em}
 .rank-line strong{font-size:11px;letter-spacing:.02em}
 .recipe{color:#e1c28e;font:500 11.5px/1.3 system-ui}
 .pips{display:flex;gap:4px;max-width:145px;margin:2px 0}
 .pips i{flex:1;background:#49434e;height:3px;transform:skewX(-25deg)}
 .pips .lit{background:rgb(var(--hue))}.pips .next{background:#fffae4;box-shadow:0 0 6px rgb(var(--hue))}
 .relics .bones{display:flex;justify-content:center;align-items:center;width:100%;gap:8px;color:#efd7a7;padding:6px!important}
 .bones img{width:34px;height:34px}
 .upgrade-goal{margin:5px 0 0;border:1px solid #69563d;border-radius:6px;padding:0 10px;background:#17151e;text-align:left}
 .upgrade-goal summary{min-height:44px;display:list-item;padding:12px 0 8px;box-sizing:border-box;color:#e5ca9d;cursor:pointer;font:600 12px/1.35 system-ui}
 .goal-controls{display:grid;gap:7px;padding:0 0 8px}
 .goal-controls label{font-size:11px;color:#c3b9ab;line-height:1.35}
 .goal-controls select{width:100%;min-height:44px;border:1px solid #90704a;border-radius:5px;background:#211e27;color:#f0e2c4;padding:7px;font:13px system-ui}
 #panel .goal-confirm{min-height:44px;padding:7px!important;margin:0;font:600 12px system-ui;letter-spacing:.04em}

 @media(max-width:370px),(max-height:540px){#panel:has(.relics){padding:8px!important}#panel .relics button.upgrade-option{padding:9px!important;gap:9px}.relics .upgrade-copy small{font-size:12px}}
 @media(prefers-reduced-motion:no-preference){
 .pips .next{transform-origin:left;animation:rankFill .36s ease-out calc(var(--delay) + 120ms) backwards}
 @keyframes rankFill{from{transform:skewX(-25deg) scaleX(0)}}
 .relics .evolution:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 36%,#ffe4a528 50%,transparent 64%);animation:rankGleam 1.05s ease-out both}
 @keyframes rankGleam{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
 .relics .upgrade-option{animation:rankIn .25s ease-out var(--delay) backwards}
 .relics .game-icon svg{animation:relicIn .48s ease-out var(--delay) backwards}
 @keyframes rankIn{from{opacity:.55;transform:translateY(7px)}}
 @keyframes relicIn{from{transform:rotate(-14deg) scale(.7)}65%{transform:rotate(3deg) scale(1.09)}}}
 </style><section class="relics"><header><h2>✦ УРОВЕНЬ ${p.lv} ✦</h2>Здоровье ${Math.ceil(p.hp)} / ${Math.ceil(p.max)}　·　Эволюции ${evolutionCount()}/${MAX_RUN_EVOLUTIONS}
 ${RunWeaponPath.selected()&&RunWeaponPath.enabled()?`<div class="gold">${RunWeaponPath.text()}</div>`:RunWeaponPath.upgradeControl()}</header>
 ${choices.map(rankCard).join("")}
 ${RunShop.canReroll()?`<button class="bones" onclick="RunShop.reroll()"><img alt="" src="${MenuIcons.icon("dice").toDataURL()}">Кости судьбы · обновить выбор (1/1)</button>`:""}</section>`;
}

function victory(){return completeGuardianVictory();}

function finish(win){
if(Expedition.active())return Expedition.settle(win);
if(state==="over"||win&&(!guardianRun.defeated||!challengeCanFinish())||!Economy.beginSettlement())return;
const echo=GuardianEcho.active();
const deathOutcome=win?"win":p.hp<=0?"dead":"exit";
const deathReport=window.DeathReview?.finish(deathOutcome);
const trialReward=settleChallenge(win);
const vowRecord=CursedVows.settle(win);
const fieldNotes=GuardianFieldNotes.settle();
const chapterJourneyResult=ChapterJourney.settle(win);
const witnessRecord=typeof VillageWitnesses!=="undefined"?VillageWitnesses.settle(win):[];
cancelEncounterOnFinish();
sideQuestCancel();RouteChoices.cancel();
soundtrack.pause();

state="over";
GoldAltar.reset();
GuardianPrimaryFocus.reset();
RecurringPrimaryFocus.reset();
if(map===6)retireRoyalRetainers();
GuardianArena.reset();
DragonCompanion.reset();
release();

const {earned,lost}=echo?{earned:0,lost:0}:Economy.payout(gold,win);
const cached=!echo&&Economy.rememberLoss(lost,!win&&p.hp<=0);
const firstSeal=!echo&&win&&!CampaignProgress.isCleared(map);
const opened=!echo&&win&&map<7&&!CampaignProgress.isUnlocked(map+1);
if(!echo){
 if(win&&map===1&&level===2){save.ruinsClears=(Number(save.ruinsClears)||0)+1;}
 if(win)CampaignProgress.recordClear(map);
 save.gold+=earned;
 save.best=Math.max(save.best,Math.floor(time));
 if(win&&time>=1800)award(5+level);
 if(save.gold>=1000)award(8);
 store();
}
const report=RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold:earned,duration:time,hp:p.hp,maxHp:p.max,outcome:win?"win":p.hp<=0?"dead":"exit",player:p});
const reportPlayer=report?.players.find(r=>r.ownerId==="solo");
const mastered=echo?[]:RecipeArchive.settle(win,report);
if(mastered.length)store();

const summaryHtml=`
<h2>${win?"ПОБЕДА":deathOutcome==="dead"?"ТЫ ПАЛ":"ЗАБЕГ ЗАВЕРШЁН"}</h2>
<p>
Воскрешения: ${hero===2?p.rangerReviveUsed+"/"+p.rangerRevives:"—"}<br>
Время: ${clock(time)}<br>
Убийств: ${kills}<br>
Уровень: ${p.lv}
</p>
<p class="gold">${echo?(GuardianEcho.equal()?"ЭХО · РАВНЫЕ УСЛОВИЯ · БЕЗ НАГРАД КАМПАНИИ":"ЭХО · БЕЗ ЗОЛОТА И НАГРАД КАМПАНИИ"):"+"+earned+" золота"}</p>
${ChapterJourney.summary(chapterJourneyResult,win)}
${fieldNotes.recurringNew||fieldNotes.recurringRead?`<p class="gold">♜ ОСОБЫЕ ПРИЁМЫ · ${fieldNotes.recurringNew?"НОВЫЕ ЗАПИСИ: "+fieldNotes.recurringNew:""}${fieldNotes.recurringNew&&fieldNotes.recurringRead?" · ":""}${fieldNotes.recurringRead?"УСПЕШНО ПРОЧИТАНО: "+fieldNotes.recurringRead:""}${saveWriteFailed?" · НЕ СОХРАНЕНО":""}</p>`:""}
${fieldNotes.newCount||fieldNotes.clearCount?`<p class="gold">♛ БЕСТИАРИЙ · ${fieldNotes.newCount?"НОВЫЕ ПРИЁМЫ: "+fieldNotes.newCount:""}${fieldNotes.newCount&&fieldNotes.clearCount?" · ":""}${fieldNotes.clearCount?"БЕЗ КОНТАКТА С ЗОНОЙ: "+fieldNotes.clearCount:""}${saveWriteFailed?" · НЕ СОХРАНЕНО":""}</p>`:""}
${mastered.length?`<p class="gold">✦ ГРИМУАР · ${mastered.length===1?"ЗАПИСАНА ФОРМУЛА: "+evolutionPresentationName(mastered[0]):"ЗАПИСАНО ФОРМУЛ: "+mastered.length} · ${RecipeArchive.count()}/${Object.keys(allRunSynergies).length}</p>`:""}
${p.challenge?`<p class="gold">${p.challenge.completed?"ИСПЫТАНИЕ ПРОЙДЕНО":"ИСПЫТАНИЕ НЕ ПРОЙДЕНО"}${trialReward?(ChallengeDefinitions[p.challenge.id]?.hero!=null?" · НОВЫЙ ГЕРОЙ: ":" · НАГРАДА: ")+trialReward:""}<br>${trialSummaryDetail(win,trialReward)}</p>`:""}
${opened?`<p class="gold">✦ ПЕЧАТЬ ХРАНИТЕЛЯ · ОТКРЫТА ЗЕМЛЯ: ${CampaignProgress.maps[map+1].name}</p>`:""}
${win&&guardianRun.unlocked?`<p class="gold">НОВАЯ РЕЛИКВИЯ · ${RelicDefinitions[guardianRun.unlocked].name}</p>`:""}
${!echo&&win&&map===1&&level===2?`<p>Победа в Пещере засчитана.</p>`:""}
${win||echo?"":`<p style="color:#e77373">Потеряно ${lost} золота · кошель уменьшает потери</p>`}
${cached?`<p class="gold">Камень души сохранил ${save.pendingSoul.gold} золота. Вернись к тайнику в этой земле.</p>`:!echo&&!win&&save.pendingSoul?`<p>Предыдущий тайник (${save.pendingSoul.gold} золота) сохранён; новый тайник не создан.</p>`:""}
${reportPlayer?`<div class="report-result-mini"><div><span>Нанесено</span><b>${RunReportUI.number(reportPlayer.damage)} HP</b></div><div><span>Получено</span><b>${RunReportUI.number(reportPlayer.incoming)} HP</b></div></div><button class="full report-open" onclick="showRunAnalytics()">✧ РАЗБОР ЗАБЕГА · ГРАФИКИ И БОССЫ</button>`:""}
${deathReport?'<button class="full death-open" onclick="showDeathReview()">☠ РАЗБОР СМЕРТИ · ПОСЛЕДНИЕ 10 СЕКУНД</button>':""}
${activeVowCard()}
${vowRecord?'<p class="gold">✦ КЛЯТВА ЗАПИСАНА В ЛЕТОПИСЬ · НОВЫЙ РЕКОРД</p>':""}
${witnessRecord.length?`<p class="gold">✦ ПАМЯТЬ ДЕРЕВНИ · ВОЗВРАЩЕНЫ ИМЕНА: ${VillageWitnesses.label(witnessRecord)}</p>`:""}
<button class="full start" onclick="retryStoryRun()">
ЕЩЁ РАЗ
</button>
${!echo&&!p.challenge&&runDevelopmentClass()&&save.gold>0?`<button class="full" onclick="openRunDevelopment()">✧ ПРОКАЧАТЬ: ${heroes[hero][0]}<small>Постоянные улучшения за золото</small></button>`:""}
${!echo&&win&&map<CampaignProgress.maps.length-1?`<button class="full" onclick="main();openCampaignMaps()">➤ СЛЕДУЮЩАЯ ГЛАВА · ${CampaignProgress.maps[map+1].name}</button>`:""}
<button class="full" onclick="openStoryJournal()">✧ ЛЕТОПИСЬ</button>
<button class="full" onclick="main()">В МЕНЮ</button>
`;
RunAnalytics.setSummary(summaryHtml);
panel(summaryHtml);
if(!echo&&win){if(firstSeal)GuardianCinematic.play({map,hero,guardian:guardianRun.enemy});CampaignStory.victory({map,ownerId:"solo"});}
else if(!echo&&p.hp<=0)CampaignStory.fallen({map,ownerId:"solo"});
}

function pause(){
if(state!=="play")return;
soundtrack.pause();
state="pause";
release();
pauseTab("game");
}

function pauseTab(tab){
if(state!=="pause")return;
if(tab==="map"){openWorldMap();return;}
if(tab==="story"){openStoryJournal();return;}
const tabs=`
<div class="pause-head"><div class="eyebrow">ПАУЗА · ${clock(time)}${p.challenge?" · "+trialStatus():""}</div><button onclick="resume()">▶ ПРОДОЛЖИТЬ</button></div>
<div class="pause-tabs">
<button class="${tab==="game"?"selected":""}" onclick="pauseTab('game')">ИГРА</button>
<button class="${tab==="build"?"selected":""}" onclick="pauseTab('build')">АРСЕНАЛ</button>
<button ${save.mapChart?"":"disabled"} onclick="pauseTab('map')">${save.mapChart?"КАРТА":"🔒 КАРТА"}</button>
<button class="${tab==="settings"?"selected":""}" onclick="pauseTab('settings')">НАСТРОЙКИ</button>
</div>`;
let content="";
if(tab==="build"){
const weapons=[
["Огненные сферы",p.fire,p.evoFire,"Автоматические огненные снаряды","fire"],
["Молния",p.bolt,p.evoBolt,"Цепной разряд по врагам","bolt"],
["Вращающиеся клинки",p.blades,p.evoBlades,"Защита вокруг героя","blades"],
[weaponPresentationName("multi","Мультивыстрел"),isMeleeHero(hero)?0:p.multi,p.evoMulti,hero===7?"Главная нить и дополнительные видимые цели":"Количество обычных снарядов","multi"],
["Метательное копьё",p.spear,p.evoSpear,"Пробивает несколько целей","spear"],
["Выплеск яда",p.poison,p.evoPoison,"Ядовитая область с периодическим уроном","poison"],
["Ледяная глыба",p.ice,p.evoIce,"Замораживает поражённых врагов","ice"],
["Порыв воздуха",p.gust,p.evoGust,"Отбрасывает врагов от героя","gust"],
["Маленький дракон",p.dragon,p.evoDragon,p.evoDragon?"Вылетает, выжигает область и возвращается":"Растущий спутник плюётся серыми сгустками","dragon"],
 ...Array.from(weaponDefinitions,([id,def])=>def.upgrade?[def.upgrade.name,p[id]||0,isWeaponEvolved(id),def.upgrade.description,id]:null).filter(Boolean)
];
const passives=[
["Урон",Math.round(p.damage)],
["Скорость атаки",(1/p.rate).toFixed(2)+"×"],
["Скорость движения",Math.round(p.speed*CursedVows.movement())],
["Максимальное здоровье",Math.round(p.max)],
["Регенерация",effectiveRegen().toFixed(2)+" HP/с"+(effectiveRegen()<p.regen?" · ранение":"")],
["Броня",Math.round(p.armor*100)+"%"],
["Вампиризм",Math.round(p.leech*100)+"% · до "+leechRecoveryRate().toFixed(2)+" HP/с"],
["Критический шанс",Math.round(p.crit*100)+"%"],["Воскрешения",p.rangerRevives||0],["Уклонение",Math.round((p.rangerDodge||0)*100)+"%"],["Отражение",Math.round((p.rangerReflect||0)*100)+"%"],
["Критический урон",p.critPower.toFixed(2)+"×"],
["Радиус сбора",Math.round(p.magnet)],
["Дальность основной атаки",Math.round(basicAttackReach())],
 ...(isMeleeHero(hero)?[["Выбор цели другого оружия",Math.round(p.range)]]:[]),
["Бонус опыта",Math.round((CursedVows.gemXP(1+p.xpBonus)-1)*100)+"%"],
 ...runPassiveDefinitions.filter(def=>p[def.id]>0).map(def=>[def.name,def.status(p[def.id])+" · ур. "+p[def.id]])
];
function comboInfo(w){
 const id=w[4],evo=weaponSynergies[id];const capped=evolutionCount()>=MAX_RUN_EVOLUTIONS&&!w[2]?" · Лимит 5/5":"";if(evo){const passive=runPassiveDefinitions.find(d=>d.id===evo.passive);return w[2]?"★ "+evo.name+" · "+evo.description:`Синергия: ${evo.name}<br>Оружие ${w[1]||0}/5 + ${passive.name} ${p[evo.passive]||0}/${evo.rank}${canEvolveWeapon(id)?" · Готово к эволюции!":capped}`;}
 if(id==="multi"&&isMeleeHero(hero))return "Недоступно · только герои дальнего боя";
 const old=RunWeaponPath.requirement(id);
 return old?(w[2]?"★ "+old.name+(id==="multi"&&hero===7?" · "+evolutionPresentationDescription(id):""):"Синергия: "+old.name+" · оружие "+old.amount+"/"+old.target+" + "+old.label+" "+old.value+"/"+old.need+(old.ready?" · Готово!":capped)):"";
}
content=`
<h2>ТВОЙ АРСЕНАЛ</h2>
<button class="full" onclick="openGrimoires()">✧ ГРИМУАРЫ · СПРАВОЧНИКИ</button>
${ThreatPrimaryFocus.panel()}
${GuardianPrimaryFocus.panel()}
${HeroBuilds.signatureCard()}
<div class="pause-build-section">ОРУЖИЕ · СИНЕРГИИ ${evolutionCount()}/${MAX_RUN_EVOLUTIONS}</div><p class="gold">Не более пяти эволюций на героя за забег. Обычные уровни оружия и пассивки не ограничены этим лимитом.</p>
${RunWeaponPath.note()}
${RunWeaponPath.planControl()}
<div class="pause-build-grid">${weapons.slice().sort((a,b)=>(b[1]>0)-(a[1]>0)).map(w=>`
<div class="pause-build-card ${w[1]>0?"active":"inactive"} ${w[2]?"evolved":""}"><b class="arsenal-icon-title">${MenuIcons.arm(w[4],w[2],hero)}<span>${w[0]}</span></b><strong>${w[1]>0?w[1]+" ур.":"Не получено"}</strong><small>${w[3]}${comboInfo(w)?"<br>"+comboInfo(w):""}</small>${RunWeaponPath.card(w[4])}</div>`).join("")}</div>
<div class="pause-build-section">ПАССИВНЫЕ ХАРАКТЕРИСТИКИ</div>
<p class="gold">Прицельные атаки выбирают видимую цель; дальность задаёт максимальную дистанцию. Уже летящие снаряды и зоны продолжают действовать.</p>
<div class="pause-passives">${passives.map(v=>`
<div><span>${v[0]}</span><b>${v[1]}</b></div>`).join("")}</div>${bossGiftArsenal()}${relicArsenal()}${encounterArsenal()}${heroUltimateArsenal()}`;
}else if(tab==="settings"){
const labels=[["music","Музыка"],["sfx","Звуковые эффекты"],["damageNumbers","Цифры урона"],["fog","Туман"],["lighting","Освещение"],["particles","Частицы"],["shake","Тряска"],["joystick","Джойстик"],["fps","Счётчик FPS"]];
content=`<div class="pause-settings"><h2>НАСТРОЙКИ</h2>${settingsWriteNotice()}<button id="mobilePauseSettings" class="full" onclick="MobileControls.open()">✥ УПРАВЛЕНИЕ · НАСТРОИТЬ КНОПКИ</button><div class="row">${[["low","Низкое"],["medium","Среднее"],["high","Высокое"]].map(([key,name])=>`<button class="${gameSettings.graphics===key?"selected":""}" onclick="pauseGraphics('${key}')">${name}</button>`).join("")}</div>
 ${renderResolutionOptions()}
${labels.map(([key,label])=>`<button class="full" onclick="pauseSetting('${key}')">${label}: <span class="gold">${gameSettings[key]?"ВКЛ":"ВЫКЛ"}</span></button>`).join("")}</div>`;
}else if(tab==="exit"){
const loss=Math.round(Economy.lossRate()*100);
content=`<h2>ПОКИНУТЬ ЗАБЕГ?</h2><p>${Expedition.active()?"Экспедиция будет прервана. Награда за возвращение не выплачивается.":`Бой будет завершён. Ты потеряешь ${loss}% добытого золота согласно уровню кошеля.`}</p><button class="full start" onclick="pauseTab('game')">ОСТАТЬСЯ</button><button class="full pause-exit" onclick="finish(false)">ПОКИНУТЬ ЗАБЕГ</button>`;
}else{
const loss=Math.round(Economy.lossRate()*100);
content=`<h2>ТРЕК ЗАБЕГА</h2><p>${heroes[hero][0]} · ${diff[level][0]}${RunWeaponPath.available()?'<br><span class="gold">Цель эволюции — в Арсенале</span>':""}</p>
<div class="pause-overview"><div><b>${clock(time)}</b><span>ВРЕМЯ</span></div><div><b>${p.lv}</b><span>УРОВЕНЬ</span></div><div><b>${kills}</b><span>УБИЙСТВ</span></div><div><b>${Math.ceil(p.hp)}/${Math.ceil(p.max)}</b><span>ЗДОРОВЬЕ</span></div><div><b>${Math.floor(gold)}</b><span>ЗОЛОТО</span></div><div><b>${Math.max(0,Math.ceil(p.need-p.xp))}</b><span>ДО УРОВНЯ</span></div></div>
${activeVowCard()}
${RunShop.pauseItems()}
<button class="full start" onclick="resume()">ПРОДОЛЖИТЬ ЗАБЕГ</button>
<button class="full" onclick="pauseTab('story')">✧ ЛЕТОПИСЬ</button>
<button class="full pause-exit" onclick="pauseTab('exit')">Покинуть забег (−${loss}%)</button>`;
}
panel(tabs+content);
}

function pauseSetting(key){
 if(state!=="pause"||!(key in gameSettings))return;
 gameSettings[key]=!gameSettings[key];saveGameSettings();window.MobileControls?.visibility();
 if(key==="music")window.soundtrack?.setEnabled(gameSettings.music);
 if(key==="sfx")window.soundtrack?.setEffectsEnabled?.(gameSettings.sfx);
 refreshSettingsScreen(true);
}
function pauseGraphics(value){
 if(state!=="pause"||!["low","medium","high"].includes(value))return;
 gameSettings.graphics=value;resetArtDensity();saveGameSettings();refreshSettingsScreen(true);
}

function resume(){
if(state==="expedition-choice")return;
if(state==="sideQuest"&&(sideQuest?.phase==="offer"||sideSecret?.phase==="offer"))return;
if(state==="curse"&&pendingBossSoul||state==="encounter"&&randomEncounter?.phase==="offer")return;
Atlas.full=false;
soundtrack.resume();
state="play";
$("menu").classList.add("hidden");
}

function malkarGallery(page=0){return HeroProfiles.open(7,page);}
