// GRIMBORN | rare run-local encounters. One 3% roll at start, never per frame.
const RANDOM_ENCOUNTER_CHANCE=.03;
const RandomEncounterDefs=Object.freeze([
 {id:"refugees",name:"Лагерь беженцев",icon:"⚑",color:"#c8ae77",art:"camp",mode:"defend",duration:52,count:20,hp:145,desc:"Отрази несколько волн с разных сторон. Враги ломятся к беженцам. Береги здоровье лагеря.",reward:"45 золота и 25 XP",gold:45,xp:25},
 {id:"knight",name:"Раненый рыцарь",icon:"⛨",color:"#9eb1c8",art:"knight",mode:"defend",duration:40,count:12,hp:88,desc:"Отбей нападение на раненого рыцаря.",reward:"35 золота и −25% входящего урона на 90 с",gold:35,perk:"armor"},
 {id:"child",name:"Заблудший ребёнок",icon:"✦",color:"#d4b68f",art:"child",mode:"escort",duration:52,count:14,hp:92,desc:"Держись рядом, пока ребёнок идёт к укрытию. Отбивай атакующих.",reward:"45 золота и 25 XP",gold:45,xp:25},
 {id:"chapel",name:"Осада часовни",icon:"†",color:"#e6c997",art:"chapel",mode:"siege",duration:30,count:24,hp:145,desc:"Удержи двери часовни 30 секунд. Нападающие постоянно прибывают.",reward:"60 золота и +1 уровень выбранного случайного оружия (или +20% урона, если всё максимально)",gold:60,perk:"weapon"},
 {id:"merchant",name:"Проклятый купец",icon:"⚖",color:"#c492bd",art:"merchant",mode:"choice",desc:"Купец отдаст случайное благословение за 3 золота.",reward:"Случайное благословение на 90 с и 25 золота",gold:25,perk:"blessing",cost:3},
 {id:"prisoner",name:"Пленный некромант",icon:"⛓",color:"#a698ce",art:"prisoner",mode:"choice",desc:"Снять оковы или уничтожить пленника? Он явно знает запретные тайны.",reward:"Освободить: +20% опыта на 120 с и 30 золота. Изгнать: 45 золота после победы над духами.",gold:30,perk:"wisdom"},
 {id:"wagon",name:"Горящий обоз",icon:"✺",color:"#f39055",art:"wagon",mode:"collect",duration:30,count:12,desc:"Собери три ящика припасов до того, как пламя поглотит обоз. Удерживайся у каждого ящика 1,3 с.",reward:"45 золота и +25 к максимуму HP с восстановлением 25 HP",gold:45,perk:"health"},
 {id:"altar",name:"Чёрный алтарь",icon:"◈",color:"#b681d9",art:"altar",mode:"choice",desc:"Отдай 20% максимума HP (останется не менее 1 HP), чтобы получить силу.",reward:"35 золота и +35% урона на 120 с",gold:35,perk:"fury"},
 {id:"smith",name:"Странствующий кузнец",icon:"⚒",color:"#e3a771",art:"smith",mode:"choice",desc:"Кузнец предлагает закалить твоё оружие в огне.",reward:"25 золота и случайное улучшение основного оружия до конца забега",gold:25,perk:"forge"},
 {id:"hunt",name:"Охота на чудовище",icon:"☠",color:"#d97c69",art:"tracks",mode:"hunt",duration:65,count:7,desc:"Победи элитное чудовище и его свиту. Уклоняйся от отмеченных атак.",reward:"60 золота и 35 XP",gold:60,xp:35},
 {id:"grave",name:"Могила без имени",icon:"♰",color:"#adc4bd",art:"grave",mode:"choice",desc:"Прикоснись к надгробию: духи могут напасть, а могут благословить тебя.",reward:"30 золота и благословение на 90 с, после изгнания духов — дополнительно 20 XP",gold:30,perk:"blessing"},
 {id:"rain",name:"Кровавый дождь",icon:"✥",color:"#c75566",art:"rain",mode:"rain",duration:45,count:34,desc:"Переживи 45 секунд. Усиленные мобы атакуют волнами; кровавые удары отмечаются красными кругами. Уходи из них!",reward:"55 золота и 40 XP сверху",gold:55,xp:40},
 {id:"seal",name:"Разорванная печать",icon:"✧",color:"#8cbbdc",art:"seal",mode:"collect",duration:38,count:16,desc:"Закрой три руны под натиском тварей: удерживайся возле каждой 1,3 с.",reward:"45 золота и +20% урона на 90 с",gold:45,perk:"furySmall"},
 {id:"eater",name:"Пожиратель душ",icon:"◇",color:"#6bd2c8",art:"soul",mode:"eater",duration:55,count:6,desc:"Существо крадёт кристаллы опыта. Убей пожирателя и его охрану, верни добычу.",reward:"45 золота, украденный XP и ещё 30 XP",gold:45,xp:30},
 {id:"saint",name:"Ложная святая",icon:"☩",color:"#d1ae80",art:"saint",mode:"hunt",duration:65,count:8,desc:"Прими помощь святой. Её личина спадёт: сразись с мини-боссом и его культистами.",reward:"60 золота и случайное усиление оружия",gold:60,perk:"weapon"},
 {id:"relic",name:"Проклятая реликвия",icon:"◆",color:"#b99ae1",art:"relic",mode:"choice",desc:"Взять проклятую реликвию? Эффект известен заранее.",reward:"35 золота, +30% урона и +12% входящего урона до конца забега",gold:35,perk:"relic"},
 {id:"well",name:"Колодец забвения",icon:"◎",color:"#82a9c5",art:"well",mode:"choice",desc:"Обменяй один ранг выбранной пассивки на случайную другую. Эволюции не будут разрушены.",reward:"25 золота и новый ранг пассивки; если нечего обменивать — бесплатное усиление",gold:25,perk:"well"},
 {id:"fire",name:"Последний костёр",icon:"♨",color:"#efad68",art:"fire",mode:"rest",duration:15,count:0,desc:"Останься у костра 15 секунд. В круге ты защищён и постепенно лечишься.",reward:"25 золота, +15% максимума HP к окончанию отдыха и восстановление",gold:25,perk:"rest"},
 {id:"caravan",name:"Караван мертвецов",icon:"▣",color:"#b39871",art:"caravan",mode:"caravan",duration:52,count:14,desc:"Перехвати движущийся караван, уничтожь охрану и коснись сундука.",reward:"60 золота и 30 XP",gold:60,xp:30},
 {id:"dungeon",name:"Зов подземелья",icon:"◉",color:"#c085e2",art:"portal",mode:"arena",duration:72,count:18,desc:"Войди через портал в замкнутую арену и уничтожь три волны врагов, входящих с разных сторон.",reward:"70 золота и случайное усиление оружия",gold:70,perk:"weapon"}
].map(Object.freeze));
let randomEncounter=null, encounterPlan=null, encounterSerial=0, encounterBuffs=[], encounterFlight=null;
// Solo adapter boundary: the future authoritative host provides the same
// participant snapshot/target contract, party size and applies damage/rewards.
// The current client has one local hero; this does not implement networking.
function encounterParticipants(){return [{id:"solo",x:p.x,y:p.y,maxHp:p.max,alive:p.hp>0}];}
function encounterProfile(e,baseCount=e.def.count??0){return EncounterRules.profile({mode:e.mode??e.def.mode,id:e.def.id,baseCount,difficulty:level,partySize:encounterParticipants().filter(q=>q.alive).length});}
function encounterRandom(){
 const a=new Uint32Array(1);
 if(globalThis.crypto?.getRandomValues){globalThis.crypto.getRandomValues(a);return a[0]/4294967296;}
 return Math.random();
}
// Preserve the original twenty choices on the first three lands; later
// chapters have thematic pools, still one 3% chance over the entire run.
const LateEncounterPools=Object.freeze({
 3:Object.freeze([0,2,4,7,9,10,12,13,16,17]),
 4:Object.freeze([0,1,6,8,9,12,17,18]),
 5:Object.freeze([3,5,7,10,12,13,14,15,19]),
 6:Object.freeze([5,7,10,12,13,15,16,18,19]),
 7:Object.freeze([7,9,12,13,15,16,17,19])
});
function rollEncounterPlan(rng=encounterRandom,area=map){
 if(rng()>=RANDOM_ENCOUNTER_CHANCE)return null;
 const pool=LateEncounterPools[area],count=pool?.length||RandomEncounterDefs.length;
 const pick=Math.min(count-1,Math.floor(rng()*count));
 return {index:pool?pool[pick]:pick,at:75+Math.floor(rng()*1320)};
}
function resetRandomEncounter(){randomEncounter=null;encounterFlight=null;encounterBuffs=[];encounterPlan=rollEncounterPlan();}
function encounterActive(){return randomEncounter?.phase==="active";}
function encounterModifier(type){let n=1;for(const b of encounterBuffs){if(b.type===type&&time<b.until)n*=b.factor;}return n;}
function encounterBuff(type,factor,seconds,label){encounterBuffs.push({type,factor,until:time+seconds,label});}
function encounterPick(list){return list[Math.floor(encounterRandom()*list.length)];}
function placeRandomEncounter(index,x,y){
 const def=RandomEncounterDefs[index];if(!def)return false;
 const pos=LocationGeometry.clearing(map,x,y,def.mode==="arena"?155:def.mode==="collect"?115:40);x=pos.x;y=pos.y;
 randomEncounter={id:++encounterSerial,index,def,x,y,phase:"waiting",born:time,near:false,targets:[],points:[],hp:def.hp||100,maxHp:def.hp||100,spawned:0,defeated:0,stolen:0,hazards:[],hazardSerial:0};
 encounterPlan=null;return true;
}
function forceRandomEncounter(index){return placeRandomEncounter(index,p.x+58,p.y);}
function encounterEventMarker(){const e=randomEncounter;if(e?.phase==="active"&&e.cargo){const dest=e.cargo.carried?e.cargo.stash:e.points.filter(q=>!q.done).reduce((a,q)=>!a||dist(p,q)<dist(p,a)?q:a,null);if(dest)return {x:dest.x,y:dest.y,color:e.def.color,symbol:"?",name:e.cargo.carried?"Укрытие для припасов":"Ящик припасов",track:true};}return e&&["waiting","active","offer"].includes(e.phase)?{x:e.x,y:e.y,color:e.def.color,symbol:"?",name:e.def.name,track:true}:null;}
// Refugee evacuation is an optional alternative to the existing defense.
// A straight, genuinely traversable lane must support both civilians, the
// destination shelter, and the player's ordinary collision radius. No RNG,
// no path teleport, no save mutation; absent route means original defense.
function refugeeShelter(e){
 if(e.def.id!=="refugees"||window.CampaignCoop?.active||LocationGeometry.blocked(map,e.x,e.y,34))return null;
 const lengths=[240,210,180];
 for(const length of lengths)for(let i=0;i<16;i++){
  const a=i*Math.PI/8,ux=Math.cos(a),uy=Math.sin(a),dest={x:e.x+ux*length,y:e.y+uy*length};
  if(LocationGeometry.blocked(map,dest.x,dest.y,34)||LocationGeometry.firstBlock(map,e.x,e.y,dest.x-e.x,dest.y-e.y,34))continue;
  return {shelter:dest,ux,uy};
 }
 return null;
}
function advanceRefugees(e,dt){
 const lane=e.evacuation,s=lane.shelter,n=dist(e,s),x=e.x,y=e.y;
 if(n>1&&dist(p,e)<76&&!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0)){
  const step=Math.min(n,27*dt),dx=(s.x-e.x)/n*step,dy=(s.y-e.y)/n*step;
  if(!LocationGeometry.blocked(map,e.x,e.y,34)&&!LocationGeometry.firstBlock(map,e.x,e.y,dx,dy,34))LocationGeometry.move(map,e,dx,dy,34);
 }
 encounterVisualTravel(e,x,y);
}
function refugeesComplete(e){
 return e?.evacuation&&state==="play"&&p.hp>0&&time<=e.deadline+1e-6&&e.spawned===e.count&&e.defeated===e.count&&e.targets.length===e.count&&e.targets.every(m=>m.dead&&m.encounterId===e.id&&m.killOwnerId==="solo")&&dist(e,e.evacuation.shelter)<=1&&dist(p,e)<76&&!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0);
}
// An ordinary-run choice for the existing moving caravan, not a second event.
// A player can stop it early only by staying close and avoiding real hits
// while it is moving. A legally clear lane is required to offer the choice.
const CARAVAN_INTERCEPT=Object.freeze({travel:64,hold:2.2,reach:29,minLane:150});
function caravanInterceptLane(e){
 if(e.def.id!=="caravan"||window.CampaignCoop?.active||p.challenge||Expedition.active())return null;
 const dest=LocationGeometry.free(map,e.x+170,e.y+65,16);
 if(dist(e,dest)<CARAVAN_INTERCEPT.minLane||dist(e,dest)>240||LocationGeometry.blocked(map,e.x,e.y,32)||LocationGeometry.blocked(map,dest.x,dest.y,32)||LocationGeometry.firstBlock(map,e.x,e.y,dest.x-e.x,dest.y-e.y,32))return null;
 return dest;
}
function caravanInterceptUpdate(e,dt){
 const q=e.intercept;
 if(!q||q.stopped)return;
 if(dist(e,e.destination)<=3){finishRandomEncounter(false);return;}
 if(dist(e,e.origin)<CARAVAN_INTERCEPT.travel||dist(p,e)>=CARAVAN_INTERCEPT.reach||LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0))q.hold=0;
 else q.hold+=dt;
 if(q.hold+1e-8>=CARAVAN_INTERCEPT.hold){q.hold=CARAVAN_INTERCEPT.hold;q.stopped=true;e.visualMoving=false;toast("ОБОЗ ОСТАНОВЛЕН · ОДОЛЕЙ ОХРАНУ");soundtrack.playSfx("dawnWard",false);}
}
function caravanInterceptComplete(e){
 return e?.intercept?.stopped&&state==="play"&&p.hp>0&&time<=e.deadline+1e-6&&dist(p,e)<35&&!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0)&&e.spawned===e.count&&e.defeated===e.count&&e.targets.length===e.count&&e.targets.every(m=>m.dead&&m.encounterId===e.id&&m.killOwnerId==="solo");
}
GameEvents.on("player:hurt",v=>{const e=randomEncounter;if(e?.phase==="active"&&e.intercept&&!e.intercept.stopped&&v.ownerId==="solo"&&v.appliedDamage>0)e.intercept.hold=0;});
// The chapel still offers its original timed defense. In ordinary solo,
// an aggressive sortie draws the existing raiders toward the player instead
// of the doors, at a faster cadence. The goal is the full native wave roster,
// not merely staying alive for the clock. Only a clear retreat lane permits it.
function chapelSortieAllowed(e){
 if(e.def.id!=="chapel"||window.CampaignCoop?.active||p.challenge||Expedition.active()||LocationGeometry.blocked(map,e.x,e.y,22))return false;
 for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=Math.cos(a)*62,dy=Math.sin(a)*62;
  if(!LocationGeometry.blocked(map,e.x+dx,e.y+dy,12)&&!LocationGeometry.firstBlock(map,e.x,e.y,dx,dy,12))return true;
 }
 return false;
}
function chapelSortieComplete(e){
 return e?.sortie===true&&state==="play"&&p.hp>0&&e.hp>0&&time<=e.deadline+1e-6&&dist(p,e)<45&&!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0)&&e.spawned===e.count&&e.defeated===e.count&&e.targets.length===e.count&&e.targets.every(m=>m.dead&&m.encounterId===e.id&&m.killOwnerId==="solo");
}
// A different way to save the same three crates: move each one to a real
// clear shelter, instead of holding still beside it. Only a clear, compact
// geometry plan is offered. A genuine accepted hit drops the carried crate.
function wagonPoints(e,profile){return Array.from({length:3},(_,i)=>{const a=i*Math.PI*2/3-.5;return {...LocationGeometry.free(map,e.x+Math.cos(a)*profile.collectRadius,e.y+Math.sin(a)*profile.collectRadius,15),done:false,hold:0};});}
function wagonShelter(e){
 if(e.def.id!=="wagon"||window.CampaignCoop?.active||p.challenge||Expedition.active()||LocationGeometry.blocked(map,e.x,e.y,12))return null;
 const points=wagonPoints(e,encounterProfile(e));
 if(points.some(q=>LocationGeometry.blocked(map,q.x,q.y,15))||points.some((q,i)=>points.some((t,j)=>i!==j&&dist(q,t)<44)))return null;
 for(const length of [60,72])for(let i=0;i<16;i++){
  const a=i*Math.PI/8,stash={x:e.x+Math.cos(a)*length,y:e.y+Math.sin(a)*length};
  if(LocationGeometry.blocked(map,stash.x,stash.y,20)||points.some(q=>dist(q,stash)<42||dist(q,stash)>175||LocationGeometry.firstBlock(map,q.x,q.y,stash.x-q.x,stash.y-q.y,12)))continue;
  if(LocationGeometry.firstBlock(map,e.x,e.y,stash.x-e.x,stash.y-e.y,12))continue;
  return stash;
 }
 return null;
}
function wagonReach(q,r){return dist(p,q)<r&&!LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,0);}
function wagonCarryUpdate(e){
 const c=e.cargo;
 if(c.carried){if(wagonReach(c.stash,23)){const q=c.carried;q.done=true;c.carried=null;toast("ПРИПАСЫ В УКРЫТИИ · "+e.points.filter(q=>q.done).length+"/3");}}
 else {const q=e.points.find(q=>!q.done&&time>=(q.pickupAt||0)&&wagonReach(q,19));if(q){c.carried=q;toast("ЯЩИК В РУКАХ · В УКРЫТИЕ");}}
}
function wagonCarryComplete(e){return e?.cargo&&!e.cargo.carried&&state==="play"&&p.hp>0&&time<=e.deadline+1e-6&&e.points.length===3&&e.points.every(q=>q.done)&&wagonReach(e.cargo.stash,23);}
GameEvents.on("player:hurt",v=>{const e=randomEncounter,c=e?.cargo;if(e?.phase!=="active"||!c?.carried||v.ownerId!=="solo"||v.appliedDamage<=0)return;const q=c.carried;q.x=p.x;q.y=p.y;q.pickupAt=time+.65;c.carried=null;toast("ЯЩИК ВЫПАЛ · ПОДБЕРИ ЕГО");});
// A black altar can demand blood immediately, or let a solo hero try the
// existing curse-strike pattern. No new loot/XP or enemy wave. The alternative
// takes time and accepted incoming damage forfeits the blessing. Offer only
// when a real traversable escape lane fits around the authored altar.
const ALTAR_TRIAL=Object.freeze({radius:120,reach:26,strikes:3,duration:15,first:.8,gap:3.0});
function altarTrialAllowed(e){
 if(e.def.id!=="altar"||window.CampaignCoop?.active||p.challenge||Expedition.active()||p.hp<=p.max*.20||LocationGeometry.blocked(map,e.x,e.y,12)||LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0))return false;
 for(let i=0;i<8;i++){const a=i*Math.PI/8,dx=Math.cos(a)*58,dy=Math.sin(a)*58;
  if([-1,1].every(k=>!LocationGeometry.blocked(map,e.x+k*dx,e.y+k*dy,12)&&!LocationGeometry.firstBlock(map,e.x,e.y,k*dx,k*dy,12)))return true;
 }
 return false;
}
function altarTrialComplete(e){
 return e?.altarTrial&&e.altarTrial.resolved===ALTAR_TRIAL.strikes&&!e.altarTrial.hurt&&state==="play"&&p.hp>0&&time<=e.deadline+1e-6&&dist(p,e)<ALTAR_TRIAL.reach&&!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0);
}
GameEvents.on("player:hurt",v=>{const e=randomEncounter;if(e?.phase==="active"&&e.altarTrial&&v.ownerId==="solo"&&v.appliedDamage>0)e.altarTrial.hurt=true;});
function encounterOffer(e){
 if(state!=="play"||e.phase!=="waiting")return;
 e.phase="offer";state="encounter";release();soundtrack.pause();
 let options='<button class="full start" onclick="resolveRandomEncounter('+e.id+',&quot;accept&quot;)">ПРИНЯТЬ ИСПЫТАНИЕ</button>';
 if(e.def.id==="refugees"&&refugeeShelter(e))options='<button class="full start" onclick="resolveRandomEncounter('+e.id+',&quot;accept&quot;)">ОБОРОНЯТЬ ЛАГЕРЬ<small>Остановить все волны у костра</small></button><button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;evacuate&quot;)">ВЫВЕСТИ БЕЖЕНЦЕВ<small>Веди людей к укрытию, не отрываясь; отбей те же волны</small></button>';
 if(e.def.id==="caravan"&&caravanInterceptLane(e))options='<button class="full start" onclick="resolveRandomEncounter('+e.id+',&quot;accept&quot;)">ПРЕСЛЕДОВАТЬ ОБОЗ<small>Сразись с охраной на ходу, забери сундук</small></button><button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;intercept&quot;)">ОСТАНОВИТЬ ОБОЗ<small>Дождись движения, держись вплотную 2,2 с без полученного урона; не дай повозке дойти до конца пути. Те же волны и награда.</small></button>';
 if(chapelSortieAllowed(e))options='<button class="full start" onclick="resolveRandomEncounter('+e.id+',&quot;accept&quot;)">ОБОРОНЯТЬ ЧАСОВНЮ<small>Выдержи 30 секунд у дверей</small></button><button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;sortie&quot;)">ПРОРВАТЬ ОСАДУ<small>Отвлеки врагов на себя. Волны придут раньше; уничтожь всех и вернись к дверям до конца 30 секунд. Награда прежняя.</small></button>';
 if(wagonShelter(e))options='<button class="full start" onclick="resolveRandomEncounter('+e.id+',&quot;accept&quot;)">СОБРАТЬ ПРИПАСЫ<small>Оставайся у каждого ящика 1,3 с</small></button><button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;carry&quot;)">ВЫНЕСТИ ЯЩИКИ<small>Подхватывай на ходу по одному, отнеси в укрытие. Полученный урон выбивает ящик. Те же 30 секунд и награда.</small></button>';
 const testAltar=altarTrialAllowed(e);
 if(testAltar)options='<button class="full start" onclick="resolveRandomEncounter('+e.id+',&quot;accept&quot;)">ОТДАТЬ КРОВЬ<small>20% максимума HP · благословение немедленно</small></button><button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;altarTrial&quot;)">ИСПЫТАТЬ АЛТАРЬ<small>Увернись от трёх проклятий, не получив урон. Останься у алтаря (120 м), затем подойди к нему. 15 секунд, без жертвы HP, та же награда.</small></button>';
 if(e.def.id==="prisoner")options='<button class="full start" onclick="resolveRandomEncounter('+e.id+',&quot;free&quot;)">ОСВОБОДИТЬ</button><button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;banish&quot;)">ИЗГНАТЬ</button>';
 if(e.def.id==="merchant"&&gold<3)options='<p>Недостаточно золота: нужно 3.</p><button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;later&quot;)">ВЕРНУТЬСЯ ПОЗЖЕ</button>';
 if(e.def.id==="altar"&&p.hp<=p.max*.20)options='<p>Недостаточно здоровья для жертвы.</p><button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;later&quot;)">ВЕРНУТЬСЯ ПОЗЖЕ</button>';
 if(e.def.id==="well"){
  const choices=encounterWellChoices();
  if(choices.length)options=choices.map(d=>'<button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;well:'+d.id+'&quot;)">ОБМЕНЯТЬ: '+d.name+'</button>').join("");
 }
 const preview=encounterProfile(e),threat=preview.count>0?'<p class="gold">Угроза: до '+preview.count+' нападающих · '+e.def.duration+' с</p>':"";
 panel('<div class="curse-card" style="--soul-color:'+e.def.color+'"><div class="curse-sigil">'+e.def.icon+'</div><div class="eyebrow">РЕДКОЕ СОБЫТИЕ</div><h2>'+e.def.name+'</h2><p>'+(testAltar?"Сила алтаря требует платы. Отдай кровь сейчас или выдержи испытание без полученного урона.":e.def.desc)+'</p>'+threat+'<div class="curse-good"><b>НАГРАДА</b><span>'+e.def.reward.replace(/(\d+) золота/g,(_,n)=>Economy.format(Economy.amount(Number(n)))+' золота')+'</span></div>'+options+'<button class="full" onclick="resolveRandomEncounter('+e.id+',&quot;decline&quot;)">ПРОЙТИ МИМО</button></div>');
}
function encounterWellChoices(){
 const d=runPassiveDefinitions;
 return d.filter(o=>p[o.id]>0&&!Object.values(weaponSynergies).some(s=>s.passive===o.id&&p[s.flag]&&p[o.id]<=s.rank)&&d.some(t=>t.id!==o.id&&p[t.id]<t.max));
}
function encounterUpgradeWeapon(){
 if(challengeSolo()){p.damage*=1.20;return "+20% урона основного оружия";}
 const builtins=[["fire",5],["bolt",6],["blades",7],["spear",5],["poison",5],["ice",5],["gust",5],["dragon",5]];
 if(!isMeleeHero(hero))builtins.push(["multi",6]);
 for(const [id,d] of weaponDefinitions)if(!builtins.some(a=>a[0]===id))builtins.push([id,d.maxLevel??5]);
 const pool=builtins.filter(([id,max])=>(p[id]||0)<max),owned=pool.filter(([id])=>p[id]>0);
 if(!pool.length){p.damage*=1.20;return "Урон +20%";}
 const [id]=encounterPick(owned.length?owned:pool);p[id]=(p[id]||0)+1;
 const opt=getRunUpgradeOptions().find(o=>o[4]?.id===id);
 return (opt?.[0]||({fire:"Пламя",bolt:"Молния",blades:"Клинки",multi:"Мультивыстрел",spear:"Копьё",poison:"Яд",ice:"Лёд",gust:"Ветер",dragon:"Дракон"}[id])||weaponDefinitions.get(id)?.upgrade?.name||id)+" +1 ур.";
}
function encounterBlessing(){const a=encounterPick([["damage",1.25,"Урон +25%"],["incoming",.75,"Входящий урон −25%"],["xp",1.30,"Опыт +30%"]]);encounterBuff(a[0],a[1],90,a[2]);return a[2]+" · 90 с";}
function randomEncounterReward(e){
 if(e.rewarded)return false;e.rewarded=true;
 const def=e.def;let bonus="",amount=e.goldOverride??def.gold,extraXP=(def.xp||0)+(e.extraXP||0)+e.stolen;
 amount=Economy.grant(amount); p.xp+=extraXP;
 switch(e.perkOverride??def.perk){
  case "armor":encounterBuff("incoming",.75,90,"Доспех рыцаря");bonus="Броня · 90 с";break;
  case "blessing":bonus=encounterBlessing();break;
  case "wisdom":encounterBuff("xp",1.20,120,"Знание некроманта");bonus="+20% XP · 120 с";break;
  case "health":p.max+=25;p.hp=Math.min(p.max,p.hp+25);bonus="+25 максимум HP";break;
  case "fury":encounterBuff("damage",1.35,120,"Чёрная сила");bonus="+35% урона · 120 с";break;
  case "furySmall":encounterBuff("damage",1.20,90,"Сила печати");bonus="+20% урона · 90 с";break;
  case "forge":{const a=encounterPick([["Урон +18%",()=>p.damage*=1.18],["Атака быстрее на 12%",()=>p.rate*=.88],["Критический урон +0.3×",()=>p.critPower+=.3]]);a[1]();bonus=a[0];break;}
  case "weapon":bonus=encounterUpgradeWeapon();break;
  case "relic":p.damage*=1.30;p.curseIncoming=(p.curseIncoming||1)*1.12;bonus="+30% урона, +12% входящего";break;
  case "well":{const from=runPassiveDefinitions.find(d=>d.id===e.swap);const pool=runPassiveDefinitions.filter(d=>d.id!==from?.id&&p[d.id]<d.max);if(pool.length){const to=encounterPick(pool);if(from)p[from.id]--;p[to.id]++;bonus=to.name+" +1 ур.";}else{p.damage*=1.10;bonus="Урон +10%";}break;}
  case "rest":p.max*=1.15;p.hp=Math.min(p.max,p.hp+p.max*.15);bonus="+15% максимум HP";break;
 }
 return {amount,extraXP,bonus};
}
function finishRandomEncounter(success){
 const e=randomEncounter;if(!e||!["active","offer"].includes(e.phase)||success&&(e.evacuation&&!refugeesComplete(e)||e.intercept&&!caravanInterceptComplete(e)||e.sortie&&!chapelSortieComplete(e)||e.cargo&&!wagonCarryComplete(e)||e.altarTrial&&!altarTrialComplete(e)))return false;
 e.phase=success?"done":"failed";e.ended=time;
 for(const mob of e.targets)if(!mob.dead)retireEnemy(mob);
 if(!success){if(e.stolen>0){gems.push({x:e.x,y:e.y,value:e.stolen});e.stolen=0;}toast(e.altarTrial?.reason?"АЛТАРЬ НЕ ПРИНЯЛ · "+e.altarTrial.reason:"СОБЫТИЕ НЕ ПРОЙДЕНО · "+e.def.name);return false;}
 const r=randomEncounterReward(e);e.result=r;
 if(["camp","knight","child","merchant","prisoner","smith","saint"].includes(e.def.art))encounterFlight={x:e.x,y:e.y,art:e.def.art,color:e.def.color,until:time+3,born:time,visualTravel:0,visualMoving:false,visualFace:1};
 particle(e.x,e.y,e.def.color,20);soundtrack.playSfx("dawnWard",false);
 toast("✦ "+e.def.name+" · +"+r.amount+" золота"+(r.extraXP?" · +"+r.extraXP+" XP":"")+(r.bonus?" · "+r.bonus:""));
 return true;
}
function resolveRandomEncounter(id,answer){
 const e=randomEncounter;if(state!=="encounter"||e?.id!==id||e.phase!=="offer")return false;
 const def=e.def,evacuation=answer==="evacuate"&&def.id==="refugees"?refugeeShelter(e):null,intercept=answer==="intercept"&&def.id==="caravan"?caravanInterceptLane(e):null,sortie=answer==="sortie"&&chapelSortieAllowed(e),stash=answer==="carry"?wagonShelter(e):null,altarTrial=answer==="altarTrial"&&altarTrialAllowed(e);
 if(answer==="later"){e.phase="waiting";e.retryAt=time+5;resume();return true;}
 if(answer==="decline"){e.phase="declined";toast("ВСТРЕЧА ОСТАВЛЕНА");resume();return true;}
 if(def.id==="merchant"&&gold<3||def.id==="altar"&&p.hp<=p.max*.20)return false;
 if(def.id==="prisoner"&&!["free","banish"].includes(answer))return false;
 if(def.id==="well"){
  const choices=encounterWellChoices();
  if(choices.length&&!choices.some(d=>answer==="well:"+d.id))return false;
  e.swap=answer.startsWith("well:")?answer.slice(5):null;
 }else if(def.id!=="prisoner"&&answer!=="accept"&&!evacuation&&!intercept&&!sortie&&!stash&&!altarTrial)return false;
 e.phase="active";e.start=time;e.deadline=time+(def.duration||50);e.spawnAt=time;e.origin={x:e.x,y:e.y};e.mode=def.mode;
 if(evacuation)e.evacuation=evacuation;
 if(sortie)e.sortie=true;
 if(stash)e.cargo={stash,carried:null};
 if(def.id==="merchant")gold-=3;
 if(def.id==="altar"&&!altarTrial){const hpBeforeCost=p.hp;p.hp=Math.max(1,p.hp-p.max*.20);GameEvents.emit("player:hp-cost",{ownerId:"solo",hero,kind:"altar",appliedDamage:Math.max(0,hpBeforeCost-p.hp),hpAfter:p.hp,maxHp:p.max});}
 if(def.id==="prisoner"&&answer==="banish"){e.mode="hunt";e.count=10;e.goldOverride=45;e.perkOverride="none";}
 if(def.id==="grave"&&encounterRandom()<.50){e.mode="hunt";e.count=12;e.extraXP=20;}
 if(def.id==="well"&&e.swap&&!encounterWellChoices().some(d=>d.id===e.swap)){e.phase="offer";return false;}
 if(altarTrial){
  e.altarTrial={issued:0,resolved:0,hurt:false};e.deadline=time+ALTAR_TRIAL.duration;e.profile=encounterProfile(e,0);e.count=e.profile.count;e.nextHazard=time+ALTAR_TRIAL.first;
  resume();return true;
 }
 if(e.mode==="choice"){finishRandomEncounter(true);resume();return true;}
 e.profile=encounterProfile(e,e.count??def.count??0);e.count=e.profile.count;
 e.maxHp*=e.profile.objectiveHP;e.hp=e.maxHp;e.nextHazard=time+2.2;
 if(e.mode==="rain")e.spawnAt=time+.25;
 if(e.cargo)e.points=wagonPoints(e,e.profile);
 else if(["collect"].includes(e.mode))for(let i=0;i<3;i++){const a=i*Math.PI*2/3-.5;e.points.push({...LocationGeometry.free(map,e.x+Math.cos(a)*e.profile.collectRadius,e.y+Math.sin(a)*e.profile.collectRadius,15),done:false,hold:0});}
 if(e.mode==="escort"){e.destination=LocationGeometry.free(map,e.x+210,e.y-110,16);}
 if(e.mode==="caravan"){e.destination=intercept||LocationGeometry.free(map,e.x+170,e.y+65,16);if(intercept)e.intercept={hold:0,stopped:false};}
 if(e.mode==="arena"){p.x=e.x;p.y=e.y;e.arenaRadius=132;clearProjectiles();}
 resume();return true;
}
function spawnEncounterMob(e,type,elite=false){
 if(enemies.length>=150||e.targets.filter(m=>!m.dead).length>=e.profile.maxActive)return false;
 const def=EnemyTypes.get(type),values=def.stats(time),bp=balanceProfile(),a=(e.spawned+1)*2.399963;
 const origin=e.mode==="hunt"?{x:e.x+62,y:e.y-28}:e;
 const radius=elite?38:e.mode==="arena"?106:86+(e.spawned%3)*16;
 const hp=values[0]*diff[level][1]*(1+time/bp.hpClock)*mapThreat()*(elite?e.profile.eliteHp:e.profile.mobHp);
 const mob={x:origin.x+Math.cos(a)*radius,y:origin.y+Math.sin(a)*radius,hp,max:hp,type,speed:enemyMovementSpeed(type,false,values),damage:values[2]*diff[level][2]*bp.damageStart*(elite?e.profile.eliteDamage:e.profile.mobDamage),hit:0,bladeCD:0,dead:false,big:false,attack:0,warn:0,attackAnim:0,shootCD:1.6,shootWarn:0,immortalBy:null,shieldFlash:0,flankLane:(mobFlankSerial++)%8,encounterId:e.id,encounterElite:elite,encounterXp:e.mode==="rain"?2:1,encounterRaid:e.spawned%3!==2};
 Object.assign(mob,LocationGeometry.free(map,mob.x,mob.y,11));def.init?.(mob,{big:false,time,level,map});enemies.push(mob);e.targets.push(mob);e.spawned++;GameEvents.emit("enemy:spawn",mob);return true;
}
function encounterSpawnType(e){
 const special=e.def.id==="hunt"||e.def.id==="saint"||e.def.id==="eater";
 if(map>=3&&map<=7){
  const first=21+(map-3)*4;
  // No support invulnerability/stacking inside a timed encounter wave.
  return {type:first+(special&&e.spawned===0?2:(e.spawned+e.index)%3),elite:special&&e.spawned===0};
 }
 // The local chapter's creatures answer the same rare events. Forest
 // retains its exact original pool; no cross-chapter models, support
 // invulnerability or extra healer/censer actors in a timed event.
 if(map===1||map===2){
  const local=map===1?[8,9,13,16]:[10,11,43,44],elite=map===1?[16,8,13]:[44,10,11];
  if(special&&e.spawned===0)return {type:elite[e.def.id==="eater"?0:e.def.id==="saint"?1:2],elite:true};
  if(e.def.id==="grave"||e.def.id==="prisoner")return {type:local[3],elite:false};
  return {type:local[(e.spawned+e.index)%local.length],elite:false};
 }
 if(special&&e.spawned===0)return {type:e.def.id==="eater"?1:e.def.id==="saint"?3:2,elite:true};
 if(e.def.id==="grave"||e.def.id==="prisoner")return {type:1,elite:false};
 // A mix of fast ghosts, resilient knights and ordinary melee. No ranged
 // ball, no speed multiplier, no extra guardians locking the whole wave.
 return {type:(e.spawned+e.index)%4,elite:false};
}
function spawnEncounterWave(e,total){
 const amount=e.mode==="arena"?e.profile.arenaWave:e.profile.waveSize;
 for(let j=0;j<amount&&e.spawned<total;j++){const spec=encounterSpawnType(e);if(!spawnEncounterMob(e,spec.type,spec.elite))break;}
}
function updateEncounterHazards(e){
 if(e.mode!=="rain"&&!e.altarTrial)return;
 // A warning is fixed in world coordinates after creation, so the hero
 // can walk or dash out. Damage uses actual hit position and normal i-frames.
 if(time>=e.nextHazard&&time+e.profile.rainWarning<e.deadline&&(!e.altarTrial||e.altarTrial.issued<ALTAR_TRIAL.strikes)){
  for(const q of EncounterRules.hazardTargets(encounterParticipants())){
   e.hazards.push({id:++e.hazardSerial,target:q.id,x:q.x,y:q.y,radius:e.profile.rainRadius,warnAt:time,strikeAt:time+e.profile.rainWarning,endAt:time+e.profile.rainWarning+.30,damage:Math.max(12,q.maxHp*e.profile.rainDamage),hit:false});
  }
  if(e.altarTrial)e.altarTrial.issued++;e.nextHazard=time+(e.altarTrial?ALTAR_TRIAL.gap:e.profile.rainGap);soundtrack.playSfx("dawnWard",false);
 }
 for(const h of e.hazards)if(!h.hit&&time>=h.strikeAt){h.hit=true;
  const local=encounterParticipants().find(q=>q.id===h.target&&q.alive);
  // Current solo adapter only; shared host will dispatch each participant's
  // validated damage once. A strike is never applied twice.
  if(local&&EncounterRules.inside(local,h))takeDamage(h.damage,{kind:e.altarTrial?"altar-trial":"blood-rain",x:h.x,y:h.y});
  if(e.altarTrial)e.altarTrial.resolved++;
  particle(h.x,h.y,"#d85062",14);soundtrack.playSfx("poison",false);
 }
 e.hazards=e.hazards.filter(h=>time<h.endAt);
}
GameEvents.on("enemy:death",mob=>{const e=randomEncounter;if(e?.phase!=="active"||mob.encounterId!==e.id)return;
 const credit=e.evacuation?"refugeeCredited":e.intercept?"caravanCredited":e.sortie?"chapelCredited":null;
 if(credit&&(!mob.dead||mob.killOwnerId!=="solo"||!e.targets.includes(mob)||mob[credit]))return;
 if(credit)mob[credit]=true;e.defeated++;
});
function boundEncounterArena(){const e=randomEncounter;if(!encounterActive()||e.mode!=="arena")return;const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy),r=e.arenaRadius-12;if(n>r){p.x=e.x+dx/n*r;p.y=e.y+dy/n*r;}}
function encounterSafeZone(){const e=randomEncounter;return encounterActive()&&e.mode==="rest"&&dist(p,e)<45;}
function encounterVisualTravel(o,oldX,oldY){
 const dx=o.x-oldX,dy=o.y-oldY,moved=Math.hypot(dx,dy);
 o.visualMoving=moved>.02;
 if(o.visualMoving){o.visualTravel=(o.visualTravel||0)+moved;if(Math.abs(dx)>.01)o.visualFace=dx>0?1:-1;}
}
function updateRandomEncounter(dt){
 if(state!=="play"||morbiusFight)return;
 if(encounterFlight){
  const f=encounterFlight;if(time>=f.until)encounterFlight=null;
  else{const x=f.x,y=f.y;LocationGeometry.steer(map,f,32*dt,-40*dt,12);encounterVisualTravel(f,x,y);}
 }
 if(encounterPlan&&time>=encounterPlan.at){const a=Math.atan2(p.dy||0,p.dx||1)+.6;let x=p.x+Math.cos(a)*120,y=p.y+Math.sin(a)*120;placeRandomEncounter(encounterPlan.index,x,y);}
 if(!randomEncounter)return;
 const e=randomEncounter,def=e.def,n=dist(p,e);
 if(e.phase==="waiting"){
  if(n<180&&!e.near){e.near=true;toast("◇ НЕОБЫЧНАЯ ВСТРЕЧА · "+def.name);}
  if(n<28&&time>=(e.retryAt||0))encounterOffer(e);
  return;
 }
 if(e.phase!=="active")return;
 if((e.intercept||e.sortie||e.cargo)&&(p.hp<=0||time>e.deadline+1e-6)){finishRandomEncounter(false);return;}
 if(e.altarTrial){
  const reason=p.hp<=0?"ГИБЕЛЬ":e.altarTrial.hurt?"ПОЛУЧЕН УРОН":n>ALTAR_TRIAL.radius?"ТЫ ПОКИНУЛ ПРЕДЕЛ":time>e.deadline+1e-6?"ВРЕМЯ ВЫШЛО":"";
  if(reason){e.altarTrial.reason=reason;finishRandomEncounter(false);return;}
  updateEncounterHazards(e);
  if(e.altarTrial.hurt||p.hp<=0){e.altarTrial.reason=p.hp<=0?"ГИБЕЛЬ":"ПОЛУЧЕН УРОН";finishRandomEncounter(false);return;}
  if(altarTrialComplete(e)){finishRandomEncounter(true);return;}
  return;
 }
 const elapsed=time-e.start,total=e.count??def.count??0;
 if(e.mode==="rest"){
  if(n<45){e.rest=(e.rest||0)+dt;p.hp=Math.min(p.max,p.hp+p.max*.012*dt);}else e.rest=Math.max(0,(e.rest||0)-dt);
  if(e.rest>=15){finishRandomEncounter(true);return;}if(elapsed>45){finishRandomEncounter(false);return;}return;
 }
 if(e.mode==="rain"){e.x=p.x;e.y=p.y;}
 if(e.evacuation)advanceRefugees(e,dt);
 if(e.mode==="escort"||e.mode==="caravan"){
  const d=dist(e,e.destination),moving=e.mode==="caravan"?!e.intercept?.stopped:n<70,x=e.x,y=e.y;
  if(moving&&d>3){const speed=e.mode==="escort"?27:20,step=Math.min(d,speed*dt);LocationGeometry.steer(map,e,(e.destination.x-e.x)/d*step,(e.destination.y-e.y)/d*step,16);}
  encounterVisualTravel(e,x,y);
  if(e.intercept){caravanInterceptUpdate(e,dt);if(e.phase!=="active")return;}
 }
 if(e.mode==="arena"){
  if(e.spawned<total&&e.defeated>=e.spawned&&time>=e.spawnAt){spawnEncounterWave(e,total);e.spawnAt=time+2.2;}
 }else if(e.spawned<total&&time>=e.spawnAt){
  const before=e.spawned;
  spawnEncounterWave(e,total);
  const gap=e.sortie?def.duration*.60*e.profile.waveSize/total:["siege","rain"].includes(e.mode)?def.duration*e.profile.waveSize/total:e.mode==="defend"?5.0:e.mode==="escort"?3.8:3.0;
  e.spawnAt=time+(e.spawned===before?.5:gap);
 }
 if(["defend","siege","escort"].includes(e.mode)){
  const pressure=e.targets.reduce((n,m)=>n+(!m.dead&&dist(m,e)<30?1:0),0);
  e.hp-=pressure*e.profile.objectivePressure*dt;
  if(e.hp<=0){finishRandomEncounter(false);return;}
 }
 updateEncounterHazards(e);
 if(p.hp<=0){finishRandomEncounter(false);return;}
 for(const mob of e.targets)if(!mob.dead&&mob.encounterElite&&e.mode!=="eater")EncounterEliteAim.tick(e,mob,dt);
 if(p.hp<=0){finishRandomEncounter(false);return;}
 if(e.mode==="eater"){
  const mob=e.targets.find(m=>!m.dead&&m.encounterElite);if(mob){for(const g of gems)if(!g.used&&!g.lateHolder&&!(g.lateReturnUntil>time)&&dist(g,mob)<40){e.stolen+=g.value;g.used=true;}}
 }
 if(e.cargo){wagonCarryUpdate(e);if(wagonCarryComplete(e)){finishRandomEncounter(true);return;}}
 else if(e.mode==="collect"){for(const node of e.points){if(node.done)continue;node.hold=dist(p,node)<23?node.hold+dt:Math.max(0,node.hold-dt*1.5);if(node.hold>=e.profile.collectHold){node.done=true;particle(node.x,node.y,def.color,8);}}if(e.points.every(q=>q.done)){finishRandomEncounter(true);return;}}
 if(e.mode==="escort"&&dist(e,e.destination)<4&&n<80){finishRandomEncounter(true);return;}
 if(e.mode==="caravan"&&(e.intercept?caravanInterceptComplete(e):e.defeated>=total&&e.spawned>=total&&n<35)){finishRandomEncounter(true);return;}
 if(["defend","hunt","eater","arena"].includes(e.mode)&&e.defeated>=total&&e.spawned>=total&&(!e.evacuation||refugeesComplete(e))){finishRandomEncounter(true);return;}
 if(e.sortie&&chapelSortieComplete(e)){finishRandomEncounter(true);return;}
 if(!e.sortie&&["siege","rain"].includes(e.mode)&&time>=e.deadline&&(e.mode==="rain"||n<150)){finishRandomEncounter(true);return;}
 if(time>=e.deadline||e.mode!=="rain"&&n>420){finishRandomEncounter(false);}
}
function encounterStatus(){const e=randomEncounter;if(!e||e.phase!=="active")return "";const left=Math.max(0,Math.ceil(e.deadline-time));let task="";
 if(e.evacuation)task="УКРЫТИЕ "+Math.ceil(dist(e,e.evacuation.shelter))+" м · "+Math.max(0,Math.ceil(e.hp))+" HP · "+e.defeated+"/"+e.count+" · "+left+" с";else if(e.altarTrial)task=(e.altarTrial.resolved===ALTAR_TRIAL.strikes?"ВЕРНИСЬ · "+Math.ceil(dist(p,e))+" м":"ПРОКЛЯТИЯ "+e.altarTrial.resolved+"/"+ALTAR_TRIAL.strikes+" · "+Math.ceil(dist(p,e))+"/"+ALTAR_TRIAL.radius+" м")+" · "+left+" с";else if(e.mode==="rest")task=Math.floor(e.rest||0)+"/15 с";else if(e.cargo)task=(e.cargo.carried?"В УКРЫТИЕ · "+Math.ceil(dist(p,e.cargo.stash))+" м":"ПОДБЕРИ ЯЩИК")+" · "+e.points.filter(q=>q.done).length+"/3 · "+left+" с";else if(e.mode==="collect")task=e.points.filter(q=>q.done).length+"/3";else if(e.mode==="escort")task=Math.round(Math.max(0,dist(e,e.destination)))+" м · "+Math.ceil(e.hp)+" HP";else if(e.sortie)task=(e.defeated===e.count?"ВЕРНИСЬ К ДВЕРЯМ · "+Math.ceil(dist(p,e))+" м":"ВЫЛАЗКА · "+e.defeated+"/"+e.count)+" · "+left+" с · "+Math.ceil(e.hp)+" HP";else if(e.mode==="siege"||e.mode==="rain")task=left+" с"+(e.mode==="siege"?" · "+Math.ceil(e.hp)+" HP":"");else if(e.intercept&&!e.intercept.stopped)task=dist(e,e.origin)<CARAVAN_INTERCEPT.travel?"ДОЖДИСЬ ХОДА · "+Math.ceil(CARAVAN_INTERCEPT.travel-dist(e,e.origin))+" м":"ДЕРЖИСЬ РЯДОМ · "+(Math.floor(e.intercept.hold*10)/10).toFixed(1).replace(".",",")+"/2,2 с · "+Math.ceil(dist(e,e.destination))+" м до ухода";else if(e.mode==="caravan")task=(e.intercept?"ОБОЗ ОСТАНОВЛЕН · ":"")+e.defeated+"/"+(e.count??e.def.count)+" · сундук"+(e.intercept?" · "+left+" с":"");else task=e.defeated+"/"+(e.count??e.def.count)+(e.mode==="defend"?" · "+Math.ceil(e.hp)+" HP":"");
 return "◇ "+e.def.name+" · "+task;
}
function encounterArsenal(){const active=encounterBuffs.filter(b=>time<b.until),e=randomEncounter;const done=e?.result?'<div class="pause-build-section">РЕДКОЕ СОБЫТИЕ</div><div class="pause-build-card"><b>'+e.def.name+'</b><small>+'+e.result.amount+' золота'+(e.result.extraXP?" · +"+e.result.extraXP+" XP":"")+(e.result.bonus?" · "+e.result.bonus:"")+'</small></div>':"";return done+(active.length?'<div class="pause-build-section">БЛАГОСЛОВЕНИЯ СОБЫТИЙ</div>'+active.map(b=>'<div class="pause-build-card"><b>'+b.label+'</b><small>'+Math.ceil(b.until-time)+' с</small></div>').join(""):"");}

