// Canonical roster metadata. Numeric IDs are a save/network ABI, not array positions to recycle.
// During this migration the old roster remains live; drafts have NO runtime stats,
// combat implementation or reward grant. No setter, URL flag, QA gold or save flag
// can activate a draft. Promotion requires a deliberate release + real code wiring.
const HeroRoster=(()=>{
 const required=Object.freeze(["basicAttack","passiveTrait","ultimate","progression","archetypes","artDirections","dashAndDeath","effectsAndIcons","analyticsOwners","trialUnlock","mobileQA","soloQA","coopPolicy"]);
 const definitions=[
  {id:0,key:"barbarian",name:"Варвар",group:"keep",signature:"axeSweep",unlock:"starter"},
  {id:1,key:"necromancer",name:"Некромант",group:"keep",signature:"darkMagicFallen",unlock:"starter"},
  {id:2,key:"ranger",name:"Охотница",group:"keep",signature:"rangedArrow",unlock:"starter"},
  {id:3,key:"morbius",name:"Морбиус",group:"keep",signature:"batsLifesteal",unlock:"morbiusDuel"},
  {id:4,key:"berserker",name:"Берсерк",group:"legacy",signature:"lowHpAxes",unlock:"dash"},
  {id:5,key:"cursedKnight",name:"Проклятый рыцарь",group:"legacy",signature:"frontBastion",unlock:"solo"},
  {id:6,key:"witch",name:"Ведьма",group:"legacy",signature:"hexExplosions",unlock:"noheal"},
  {id:7,key:"ashas",name:"Заклинатель",group:"legacy",signature:"dualShots",unlock:"starter"},
  {id:8,key:"leinad",name:"Арханит",group:"keep",signature:"mutationVenomBrood",unlock:"starter"},
  {id:9,key:"chapaevsk",name:"Глашатай",group:"keep",signature:"activeShoutControl",unlock:"starter"},
  {id:10,key:"puppeteer",name:"Кукловод",group:"draft",signature:"puppetThreads",unlock:"puppetTrial",concept:"Призрачные нити · подчинение до трёх элитных монстров и их собственные способности"},
  {id:11,key:"cursedSmith",name:"Проклятый кузнец",group:"draft",signature:"forgeTempering",unlock:"forgeTrial",concept:"Кузница гибридного оружия · уникальные и секретные рецепты"},
  {id:12,key:"chronomancer",name:"Хрономант",group:"draft",signature:"timeDebt",unlock:"timeTrial",concept:"Остановка врагов и снарядов · накопленный урон и отмотка смертельного удара"},
  {id:13,key:"demonologist",name:"Демонолог",group:"draft",signature:"pactSigils",unlock:"pactTrial",concept:"Добровольные сделки с демонами · сила ценой здоровья, защиты или лечения"},
  {id:14,key:"godEater",name:"Пожиратель богов",group:"draft",signature:"guardianEssence",unlock:"godTrial",concept:"Перенимает способности побеждённых боссов · сочетает их силу и облик"}
 ].map(Object.freeze);
 const byId=new Map(definitions.map(d=>[d.id,d]));
 const get=id=>Number.isSafeInteger(id)?byId.get(id)||null:null;
 const keep=definitions.filter(d=>d.group==="keep"),legacy=definitions.filter(d=>d.group==="legacy"),draft=definitions.filter(d=>d.group==="draft");
 // All-or-nothing promotion gate: validate an explicit, code-reviewed manifest.
 // This is a pure verifier, not a way to register or enable gameplay.
 function promotionReport(manifest={}){
  const missing=[];
  for(const d of draft){
   const flags=manifest?.[d.id];const unmet=required.filter(k=>flags?.[k]!==true);
   if(unmet.length)missing.push({id:d.id,name:d.name,unmet});
  }
  return {ready:missing.length===0,missing};
 }
 // Production hard gate remains false. Even a fabricated save with every draft
 // unlock true cannot select drafts or replace the legacy IDs. Future code
 // must explicitly implement each class and its unlock proof before changing it.
 const release=Object.freeze({newRoster:false,manifest:Object.freeze({})});
 const promoted=()=>release.newRoster===true&&promotionReport(release.manifest).ready;
 const enabled=id=>{const d=get(id);return !!d&&(d.group==="keep"||d.group==="legacy"&&!promoted()||d.group==="draft"&&promoted());};
 const liveIds=()=>definitions.filter(d=>enabled(d.id)).map(d=>d.id);
 const targetIds=()=>[...keep,...draft].map(d=>d.id);
 const draftIds=()=>draft.map(d=>d.id);
 const archiveIds=()=>legacy.map(d=>d.id);
 const cards=()=>definitions.filter(d=>enabled(d.id)||d.group==="draft");
 function safeSelection(id){return enabled(id)&&heroUnlocked(id)?id:0;}
 return Object.freeze({get,required,liveIds,targetIds,draftIds,archiveIds,cards,enabled,promoted,promotionReport,safeSelection});
})();
window.HeroRoster=HeroRoster;
