// One optional recipe focus per ordinary solo run. It changes only which
// existing legal upgrade fills an existing slot; no ranks, rerolls or power.
const RunWeaponPath=(()=>{
 const focus=new WeakMap();
 // Optional, session-only preparation of the existing recipe focus. This
 // never writes a profile or acquires a weapon; it is consumed by the next
 // actual run entry, including a non-ordinary entry which discards it.
 let nextPlan=null;
 function signaturePlan(){
  if(!heroUnlocked(hero))return null;
  const build=HeroBuilds.selected(hero),t=HeroBuilds.signatureData(build);
  if(!t||!Object.hasOwn(allRunSynergies,t.weapon)||t.weapon==="multi"&&isMeleeHero(hero))return null;
  return {hero,build:build.id,id:t.weapon};
 }
 function planned(){
  const q=signaturePlan();return q&&nextPlan?.hero===q.hero&&nextPlan?.build===q.build&&nextPlan?.id===q.id?q:null;
 }
 function clearPlan(){nextPlan=null;}
 function togglePlan(){
  if(state!=="hero-builds"||window.CampaignCoop?.active)return false;
  const q=signaturePlan();if(!q)return false;
  nextPlan=planned()?null:q;return true;
 }
 function planControlMenu(){
  const q=signaturePlan();if(!q||window.CampaignCoop?.active)return "";
  const ready=!!planned(),name=weaponPresentationName(q.id,weaponDefinitions.get(q.id)?.upgrade?.name||({poison:"Выплеск яда",ice:"Ледяная глыба",gust:"Порыв воздуха"})[q.id]||q.id);
  return '<button class="full" style="min-height:44px" onclick="toggleSignatureWeaponPlan()"><b>'+(ready?"✓ Цель следующего забега выбрана — снять":"Сделать оружие личного приёма целью")+'</b><small>'+name+' → '+evolutionPresentationName(q.id)+'<br>Обычный забег · та же единственная цель эволюции, без бесплатных рангов. Испытания и экспедиции её отменяют.</small></button>';
 }
 function planStatus(){
  const q=planned();return q?" · цель: "+evolutionPresentationName(q.id):"";
 }
 function applyPlan(){
  if(state!=="play")return false;
  const q=planned();clearPlan();
  // Recheck the actual, initialized run's options; the menu preview is not
  // an entitlement to a rank, locked option or an additional focus.
  if(!q||HeroBuilds.active().id!==q.build||!enabled())return false;
  return setChoice(q.id);
 }
 const legacyPartners=Object.freeze({fire:"Смертельный удар",bolt:"Охотничий инстинкт",blades:"Броня",multi:"Ускоренные снаряды"});
 const fmt=n=>Number((Number(n)||0).toFixed(2)).toLocaleString("ru-RU");
 function enabled(player=p){return !!player&&!player.challenge&&!chosenChallenge&&!Expedition.active()&&!window.CampaignCoop?.active;}
 const owned=(id,player=p)=>(Number(player?.[id])||0)>(id==="multi"?1:0);
 function eligible(id,player=p,h=hero){
  return Object.hasOwn(allRunSynergies,id)&&!(id==="multi"&&isMeleeHero(h))&&
   !isWeaponEvolved(id,player)&&evolutionCount(player)<MAX_RUN_EVOLUTIONS;
 }
 function legal(id,player=p,h=hero){return eligible(id,player,h)&&owned(id,player);}
 function setChoice(id){
  if(!enabled()||!heroUnlocked(hero)||focus.has(p)||!(canChoose(id)||canPlan(id)))return false;
  focus.set(p,id);return true;
 }
 function choose(id){return state==="pause"&&setChoice(id);}
 function chooseDuringUpgrade(id){return state==="upgrade"&&setChoice(id);}
 function selected(player=p){return focus.get(player)||null;}
 function active(player=p){const id=selected(player);return id&&enabled(player)&&eligible(id,player)?id:null;}
 function pending(id=active(),player=p){return !!id&&eligible(id,player)&&!owned(id,player);}
 function canChoose(id,player=p){return enabled(player)&&!focus.has(player)&&heroUnlocked(hero)&&legal(id,player);}
 function freshOptions(){
  if(!enabled()||focus.has(p)||!heroUnlocked(hero))return [];
  // Only actual currently legal ordinary weapon options, never invent a
  // weapon, override a restriction or grant a rank.
  return getRunUpgradeOptions().filter(o=>o[4]?.category==="weapon"&&pending(o[4].id,p));
 }
 function canPlan(id){return freshOptions().some(o=>o[4].id===id);}
 function available(){return Object.keys(allRunSynergies).some(id=>canChoose(id))||freshOptions().length>0;}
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
  return {id,name:evolutionPresentationName(id),amount,target,weaponReady:amount>=target,label,value,need,partnerReady:ready,evolved:isWeaponEvolved(id,player),ready:canEvolveWeapon(id,player,hero)};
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
  return "Цель: "+q.name+" · оружие "+q.amount+"/"+q.target+" · "+q.label+" "+q.value+"/"+q.need+(q.ready?" · готово":pending(id,player)?" · Оружие ещё не найдено":"");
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
  return '<p class="gold">'+(hasCandidate?"Можно выбрать одну цель эволюции на забег. Ещё не найденное оружие появится только вместо обычного свежего оружия, если есть такой выбор. После получения чаще предлагаются его ранги и нужная пассивка. Сменить цель нельзя.":"Нет доступных целей эволюции.")+(hasCandidate&&map>=6?" В поздних землях выгодно не распылять улучшения и раньше собрать одну эволюцию.":"")+'</p>';
 }
 function planControl(){
  const opts=freshOptions();if(!opts.length)return "";
  return '<details class="weapon-path-plan" style="margin:5px 0 12px;border:1px solid #69563d;border-radius:6px;padding:0 10px 8px;background:#17151e"><summary style="min-height:44px;display:flex;align-items:center;color:#e5ca9d;font-weight:bold;cursor:pointer">✧ ЦЕЛЬ: ЕЩЁ НЕ НАЙДЕННОЕ ОРУЖИЕ</summary><label for="weaponPathPlanned" style="display:block;color:#cebfad;font-size:12px;margin:2px 0 5px">Выбери рецепт. Это не выдаёт оружие бесплатно.</label><select id="weaponPathPlanned" style="width:100%;min-height:44px;background:#241e29;color:#f5eadd;border:1px solid #8a7353;border-radius:5px;padding:7px" onchange="document.getElementById(&quot;weaponPathPlanConfirm&quot;).disabled=!this.value"><option value="">Не выбирать цель</option>'+opts.map(o=>'<option value="'+o[4].id+'">'+weaponPresentationName(o[4].id,o[0])+' · '+evolutionPresentationName(o[4].id)+'</option>').join("")+'</select><button id="weaponPathPlanConfirm" class="full" style="min-height:44px;margin:6px 0 0" disabled onclick="selectPlannedWeaponPath()">ПОДТВЕРДИТЬ ЦЕЛЬ</button></details>';
 }
 // The existing one-per-run recipe goal is also accessible where upgrades
 // are actually chosen. This is a read-only list of currently legal recipes.
 // Selecting it never rerolls or grants any of the displayed upgrade cards.
 function upgradeControl(){
  if(!enabled()||focus.has(p)||!heroUnlocked(hero))return "";
  const planned=new Map(freshOptions().map(o=>[o[4].id,o[0]]));
  const opts=Object.keys(allRunSynergies).filter(id=>canChoose(id)||planned.has(id));
  if(!opts.length)return "";
  opts.sort((a,b)=>Number(owned(b))-Number(owned(a))||(Number(p[b])||0)-(Number(p[a])||0));
  const legacyNames={fire:"Пламя",bolt:"Молния",blades:"Клинки",multi:"Мультивыстрел"};
  return '<details class="upgrade-goal"><summary>✧ Цель эволюции (необязательно)</summary><div class="goal-controls"><label for="upgradeWeaponPath">Одна цель на забег, текущий выбор не меняется.</label><select id="upgradeWeaponPath" onchange="document.getElementById(&quot;upgradeWeaponPathConfirm&quot;).disabled=!this.value"><option value="">Не выбирать цель</option>'+opts.map(id=>{const q=requirement(id),base=weaponPresentationName(id,planned.get(id)||legacyNames[id]||weaponDefinitions.get(id)?.upgrade?.name||q.name);return '<option value="'+id+'">'+(owned(id)?'✓ ':'')+base+' → '+q.name+' · '+q.amount+'/'+q.target+'</option>';}).join("")+'</select><button id="upgradeWeaponPathConfirm" class="full goal-confirm" disabled onclick="selectUpgradeWeaponPath()">ПОДТВЕРДИТЬ ЦЕЛЬ</button></div></details>';
 }
 function optionPartner(o,id=active()){const q=partner(id);return !!q&&(q.id?o[4]?.id===q.id:o[0]===q.name);}
 function matchesOption(o){const id=active();return !!id&&((o[4]?.id===id&&["weapon","evolution"].includes(o[4]?.category))||optionPartner(o,id));}
 // Expose an already-owned recipe's missing companion in the level-up
 // choice itself, rather than expecting the player to remember the Arsenal.
 // Preview only: these formulas match the existing four stat options and
 // ordinary passive increments. Never call/apply an option to preview it.
 const legacyNext=Object.freeze({
  fire:n=>n+.25,bolt:n=>n+25,blades:n=>n+.07,multi:n=>n*1.15
 });
 function linkedRecipes(o,player=p,h=hero){
  const category=o?.[4]?.category||"stat";
  if(!enabled(player)||!["passive","stat"].includes(category))return [];
  const result=[];
  for(const [id,d] of Object.entries(allRunSynergies)){
   if(!legal(id,player,h))continue;
   const q=requirement(id,player),legacy=LegacyWeaponSynergies[id];
   if(!q||q.partnerReady)continue;
   if(legacy?(category!=="stat"||o[0]!==legacyPartners[id]):(category!=="passive"||o[4].id!==d.passive))continue;
   const old=Number(player[legacy?.stat||d.passive])||0,next=legacy?legacyNext[id](old):old+1;
   if(!Number.isFinite(next)||next<=old)continue;
   const value=legacy?.stat==="armor"?fmt(next*100)+"%":legacy?.stat==="critPower"?fmt(next)+"×":fmt(next);
   const after=next>=d.rank;
   result.push({id,name:evolutionPresentationName(id,h),amount:q.amount,target:q.target,value,need:q.need,after,ready:after&&q.weaponReady});
  }
  // Stable deterministic order: completed prerequisite first, then the
  // highest weapon rank. The card adds no choice or reward of its own.
  return result.sort((a,b)=>Number(b.ready)-Number(a.ready)||(b.amount/b.target)-(a.amount/a.target));
 }
 function linkHint(o){
  const rows=linkedRecipes(o);if(!rows.length)return "";
  const ready=rows.filter(q=>q.ready),pending=rows.filter(q=>!q.ready);
  const done=ready.length?"Рецепт готов после выбора: "+ready.map(q=>q.name).join(", "):"";
  const next=pending.length?"К синергии: "+pending.map(q=>q.name+" (ор. "+q.amount+"/"+q.target+")").join(", ")+" · условие "+pending[0].value+"/"+pending[0].need:"";
  return [done,next].filter(Boolean).join(" · ");
 }
 return Object.freeze({planControlMenu,planStatus,togglePlan,clearPlan,applyPlan,enabled,legal,choose,chooseDuringUpgrade,upgradeControl,selected,active,pending,canChoose,canPlan,available,legacyRecipe,requirement,partner,text,note,card,planControl,optionPartner,matchesOption,linkedRecipes,linkHint});
})();
function toggleSignatureWeaponPlan(){if(!RunWeaponPath.togglePlan())return false;openHeroBuilds();return true;}
function selectWeaponPath(id){if(RunWeaponPath.choose(id)){pauseTab("build");return true;}return false;}
function selectPlannedWeaponPath(){const id=$("weaponPathPlanned")?.value;if(!id||!RunWeaponPath.canPlan(id))return false;return selectWeaponPath(id);}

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
