// Permanent information-only books. Ownership is independent of combat,
// archetype and run state; content reads the actual runtime rule registries.
const GrimoireDefinitions=Object.freeze({
 grimoireSynergy:Object.freeze({name:"Гримуар синергий",price:Economy.prices.grimoireSynergy,symbol:"✧",desc:"Все эволюции оружия: точные условия, уровни и эффекты. Только знания, без усиления."}),
 grimoireBosses:Object.freeze({name:"Гримуар проклятий",price:Economy.prices.grimoireBosses,symbol:"♛",desc:"Атаки боссов, проклятые дары и реликвии хранителей. Только знания, без усиления."})
});
for(const id of Object.keys(GrimoireDefinitions))save[id]=save[id]===true;
function grimoireShopItems(){return Object.entries(GrimoireDefinitions).map(([id,d])=>({id,...d,owned:save[id]}));}
function purchaseGrimoire(id){
 const def=Object.hasOwn(GrimoireDefinitions,id)?GrimoireDefinitions[id]:null;
 if(!def||!["menu","grimoires"].includes(state)||save[id]||!(save.gold>=def.price))return false;
 const oldGold=save.gold;
 if(!persistPurchase(()=>{save.gold-=def.price;save[id]=true;},()=>{save.gold=oldGold;save[id]=false;}))return false;
 toast("ПРИОБРЕТЕНО · "+def.name);shop();return true;
}
const GrimoireWeaponNames=Object.freeze({fire:"Огненные сферы",bolt:"Молния",blades:"Вращающиеся клинки",multi:"Мультивыстрел",spear:"Метательное копьё",poison:"Выплеск яда",ice:"Ледяная глыба",gust:"Порыв воздуха",dragon:"Маленький дракон"});
const GrimoireStatRequirements=Object.freeze({critPower:n=>"Критический урон "+n+"×",range:n=>"Дальность атаки "+n,armor:n=>"Броня "+Math.round(n*100)+"%",projectileSpeed:n=>"Скорость снарядов "+n});
function grimoireSynergyPages(){
 return Object.entries(allRunSynergies).map(([id,d])=>{
  const legacy=LegacyWeaponSynergies[id],weapon=weaponDefinitions.get(id);
  const title=GrimoireWeaponNames[id]||weapon?.upgrade?.name||id;
  const max=legacy?.max??weapon?.maxLevel??5;
  const req=legacy?GrimoireStatRequirements[legacy.stat]?.(legacy.rank):((runPassiveDefinitions.find(q=>q.id===d.passive)?.name||d.passive)+" · ур. "+d.rank);
  return {title:id==="multi"?d.name+" / Тайное сплетение":d.name,requirements:(id==="multi"?title+" / Нити (Малькар)":title)+" · ур. "+max+" + "+req+(id==="multi"?" · только герои дальнего боя":""),description:d.description+(id==="multi"?" Малькар: "+evolutionPresentationDescription(id,7):""),mastery:RecipeArchive.label(id)};
 });
}
function grimoireBossPages(){
 const pages=[];
 for(const [id,d] of Object.entries({...RecurringBossProfiles,...MapRecurringProfiles,...NightRecurringProfiles})){
  const gift=BossGiftDefinitions[id];pages.push({title:d.title,requirements:"Спецприёмы: "+d.names.join(" · "),description:gift?gift.name+" — "+gift.bonus+"; проклятие: "+gift.curse:""});
 }
 const morbius=BossGiftDefinitions[7];
 pages.push({title:"МОРБИУС",requirements:"Кровавый бросок · Веер крови · Печати багряной луны · Рой из склепа · Крылья ночи · Пульс кровавой луны",description:morbius.name+" — "+morbius.bonus+"; проклятие: "+morbius.curse});
 return pages;
}
function grimoirePageCard(q){return `<div class="pause-build-card" style="margin:6px 0"><b>${q.title}</b><small style="color:#e6c690">${q.requirements}</small><small>${q.description}</small>${q.mastery?`<small class="gold"><b>${q.mastery}</b></small>`:""}</div>`;}
function grimoireContent(id){
 if(!Object.hasOwn(GrimoireDefinitions,id)||!save[id])return "";
 if(id==="grimoireSynergy")return `<h2>ГРИМУАР СИНЕРГИЙ</h2><p>До ${MAX_RUN_EVOLUTIONS} эволюций за один забег. Выполни условия и выбери эволюцию в меню уровня, когда она выпадет.<br>Освоено формул: ${RecipeArchive.count()}/${Object.keys(allRunSynergies).length}. Запись появляется после победы над Хранителем, если ты действительно применил эволюцию. Это только летопись, без усиления.</p>${grimoireSynergyPages().map(grimoirePageCard).join("")}<div class="section-label">СТИХИЙНЫЕ РЕАКЦИИ · БЕЗ ЭВОЛЮЦИИ</div><p>Комбинируй реальные попадания по одной цели. Иконка под врагом отмечает лёд или яд.</p>${ElementReactions.pages().map(grimoirePageCard).join("")}`;
 const relics=GuardianRules.profiles.map(g=>{const d=RelicDefinitions[g.relic];return grimoirePageCard({title:g.title,requirements:"Фазы: "+g.names.join(" · "),description:d.name+" — "+d.description});}).join("");
 return `<h2>ГРИМУАР ПРОКЛЯТИЙ</h2><p>Души боссов предлагают добровольный дар и проклятие. Каждый дар можно принять до ${BOSS_GIFT_LIMIT} раз за забег. Отказ не штрафуется. Финальные хранители дарят постоянную реликвию только при первой победе.</p><div class="section-label">БОССЫ И ПРОКЛЯТЫЕ ДАРЫ</div>${grimoireBossPages().map(grimoirePageCard).join("")}<div class="section-label">ФИНАЛЬНЫЕ ХРАНИТЕЛИ · 30:00</div>${relics}`;
}
function openGrimoires(id=null){
 if(!["menu","grimoires","pause"].includes(state))return false;
 const paused=state==="pause";
 if(!paused)state="grimoires";
 const back=paused?"pauseTab('build')":"main()";
 const catalog=Object.entries(GrimoireDefinitions).map(([key,d])=>`<button class="full" ${save[key]?`onclick="openGrimoires('${key}')"`:"disabled"}>${d.symbol} ${d.name}<small>${save[key]?"ЧИТАТЬ · "+d.desc:"🔒 "+d.price+" золота · доступен в магазине"}</small></button>`).join("");
 if(id&&Object.hasOwn(GrimoireDefinitions,id)&&save[id]){
  panel(grimoireContent(id)+`<button class="full" onclick="openGrimoires()">К ГРИМУАРАМ</button><button class="full" onclick="${back}">НАЗАД</button>`);
 }else{
  panel(`<div class="title-kicker">Библиотека знаний</div><h2>ГРИМУАРЫ</h2><p>Покупка открывает справочник навсегда. Характеристики героя и шансы получения оружия не меняются.</p>${catalog}${paused?"":'<button class="full" onclick="shop()">В МАГАЗИН</button>'}<button class="full" onclick="${back}">НАЗАД</button>`);
 }
 return true;
}
