// GRIMBORN | cursed boss gifts: run-only, deliberate choices on pickup.
const BossGiftDefinitions=Object.freeze({
 0:{name:"Костяная корона",symbol:"♛",color:"#e6d4a0",bonus:"+25% текущего урона",curse:"−12% текущего максимума здоровья",apply(){p.damage*=1.25;p.max*=.88;p.hp=Math.min(p.hp,p.max);}},
 1:{name:"Шёпот могилы",symbol:"◈",color:"#8de8eb",bonus:"+20% скорости движения",curse:"+18% получаемого урона",apply(){p.speed*=1.20;p.curseIncoming=(p.curseIncoming||1)*1.18;}},
 2:{name:"Пепельное сердце",symbol:"✺",color:"#ff8b4d",bonus:"+25% радиуса зон, облаков и взрывов",curse:"−35% текущей регенерации",apply(){p.curseArea=(p.curseArea||1)*1.25;p.regen*=.65;}},
 3:{name:"Проклятая броня",symbol:"⬟",color:"#aabddd",bonus:"+15 п.п. брони (не выше 70%)",curse:"−10% скорости движения",apply(){p.armor=Math.max(p.armor,Math.min(.70,p.armor+.15));p.speed*=.90;}},
 4:{name:"Терновый венец",symbol:"✥",color:"#d77c65",bonus:"+20% максимального здоровья (текущий % HP сохранён)",curse:"+18% времени перезарядки основной атаки",apply(){p.max*=1.20;p.hp*=1.20;p.rate*=1.18;}},
 5:{name:"Багровая тетива",symbol:"➶",color:"#efb052",bonus:"+35% скорости основных снарядов, огня и копья",curse:"−25% текущего радиуса сбора опыта",apply(){p.projectileSpeed*=1.35;p.magnet*=.75;}},
 6:{name:"Печать запретного знания",symbol:"✧",color:"#c1a0ff",bonus:"+20 п.п. к бонусу опыта",curse:"+12% перезарядки дополнительного оружия",apply(){p.xpBonus+=.20;p.curseCooldown=(p.curseCooldown||1)*1.12;}},
 8:{name:"Каменная кровь",symbol:"⬟",color:"#9cc18b",bonus:"+20% максимума HP",curse:"−12% скорости",apply(){p.max*=1.20;p.hp*=1.20;p.speed*=.88;}},
 9:{name:"Кислотная эссенция",symbol:"◈",color:"#a4e15c",bonus:"+25% радиуса зон",curse:"−20% максимума HP",apply(){p.curseArea=(p.curseArea||1)*1.25;p.max*=.80;p.hp=Math.min(p.hp,p.max);}},
 10:{name:"Кровавый обет",symbol:"✥",color:"#d16a64",bonus:"+22% текущего урона",curse:"−20% регенерации",apply(){p.damage*=1.22;p.regen*=.80;}},
 11:{name:"Голод мёртвых",symbol:"☾",color:"#b48c91",bonus:"−12% перезарядки основной атаки",curse:"+15% входящего урона",apply(){p.rate*=.88;p.curseIncoming=(p.curseIncoming||1)*1.15;}},
 21:{name:"Дыхание трясины",symbol:"❧",color:"#82a681",bonus:"+15% максимума HP",curse:"−10% скорости",apply(){p.max*=1.15;p.hp*=1.15;p.speed*=.90;}},
 22:{name:"Мёртвые корни",symbol:"◈",color:"#75ae69",bonus:"+20% радиуса зон",curse:"−12% радиуса сбора",apply(){p.curseArea=(p.curseArea||1)*1.20;p.magnet*=.88;}},
 25:{name:"Железо крепости",symbol:"⬟",color:"#d19b76",bonus:"+10 п.п. брони (до 70%)",curse:"−12% текущей регенерации",apply(){p.armor=Math.max(p.armor,Math.min(.70,p.armor+.10));p.regen*=.88;}},
 26:{name:"Осадный наряд",symbol:"➶",color:"#d7bb85",bonus:"+25% скорости основных снарядов, огня и копья",curse:"+10% основного интервала атаки",apply(){p.projectileSpeed*=1.25;p.rate*=1.10;}},
 29:{name:"Молитва без голоса",symbol:"✧",color:"#aca8d8",bonus:"+15 п.п. опыта",curse:"−10% максимума HP",apply(){p.xpBonus+=.15;p.max*=.90;p.hp=Math.min(p.hp,p.max);}},
 30:{name:"Крыло хора",symbol:"☾",color:"#a7c7da",bonus:"+15% скорости",curse:"+12% получаемого урона",apply(){p.speed*=1.15;p.curseIncoming=(p.curseIncoming||1)*1.12;}},
 33:{name:"Ключ саркофага",symbol:"♛",color:"#b9a784",bonus:"+18% урона",curse:"−15% регенерации",apply(){p.damage*=1.18;p.regen*=.85;}},
 34:{name:"Колесо царя",symbol:"✥",color:"#d5cab3",bonus:"−10% интервала основной атаки",curse:"−15% максимума HP",apply(){p.rate*=.90;p.max*=.85;p.hp=Math.min(p.hp,p.max);}},
 37:{name:"Осколок бездны",symbol:"◈",color:"#a995dd",bonus:"+18% урона",curse:"+12% перезарядки дополнительного оружия",apply(){p.damage*=1.18;p.curseCooldown=(p.curseCooldown||1)*1.12;}},
 38:{name:"Слеза ока",symbol:"☾",color:"#c4a4ff",bonus:"+10 п.п. критического шанса (до 80%)",curse:"−20% радиуса сбора",apply(){p.crit=Math.max(p.crit,Math.min(.80,p.crit+.10));p.magnet*=.80;}},
 7:{name:"Кровь Морбиуса",symbol:"☾",color:"#f46690",bonus:"+2 п.п. вампиризма и +0,25 HP/с к лимиту лечения",curse:"−35% текущего шанса критического удара",apply(){p.leech+=.02;p.classLeechRecovery=(p.classLeechRecovery||0)+.25;p.crit*=.65;}}
});
const bossSouls=[],activeBossGifts=new Map();
let bossSoulId=0,pendingBossSoul=null;
const BOSS_GIFT_LIMIT=2;
function resetBossGifts(){bossSouls.length=0;activeBossGifts.clear();pendingBossSoul=null;}
function bossGiftCount(){let count=0;for(const n of activeBossGifts.values())count+=n;return count;}
function dropBossSoul(e){
 if(!e.big||e.finalGuardian||e.trialJudge||e.miniBoss||e.cursedSoulDropped||state!=="play")return;
 e.cursedSoulDropped=true;
 const type=e.morbiusBoss?7:(BossGiftDefinitions[e.type]?e.type:4);
 const def=BossGiftDefinitions[type];
 bossSouls.push({id:++bossSoulId,type,x:e.x,y:e.y,color:def.color,ready:time+.45});
}
GameEvents.on("enemy:death",dropBossSoul);
function updateBossSouls(){
 if(state!=="play"||morbiusFight||pendingBossSoul)return;
 const soul=bossSouls.find(s=>time>=s.ready&&dist(p,s)<28);
 if(!soul)return;
 const def=BossGiftDefinitions[soul.type],count=activeBossGifts.get(soul.type)||0;
 pendingBossSoul=soul;state="curse";release();soundtrack.pause();
 panel(`<div class="curse-card" style="--soul-color:${def.color}">
 <div class="curse-sigil">${def.symbol}</div><div class="eyebrow">ДУША ПОВЕРЖЕННОГО БОССА</div>
 <h2>${def.name}</h2><p>Дар и проклятие действуют только до конца этого забега.</p>
 <div class="curse-good"><b>БЛАГОСЛОВЕНИЕ</b><span>${def.bonus}</span></div>
 <div class="curse-bad"><b>ПРОКЛЯТИЕ</b><span>${def.curse}</span></div>
 <p>Получено таких даров: ${count}/${BOSS_GIFT_LIMIT}. ${count>=BOSS_GIFT_LIMIT?"Предел достигнут.":"Эффекты повторных даров складываются."}</p>
 <button class="full start" ${count>=BOSS_GIFT_LIMIT?"disabled":""} onclick="resolveBossGift(${soul.id},true)">ПРИНЯТЬ ДАР И ПРОКЛЯТИЕ</button>
 <button class="full" onclick="resolveBossGift(${soul.id},false)">ОТКАЗАТЬСЯ БЕЗ ПОСЛЕДСТВИЙ</button></div>`);
}
function resolveBossGift(id,accept){
 if(state!=="curse"||pendingBossSoul?.id!==id)return false;
 const soul=pendingBossSoul,def=BossGiftDefinitions[soul.type],count=activeBossGifts.get(soul.type)||0;
 if(accept&&count>=BOSS_GIFT_LIMIT)return false;
 // Consume first: a stale click or double tap can never grant a second effect.
 pendingBossSoul=null;const index=bossSouls.indexOf(soul);if(index>=0)bossSouls.splice(index,1);
 if(accept){def.apply();activeBossGifts.set(soul.type,count+1);toast("✧ ДАР ПРИНЯТ · "+def.name);}
 else toast("ДУША ОТПУЩЕНА");
 resume();return true;
}
function bossGiftArsenal(){
 if(!activeBossGifts.size)return "";
 return '<div class="pause-build-section">ПРОКЛЯТЫЕ ДАРЫ</div>'+Array.from(activeBossGifts,([type,n])=>{
  const d=BossGiftDefinitions[type];return `<div class="pause-build-card" style="border-color:${d.color}"><b>${d.symbol} ${d.name} ×${n}</b><small style="color:#a7d6a0">${d.bonus}</small><small style="color:#f39493">${d.curse}</small></div>`;
 }).join("");
}
