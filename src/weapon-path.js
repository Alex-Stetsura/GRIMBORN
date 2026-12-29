// One optional recipe focus per ordinary solo run. It changes only which
// existing legal upgrade fills an existing slot; no ranks, rerolls or power.
const RunWeaponPath=(()=>{
 const focus=new WeakMap();
 const legacyPartners=Object.freeze({fire:"Смертельный удар",bolt:"Охотничий инстинкт",blades:"Броня",multi:"Ускоренные снаряды"});
 const fmt=n=>Number((Number(n)||0).toFixed(2)).toLocaleString("ru-RU");
 function enabled(player=p){return !!player&&!player.challenge&&!chosenChallenge&&!Expedition.active()&&!window.CampaignCoop?.active;}
 function legal(id,player=p,h=hero){
  return Object.hasOwn(allRunSynergies,id)&&!(id==="multi"&&isMeleeHero(h))&&
   (Number(player?.[id])||0)>(id==="multi"?1:0)&&
   !isWeaponEvolved(id,player)&&evolutionCount(player)<MAX_RUN_EVOLUTIONS;
 }
 function choose(id){
  if(state!=="pause"||!enabled()||!heroUnlocked(hero)||focus.has(p)||!legal(id))return false;
  focus.set(p,id);return true;
 }
 function selected(player=p){return focus.get(player)||null;}
 function active(player=p){const id=selected(player);return id&&enabled(player)&&legal(id,player)?id:null;}
 function canChoose(id,player=p){return enabled(player)&&!focus.has(player)&&heroUnlocked(hero)&&legal(id,player);}
 function available(){return Object.keys(allRunSynergies).some(id=>canChoose(id));}
 function legacyRecipe(id){
  if(!Object.hasOwn(LegacyWeaponSynergies,id))return "";
  const q=requirement(id);
  return q?"Синергия: "+q.name+" · оружие "+q.target+" ур. + "+q.label+" "+q.need:"";
 }
 function requirement(id,player=p){
  const evo=allRunSynergies[id];if(!evo)return null;
  const legacy=LegacyWeaponSynergies[id],def=weaponDefinitions.get(id);
  const target=legacy?.max??def?.maxLevel??5,amount=Number(player[id])||0;
  let label,value,need,ready;
  if(legacy){
   const current=Number(player[legacy.stat])||0;ready=current>=legacy.rank;
   label=legacyPartners[id];
   if(legacy.stat==="armor"){value=fmt(current*100)+"%";need=fmt(legacy.rank*100)+"%";}
   else if(legacy.stat==="critPower"){value=fmt(current)+"×";need=fmt(legacy.rank)+"×";}
   else{value=fmt(current);need=fmt(legacy.rank);}
  }else{
   const current=Number(player[evo.passive])||0;ready=current>=evo.rank;
   label=runPassiveDefinitions.find(d=>d.id===evo.passive)?.name||evo.passive;
   value=fmt(current);need=fmt(evo.rank);
  }
  return {id,name:evo.name,amount,target,weaponReady:amount>=target,label,value,need,partnerReady:ready,evolved:isWeaponEvolved(id,player),ready:canEvolveWeapon(id,player,hero)};
 }
 function partner(id=active(),player=p){
  if(!id)return null;
  const d=allRunSynergies[id],q=requirement(id,player);
  if(!q||q.partnerReady||q.amount<3)return null;
  return LegacyWeaponSynergies[id]?{name:legacyPartners[id],priority:q.weaponReady?2:1,rank:q.amount}:{id:d.passive,priority:q.weaponReady?2:1,rank:q.amount};
 }
 function text(id=selected(),player=p){
  const q=id&&requirement(id,player);if(!q)return "";
  if(q.evolved)return "Цель достигнута: "+q.name;
  if(evolutionCount(player)>=MAX_RUN_EVOLUTIONS)return "Цель: "+q.name+" · лимит эволюций "+MAX_RUN_EVOLUTIONS+"/"+MAX_RUN_EVOLUTIONS;
  return "Цель: "+q.name+" · оружие "+q.amount+"/"+q.target+" · "+q.label+" "+q.value+"/"+q.need+(q.ready?" · готово":"");
 }
 function card(id){
  if(!enabled())return "";
  if(selected()===id)return '<small class="gold"><b>'+(isWeaponEvolved(id)?"✓ ЦЕЛЬ ДОСТИГНУТА":"✧ ЦЕЛЬ ЗАБЕГА")+'</b></small>';
  return canChoose(id)?'<button class="full" style="min-height:44px;margin:6px 0 0;padding:7px" onclick="selectWeaponPath(\''+id+'\')">СДЕЛАТЬ ЦЕЛЬЮ</button>':"";
 }
 function note(){
  if(!enabled())return "";
  const choice=selected();
  if(choice)return '<p class="gold">'+text(choice)+'</p>';
  if(evolutionCount()>=MAX_RUN_EVOLUTIONS)return '<p class="gold">Лимит эволюций достигнут.</p>';
  const hasCandidate=available();
  return '<p class="gold">'+(hasCandidate?"Можно выбрать одну цель эволюции на забег. Оружие и нужная пассивка будут чаще появляться в обычном выборе. Сменить цель нельзя.":"Получи оружие, чтобы выбрать одну цель эволюции на забег.")+'</p>';
 }
 function optionPartner(o,id=active()){const q=partner(id);return !!q&&(q.id?o[4]?.id===q.id:o[0]===q.name);}
 function matchesOption(o){const id=active();return !!id&&((o[4]?.id===id&&["weapon","evolution"].includes(o[4]?.category))||optionPartner(o,id));}
 return Object.freeze({enabled,legal,choose,selected,active,canChoose,available,legacyRecipe,requirement,partner,text,note,card,optionPartner,matchesOption});
})();
function selectWeaponPath(id){if(RunWeaponPath.choose(id)){pauseTab("build");return true;}return false;}

