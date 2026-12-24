// GRIMBORN | persistent campaign geography. Only the authoritative run result records a clear.
const CampaignProgress=(()=>{
 const maps=Object.freeze([
  {id:0,name:"Лес проклятых",subtitle:"I · Погребальный огонь",price:0,mark:"♣"},
  {id:1,name:"Пещера",subtitle:"II · Сердце камня",price:0,mark:"◆"},
  {id:2,name:"Кровавая деревня",subtitle:"III · Красная жатва",price:1400,mark:"⌂"},
  {id:3,name:"Мёртвые топи",subtitle:"IV · Утонувшая память",price:1600,mark:"≋"},
  {id:4,name:"Пепельная крепость",subtitle:"V · Обгоревший обет",price:1900,mark:"♜"},
  {id:5,name:"Собор Безмолвия",subtitle:"VI · Погасший голос",price:2200,mark:"†"},
  {id:6,name:"Некрополь королей",subtitle:"VII · Долг мёртвых",price:2500,mark:"♛"},
  {id:7,name:"Трон Бездны",subtitle:"VIII · Последний рассвет",price:2900,mark:"◈"}
 ].map(Object.freeze));
 const relics=["ancientHeart","fallenSeal","ashenCrown","bogLantern","cinderStandard","silentBell","graveCrown","firstEmber"];
 const valid=id=>Number.isInteger(id)&&id>=0&&id<maps.length;
 const bools=value=>Array.from({length:maps.length},(_,i)=>value?.[i]===true);
 const old=save.campaign;
 save.campaign={unlocked:bools(old?.unlocked),cleared:bools(old?.cleared),victories:Array.from({length:maps.length},(_,i)=>{const n=Number(old?.victories?.[i]);return Number.isFinite(n)?Math.max(0,Math.floor(n)):0;})};
 save.campaign.unlocked.fill(true); // TEST1 only, no campaign rewards/clears granted.
 // Legacy permanent relics are evidence of a guardian clear; do not remove
 // previously acquired areas. All new areas are locked until purchased.
 for(let i=0;i<3;i++)if(save.relics?.[relics[i]]===true)save.campaign.cleared[i]=true;
 if((save.ruinsClears||0)>0)save.campaign.cleared[1]=true;
 function isUnlocked(id){
  if(!valid(id))return false;
  return id===0||id===1&&!!save.forest||id===2&&!!save.ashlands||id>=3&&save.campaign.unlocked[id]===true;
 }
 function isCleared(id){return valid(id)&&save.campaign.cleared[id]===true;}
 function unlockCost(id){return valid(id)?maps[id].price:Infinity;}
 function canPurchase(id){return valid(id)&&id>=2&&!isUnlocked(id)&&(id===2||isUnlocked(id-1)&&isCleared(id-1))&&Number(save.gold)>=unlockCost(id);}
 function purchase(id){
  if(!canPurchase(id))return false;
  save.gold-=unlockCost(id);
  if(id===2)save.ashlands=true;
  else save.campaign.unlocked[id]=true;
  store();return true;
 }
 function recordClear(id){
  if(!valid(id)||!isUnlocked(id))return false;
  save.campaign.cleared[id]=true;save.campaign.victories[id]++;
  return true; // transaction committed with the run's ordinary save
 }
 function lockReason(id){
  if(!valid(id))return "Недоступно";
  if(isUnlocked(id))return "";
  if(id===1)return "Босс леса";
  if(id>2&&(!isUnlocked(id-1)||!isCleared(id-1)))return "Хранитель: "+maps[id-1].name;
  return unlockCost(id)+" ◈";
 }
 return Object.freeze({maps,isUnlocked,isCleared,unlockCost,canPurchase,purchase,recordClear,lockReason,valid});
})();
