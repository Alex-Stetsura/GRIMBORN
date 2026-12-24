// The progression entry point remains the existing per-character menu.
// This separate screen only edits mastery for the selected character/land.
const ChapterMasteryUI=(()=>{
 let activeHero=null,activeLand=null;
 const fmt=n=>Number((n*100).toFixed(3)).toLocaleString("ru-RU");
 function baseMenu(id){
  if(id===2){rangerPermanentMenu();return true;}
  const entry=Object.entries(permanentClassDefinitions).find(([,v])=>v.hero===id);
  if(!entry)return false;classPermanentMenu(entry[0]);return true;
 }
 function render(id,land){
  if(state!=="progression"||!Number.isInteger(id)||!heroUnlocked(id)||!CampaignProgress.valid(land))return false;
  if(land===0){activeHero=activeLand=null;return baseMenu(id);}
  activeHero=id;activeLand=land;
  const [min,max]=ChapterMastery.range(land),profile=CampaignProgress.maps[land],open=CampaignProgress.isUnlocked(land);
  const b=ChapterMastery.bonuses(id,land);
  const buttons=CampaignProgress.maps.map(d=>{
   const range=ChapterMastery.range(d.id),unlocked=CampaignProgress.isUnlocked(d.id);
   return `<button class="${d.id===land?"selected":""}" onclick="ChapterMasteryUI.render(${id},${d.id})" aria-label="${d.name}, ранги ${range[0]}–${range[1]}"><span>${d.mark}</span><b>${d.name}</b><small>${unlocked?range.join("–"):"🔒 "+range.join("–")}</small></button>`;
  }).join("");
  panel(`<section class="chapter-mastery-screen"><div class="title-kicker">Постоянное развитие · ${heroes[id][0]}</div><h2>ОСВОЕНИЕ ЗЕМЕЛЬ</h2>
   <div class="mastery-hero"><span>${MenuIcons.hero(id)}</span><div><b>${heroes[id][0]}</b><small>У каждого героя собственные ранги в каждой земле</small></div><strong>◈ ${save.gold}</strong></div>
   <div class="mastery-land-strip" aria-label="Земли и ступени рангов">${buttons}</div>
   <header class="mastery-chapter"><span>${profile.mark} ГЛАВА ${land+1}/8</span><h3>${profile.name}</h3><b>СТУПЕНИ ${min}–${max}</b><small>${open?"Покупай местные ранги за золото.":"🔒 "+CampaignProgress.lockReason(land)}</small></header>
   <p class="mastery-note">Твои старые лесные навыки сохранены. Здесь действуют 75% их числовых прибавок (не базовых характеристик). Воскрешения, уклонение и отражение Охотницы не ослабляются. Общие улучшения магазина действуют полностью. Из рангов других освоенных земель переносится не более 25% максимальной прибавки местного дерева; бонусы не перемножаются по главам.</p>
   ${Object.entries(ChapterMastery.NODES).map(([key,node])=>{
    const rank=ChapterMastery.rank(id,land,key),done=rank===ChapterMastery.RANK_CAP,next=min+rank;
    const cost=done?0:ChapterMastery.price(land,rank),allowed=ChapterMastery.canBuy(id,land,key);
    const suffix=key==="armor"?" п.п.":"%";
    return `<article class="mastery-node" style="--mastery-accent:${node.color}"><div class="mastery-node-head"><span>${node.symbol}</span><div><h4>${node.name}</h4><small>${node.desc}</small></div><strong>${rank}/8</strong></div>
     <div class="mastery-node-ranks">${Array.from({length:8},(_,j)=>`<i class="${j<rank?"owned":""}">${min+j}</i>`).join("")}</div>
     <div class="mastery-node-info"><span>Местный бонус <b>+${fmt(b.current[key])}${suffix}</b></span><span>Наследие <b>+${fmt(b.inherited[key])}${suffix}</b></span><span>Всего <b>+${fmt(b.total[key])}${suffix}</b></span></div>
     <button class="full" ${allowed?"":"disabled"} onclick="ChapterMasteryUI.buy(${id},${land},'${key}',${rank})">${done?"МАКСИМУМ · СТУПЕНЬ "+max:!open?"ЗЕМЛЯ ЗАКРЫТА":"СТУПЕНЬ "+next+" · "+cost+" ◈"}</button></article>`;
   }).join("")}
   <button class="full start" onclick="ChapterMasteryUI.back(${id})">НАЗАД К ВЕТКАМ ГЕРОЯ</button></section>`);
  const rail=$("panel").querySelector?.(".mastery-land-strip"),selected=rail?.querySelector?.(".selected");
  if(rail&&selected)rail.scrollLeft=Math.max(0,selected.offsetLeft-(rail.offsetLeft||0));
  return true;
 }
 function open(id,land=map>0?map:1){return render(id,land);}
 function buy(id,land,node,expectedRank){
  if(state!=="progression"||activeHero!==id||activeLand!==land||ChapterMastery.rank(id,land,node)!==expectedRank)return false;
  if(!ChapterMastery.buy(id,land,node))return false;
  render(id,land);return true;
 }
 function back(id){activeHero=activeLand=null;return baseMenu(id);}
 return Object.freeze({render,open,buy,back});
})();
function openChapterMastery(id){return ChapterMasteryUI.open(id);}
