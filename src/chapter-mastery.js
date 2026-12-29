// Permanent per-hero, per-land mastery. Existing forest class/ranger trees
// keep their original keys, ranks and prices. No effects are compounded across
// maps: the current land grants its own bonus plus a capped inherited share.
const ChapterMastery=(()=>{
 const RANK_CAP=8,INHERIT=.25,FOREST_LEGACY=.75;
 const NODES=Object.freeze({
  damage:Object.freeze({name:"УРОН",symbol:"⚔",perRank:.0375,color:"#d7a47f",desc:"+3,75% базового урона за ранг",maxText:"+30%"}),
  health:Object.freeze({name:"ВЫНОСЛИВОСТЬ",symbol:"♥",perRank:.03125,color:"#d19b94",desc:"+3,125% максимального HP за ранг",maxText:"+25%"}),
  armor:Object.freeze({name:"ЗАЩИТА",symbol:"⛨",perRank:.0125,color:"#a6bfbc",desc:"+1,25 п.п. брони за ранг (общий предел 55%)",maxText:"+10 п.п."})
 });
 const keys=Object.keys(NODES),record=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
 const validHero=id=>Number.isInteger(id)&&id>=0&&id<heroes.length;
 const validLand=id=>Number.isInteger(id)&&id>=1&&id<CampaignProgress.maps.length;
 const validNode=id=>Object.hasOwn(NODES,id);
 const cleanRank=n=>{const x=(typeof n==="number"||typeof n==="string")?Number(n):0;return Number.isFinite(x)?Math.max(0,Math.min(RANK_CAP,Math.floor(x))):0;};
 function normalize(){
  const old=record(save.chapterMastery),oldHeroes=record(old.heroes),result={};
  for(let id=0;id<heroes.length;id++){
   const h=record(oldHeroes[id]),lands={};
   for(let land=1;land<CampaignProgress.maps.length;land++){
    const source=record(h[land]);
    const ranks=Object.fromEntries(keys.map(k=>[k,cleanRank(source[k])]));
    if(keys.some(k=>ranks[k]>0))lands[land]=ranks;
   }
   if(Object.keys(lands).length)result[id]=lands;
  }
  save.chapterMastery={version:1,heroes:result};
 }
 normalize();
 function rank(heroId,land,node){if(!validHero(heroId)||!validLand(land)||!validNode(node))return 0;return cleanRank(save.chapterMastery.heroes[heroId]?.[land]?.[node]);}
 function range(land){return validLand(land)?[land*RANK_CAP+1,(land+1)*RANK_CAP]:[1,RANK_CAP];}
 function price(land,owned){if(!validLand(land)||!Number.isInteger(owned)||owned<0||owned>=RANK_CAP)return Infinity;return 50+land*10+owned*20;}
 function canBuy(heroId,land,node){
  return validHero(heroId)&&heroUnlocked(heroId)&&validLand(land)&&CampaignProgress.isUnlocked(land)&&validNode(node)&&rank(heroId,land,node)<RANK_CAP&&Number.isFinite(Number(save.gold))&&Number(save.gold)>=price(land,rank(heroId,land,node));
 }
 function buy(heroId,land,node){
  if(!canBuy(heroId,land,node))return false;
  const before=rank(heroId,land,node),cost=price(land,before);
  const oldGold=save.gold,heroes=save.chapterMastery.heroes,oldHero=heroes[heroId],oldLand=oldHero?.[land];
  return persistPurchase(()=>{
   save.gold=Number(save.gold)-cost;
   const h=heroes[heroId]??=(Object.create(null));
   const l=h[land]??=Object.fromEntries(keys.map(k=>[k,0]));l[node]=before+1;
  },()=>{
   save.gold=oldGold;
   if(!oldHero)delete heroes[heroId];else if(!oldLand)delete oldHero[land];else oldLand[node]=before;
  });
 }
 function bonuses(heroId,land){
  const current={damage:0,health:0,armor:0},inherited={...current},total={...current};
  if(!validHero(heroId)||!validLand(land)||!heroUnlocked(heroId)||!CampaignProgress.isUnlocked(land))return {current,inherited,total};
  for(const node of keys){
   const per=NODES[node].perRank;
   current[node]=rank(heroId,land,node)*per;
   let earlier=0;
   for(let i=1;i<land;i++)if(CampaignProgress.isUnlocked(i))earlier+=rank(heroId,i,node);
   // All previous ranks together are worth at most two current-land ranks.
   // Averaging by all prior chapters means no linear growth across eight lands.
   inherited[node]=land>1?Math.min(RANK_CAP,earlier/(land-1))*per*INHERIT:0;
   total[node]=current[node]+inherited[node];
  }
  return {current,inherited,total};
 }
 // The old forest ranks remain completely intact in save data. On
 // later lands only their numerical bonus delta is inherited at 75%.
 // General shop upgrades and innate hero stats remain at 100%; discrete
 // Ranger revive/dodge/reflect skills retain their previous rules.
 function legacyWeight(land){return validLand(land)?FOREST_LEGACY:1;}
 function legacyBlend(value,base,land){const w=legacyWeight(land);return w===1?value:base+(value-base)*w;}
 const classBaselines=Object.freeze({damage:0,rate:0,crit:0,critPower:2,hp:0,max:0,regen:0,speed:0,armor:0,range:0,projectileSpeed:195,magnet:48,xpBonus:0,leech:0,classDashCD:3,classInvTime:0,classLeechHitLimit:3,classLeechRecovery:0,frenzyBonus:0,hexRadius:30});
 function applyLegacyClass(player,land,apply){
  if(legacyWeight(land)===1){apply();return;}
  const before=Object.fromEntries(Object.entries(classBaselines).map(([id,fallback])=>[id,Number.isFinite(player[id])?player[id]:fallback]));
  apply();
  for(const id of Object.keys(before))if(Number.isFinite(player[id])&&player[id]!==before[id])player[id]=legacyBlend(player[id],before[id],land);
 }
 function apply(player,heroId,land,loan=null){
  if(!validLand(land))return;const b=loan||bonuses(heroId,land).total;
  player.damage*=1+b.damage;
  const hpRatio=player.max>0?Math.max(0,Math.min(1,player.hp/player.max)):1;
  player.max*=1+b.health;player.hp=player.max*hpRatio;
  player.armor=Math.min(.55,player.armor+b.armor);
 }
 return Object.freeze({RANK_CAP,INHERIT,FOREST_LEGACY,NODES,rank,range,price,canBuy,buy,bonuses,legacyWeight,legacyBlend,applyLegacyClass,apply});
})();