// Permanent, informational Grimoire archive. One best verified recipe per
// evolution, not a reward or stat modifier. Older saves have zero invented
// mastery; records are created only at an authentic ordinary guardian win.
const RecipeArchive=(()=>{
 const validTier=n=>Number.isInteger(n)&&n>=0&&n<3;
 const validHero=n=>Number.isInteger(n)&&n>=0&&n<heroes.length;
 function clean(raw){
  const entries={};
  if(raw&&raw.version===1&&raw.entries&&typeof raw.entries==="object"&&!Array.isArray(raw.entries))
   for(const id of Object.keys(allRunSynergies)){
    const q=raw.entries[id];
    if(q&&validHero(q.hero)&&CampaignProgress.valid(q.map)&&validTier(q.tier)&&!(id==="multi"&&isMeleeHero(q.hero)))entries[id]={hero:q.hero,map:q.map,tier:q.tier};
   }
  return {version:1,entries};
 }
 if(Object.hasOwn(save,"recipeArchive"))save.recipeArchive=clean(save.recipeArchive);
 function records(){return clean(save.recipeArchive).entries;}
 function record(id){return Object.hasOwn(allRunSynergies,id)?records()[id]||null:null;}
 function count(){return Object.keys(records()).length;}
 function settle(win,report){
  const g=guardianRun.enemy,arm=guardianRun.arm;
  if(state!=="over"||!win||!report||report!==RunAnalytics.getReport()||!Number.isFinite(report.duration)||Math.abs(report.duration-time)>1e-6||report.outcome!=="win"||report.ownerId!=="solo"||report.hero!==hero||report.map!==map||report.difficulty!==level||
   !validTier(level)||!validHero(hero)||!CampaignProgress.valid(map)||p.hp<=0||time<1800||
   p.challenge||chosenChallenge||Expedition.active()||window.CampaignCoop?.active||
   !guardianRun.defeated||!g?.finalGuardian||!g.dead||g.guardianMap!==map||g.killOwnerId!=="solo"||
   arm&&(!arm.dead||arm.killOwnerId!=="solo"))return [];
  const own=report.players?.find(r=>r.ownerId==="solo"&&r.hero===hero);
  if(!own||!Array.isArray(own.synergies))return [];
  const out=[],entries=records();
  for(const s of own.synergies){
   if(!Object.hasOwn(allRunSynergies,s.id)||!isWeaponEvolved(s.id,p)||s.id==="multi"&&isMeleeHero(hero)||
      !Number.isFinite(s.usedAt)||!Number.isFinite(s.unlockedAt)||s.usedAt<s.unlockedAt||s.usedAt>report.duration)continue;
   const old=entries[s.id];
   if(old&&(old.tier>level||old.tier===level&&old.map>=map))continue;
   entries[s.id]={hero,map,tier:level};out.push(s.id);
  }
  if(out.length)save.recipeArchive={version:1,entries};
  return out;
 }
 function label(id){
  const q=record(id);return q?"✓ ОСВОЕНО · "+heroes[q.hero][0]+" · "+CampaignProgress.maps[q.map].name+" · "+diff[q.tier][0]:"";
 }
 return Object.freeze({record,count,settle,label});
})();
