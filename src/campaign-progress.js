// Persistent campaign geography: a Guardian seal is the clear of its own land;
// no gold is deducted. Previously unlocked lands are never relocked.
const CampaignProgress=(()=>{
 const maps=Object.freeze([
  {id:0,name:"Лес проклятых",subtitle:"I · Погребальный огонь",price:0,mark:"♣"},
  {id:1,name:"Пещера",subtitle:"II · Сердце камня",price:0,mark:"◆"},
  {id:2,name:"Кровавая деревня",subtitle:"III · Красная жатва",price:0,mark:"⌂"},
  {id:3,name:"Мёртвые топи",subtitle:"IV · Утонувшая память",price:0,mark:"≋"},
  {id:4,name:"Пепельная крепость",subtitle:"V · Обгоревший обет",price:0,mark:"♜"},
  {id:5,name:"Собор Безмолвия",subtitle:"VI · Погасший голос",price:0,mark:"†"},
  {id:6,name:"Некрополь королей",subtitle:"VII · Долг мёртвых",price:0,mark:"♛"},
  {id:7,name:"Трон Бездны",subtitle:"VIII · Последний рассвет",price:0,mark:"◈"}
 ].map(Object.freeze));
 const relics=["ancientHeart","fallenSeal","ashenCrown","bogLantern","cinderStandard","silentBell","graveCrown","firstEmber"];
 const valid=id=>Number.isInteger(id)&&id>=0&&id<maps.length;
 const bools=value=>Array.from({length:maps.length},(_,i)=>value?.[i]===true);
 const old=save.campaign;
 save.campaign={schema:2,unlocked:bools(old?.unlocked),cleared:bools(old?.cleared),victories:Array.from({length:maps.length},(_,i)=>{const n=Number(old?.victories?.[i]);return Number.isFinite(n)?Math.max(0,Math.floor(n)):0;})};
 save.campaign.unlocked[0]=true;
 if(GameEdition.qa)save.campaign.unlocked.fill(true); // Only GRIMVEIL TEST fixtures; never claim clears.
 if(save.forest)save.campaign.unlocked[1]=true;
 if(save.ashlands)save.campaign.unlocked[2]=true;
 // Old relics and recorded victories prove prior kills; migrate only once,
 // so an unfinished trial in the new schema cannot mint a seal on reload.
 if(old?.schema!==2){
  for(let i=0;i<maps.length;i++)if(save.relics?.[relics[i]]===true||save.campaign.victories[i]>0)save.campaign.cleared[i]=true;
  if((save.ruinsClears||0)>0)save.campaign.cleared[1]=true;
 }
 function grantUnlock(id){
  if(!valid(id))return false;
  save.campaign.unlocked[id]=true;if(id===1)save.forest=true;else if(id===2)save.ashlands=true;
  return true;
 }
 for(let i=0;i<maps.length;i++)if(save.campaign.cleared[i]){grantUnlock(i);if(valid(i+1))grantUnlock(i+1);}
 if(save.campaign.unlocked[1])save.forest=true;if(save.campaign.unlocked[2])save.ashlands=true;
 function isUnlocked(id){return valid(id)&&(id===0||save.campaign.unlocked[id]===true||id===1&&!!save.forest||id===2&&!!save.ashlands);}
 function isCleared(id){return valid(id)&&save.campaign.cleared[id]===true;}
 function unlockCost(id){return valid(id)?0:Infinity;}
 // Legacy API retained for old UI bookmarks; seal is required, costs zero.
 function canPurchase(id){return valid(id)&&id>=1&&!isUnlocked(id)&&isCleared(id-1);}
 function purchase(id){if(!canPurchase(id))return false;grantUnlock(id);store();return true;}
 function recordClear(id){
  if(!valid(id)||!isUnlocked(id))return false;
  save.campaign.cleared[id]=true;save.campaign.victories[id]++;
  if(valid(id+1))grantUnlock(id+1);
  return true; // transaction committed with the run's ordinary save
 }
 function lockReason(id){if(!valid(id))return "Недоступно";if(isUnlocked(id))return "";return "Печать Хранителя: "+maps[id-1].name;}
 return Object.freeze({maps,isUnlocked,isCleared,unlockCost,canPurchase,purchase,recordClear,lockReason,valid});
})();
