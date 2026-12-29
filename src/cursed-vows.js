// TEST1 experiment: a voluntary, single-run contract, independent of trials,
// boss gifts, archetypes, permanent ranks and run/shop rewards.
const CursedVows=(()=>{
 const defs=Object.freeze({
  none:Object.freeze({id:"none",name:"Без клятвы",symbol:"○",color:"#c8bba4",bonus:"Обычный забег",price:"Без изменений"}),
  blood:Object.freeze({id:"blood",name:"Кровь за силу",symbol:"†",color:"#d68e87",bonus:"+15% базового урона",price:"+20% получаемого урона",damage:1.15,incoming:1.20}),
  stone:Object.freeze({id:"stone",name:"Каменная поступь",symbol:"⛨",color:"#a2c2d1",bonus:"−20% получаемого урона",price:"−16% скорости перемещения, в том числе рывка",incoming:.80,movement:.84}),
  wisps:Object.freeze({id:"wisps",name:"Плата знания",symbol:"✧",color:"#c8a9e3",bonus:"+20% опыта с кристаллов",price:"+40% времени перезарядки рывка",gemXP:1.20,dash:1.40})
 });
 const known=id=>Object.hasOwn(defs,id);
 const get=id=>known(id)?defs[id]:defs.none;
 let next="none";
 function choose(id){
  if(state!=="vow-menu"||!known(id))return false;
  next=id;return true;
 }
 function initialize(player,land=map,tier=level){
  const d=get(next);next="none"; // don't silently carry a vow into the next attempt
  if(d.id==="none"||player.challenge||Expedition.active()||window.CampaignCoop?.active)return;
  player.cursedVow={id:d.id,map:land,difficulty:tier};
  if(d.damage)player.damage*=d.damage;
 }
 const current=(player=p)=>get(player?.cursedVow?.id);
 const incoming=(n,player=p)=>n*(current(player).incoming||1);
 const movement=(player=p)=>current(player).movement||1;
 const dash=(n,player=p)=>n*(current(player).dash||1);
 const gemXP=(n,player=p)=>n*(current(player).gemXP||1);
 // The record is a highest difficulty per vow/land, not a repeatable reward.
 // Don't create or modify any save field merely by selecting or losing a vow.
 function records(){
  const source=save.vowVictories,out={};
  if(source&&typeof source==="object"&&!Array.isArray(source)){
   for(const id of Object.keys(defs).filter(x=>x!=="none")){
    const row=source[id];if(!row||typeof row!=="object"||Array.isArray(row))continue;
    for(let i=0;i<CampaignProgress.maps.length;i++){const rank=row[i];if(Number.isInteger(rank)&&rank>=1&&rank<=3){(out[id]||={})[i]=rank;}}
   }
  }
  return out;
 }
 function record(id,land=map){return records()[id]?.[land]||0;}
 function settle(win){
  const v=p?.cursedVow;
  if(window.CampaignCoop?.active||!win||!v||!known(v.id)||v.id==="none"||p.challenge||p.ownerId&&p.ownerId!=="solo"||
   v.map!==map||v.difficulty!==level||time<1800||
   !guardianRun.defeated||!guardianRun.enemy?.dead||!guardianRun.enemy.finalGuardian||
   guardianRun.enemy.guardianMap!==map||guardianRun.enemy.killOwnerId!=="solo"||
   guardianRun.arm&&(!guardianRun.arm.dead||guardianRun.arm.killOwnerId!=="solo"))return false;
  if(record(v.id,map)>=level+1)return false;
  const clean=records();(clean[v.id]||={})[map]=level+1;save.vowVictories=clean;
  return true; // normal finish() persists the record alongside the regular result
 }
 return Object.freeze({defs,get,choose,selected:()=>get(next),initialize,current,incoming,movement,dash,gemXP,record,settle});
})();
function openCursedVows(){
 if(!["menu","vow-menu"].includes(state))return false;
 state="vow-menu";
 const land=CampaignProgress.maps[map];
 panel(`<section class="vow-screen"><div class="title-kicker">Добровольный договор</div><h2>КЛЯТВЫ ПРОКЛЯТЫХ</h2><p>Одна клятва действует только в следующем обычном забеге. За силу придётся платить. Испытания всегда остаются без клятв. Победа над хранителем записывает лучшую сложность, но не даёт дополнительного золота или характеристик.</p>
 <div class="vow-land">ЛЕТОПИСЬ · ${land.name}</div>
 ${Object.values(CursedVows.defs).map(d=>{const selected=CursedVows.selected().id===d.id,rank=CursedVows.record(d.id);return `<button class="vow-card ${selected?"selected":""}" style="--vow-color:${d.color}" onclick="selectCursedVow('${d.id}')"><span class="vow-symbol">${d.symbol}</span><span class="vow-copy"><b>${d.name}</b><small class="vow-gain">${d.bonus}</small><small class="vow-price">${d.price}</small>${d.id==="none"?"":`<em>${rank?"✓ Победа · "+diff[rank-1][0]:"Ещё не пройдено в этой земле"}</em>`}</span><strong>${selected?"✓":"›"}</strong></button>`;}).join("")}
 <button class="full start" onclick="main()">ПРИНЯТЬ ВЫБОР · В МЕНЮ</button></section>`);return true;
}
function selectCursedVow(id){if(CursedVows.choose(id))return openCursedVows();return false;}
function activeVowCard(){
 const d=CursedVows.current();return d.id==="none"?"":`<div class="vow-active" style="--vow-color:${d.color}"><b>${d.symbol} ${d.name}</b><small>${d.bonus} · ${d.price}</small></div>`;
}