// Visible elite wind-up: the body commits to one attack and the marked
// ground tracks only until the ordinary final lock, then can be dodged.
// Blood rain intentionally remains a stationary environmental strike.
const EncounterEliteAim=(()=>{
 const R=Object.freeze({warn:1.04,lock:.48,range:145,retry:.65,cool:3.4});
 const owned=m=>m?.encounterElite&&!m.dead&&encounterActive()&&m.encounterId===randomEncounter.id&&randomEncounter.mode!=="eater";
 const holding=m=>owned(m)&&m.eventWarn>0;
 const nativeBusy=m=>m.caveWarn>0||m.caveDash>0||m.nightWarn>0||m.nightDash>0||m.slamWarn>0||m.pursuitWarn>0||m.pursuitDash>0||ghostPhased(m)||m.ghostPhaseWarn>0;
 function clear(m,q){return !LocationGeometry.firstBlock(map,m.x,m.y,q.x-m.x,q.y-m.y,0);}
 function cancel(m){m.eventWarn=0;m.eventImpact=null;m.eventOrigin=null;m.attackAnim=0;m.eventAttackAt=time+R.retry;}
 function tick(e,m,dt){
  if(!owned(m))return;
  const self=e.def.id==="saint";
  if(m.eventWarn>0){
   if(m.frozen>0||ghostPhased(m)||m.ghostPhaseWarn>0||!m.eventImpact||!m.eventOrigin||dist(m,m.eventOrigin)>1.5){cancel(m);return;}
   if(m.eventWarn>R.lock&&!self){
    if(!OrdinaryAim.reachable(m,p,R.range)){cancel(m);return;}
    m.eventImpact.x=p.x;m.eventImpact.y=p.y;m.attackTX=p.x;m.attackTY=p.y;
   }
   m.eventWarn=Math.max(0,m.eventWarn-dt);
   if(m.eventWarn<=0){
    const q=m.eventImpact;
    if(dist(p,q)<q.radius&&clear(m,p)&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0))takeDamage(m.damage*1.35,{sourceType:m.type,x:m.x,y:m.y,kind:"encounter-elite",enemy:m});
    particle(q.x,q.y,e.def.color,14);m.eventImpact=null;m.eventOrigin=null;m.eventAttackAt=time+R.cool;m.attackAnim=.28;m.attackKind="encounter-elite-release";GameEvents.emit("enemy:attack",m);
   }
   return;
  }
  if(m.frozen>0||nativeBusy(m)||time<(m.eventAttackAt??e.start+2)||!OrdinaryAim.reachable(m,p,R.range))return;
  m.eventOrigin={x:m.x,y:m.y};m.eventImpact=self?{x:m.x,y:m.y,radius:58}:{x:p.x,y:p.y,radius:39};m.eventWarn=R.warn;m.attackAnim=R.warn;m.attackKind="encounter-elite-warn";m.attackTX=m.eventImpact.x;m.attackTY=m.eventImpact.y;GameEvents.emit("enemy:attack",m);
 }
 return Object.freeze({R,holding,tick,cancel});
})();
function encounterMobGoal(mob){const e=randomEncounter;if(!encounterActive()||mob.encounterId!==e.id||e.sortie||!["defend","siege","escort"].includes(e.mode)||(mob.type===1||map===1&&mob.type===16||map===2&&mob.type===44))return null;return !mob.encounterRaid||dist(mob,p)<28?null:e;}

function cancelEncounterOnFinish(){const e=randomEncounter;if(e?.phase!=="active")return;e.phase="failed";e.ended=time;e.hazards.length=0;for(const mob of e.targets)if(!mob.dead)retireEnemy(mob);}
