// Local presentation adapter for CampaignStory. A co-op host may subscribe
// independently; non-local/party presentation never pauses simulation here.
const StoryUI=(()=>{
 let active=null,journalFrom=null;
 const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
 function readLine(){
  const q=active,scene=q&&CampaignStory.scene(q.id);if(!scene)return;
  const [speaker,text]=scene.lines[q.index],voice=CampaignStory.voices[speaker],last=q.index===scene.lines.length-1,choices=scene.choice&&last&&!CampaignStory.ending();
  const consequence=last&&typeof StoryConsequences!=="undefined"?StoryConsequences.offer(scene):null;
  const continued=GuardianCinematic.dialogueDetails?.id===scene.id;
  const previousCanvas=continued?$("storySceneCanvas"):null;
  const bar=scene.lines.map((_,i)=>'<i class="'+(i<=q.index?'read':'')+'"></i>').join("");
  panel(`<section class="story-dialog story-film${continued?" continued":""}" role="dialog" aria-modal="true" aria-label="${esc(scene.title)}">
   <canvas id="storySceneCanvas" aria-hidden="true" width="360" height="300"></canvas><div class="story-film-shade" aria-hidden="true"></div><div class="story-film-heading"><div class="story-dialog-top"><span>ЛЕТОПИСЬ · ${scene.map===null?"КОСТЁР":"ГЛАВА "+(scene.map+1)}</span><button onclick="StoryUI.skip()" class="story-skip">ПРОПУСТИТЬ</button></div>
   <h2>${esc(scene.title)}</h2></div><div class="story-film-bottom"><div class="story-dots" aria-hidden="true">${bar}</div>
   <div class="story-speaker" style="--voice-color:${voice.color}">${StoryPortraits.markup(speaker,hero)}<div><b>${esc(voice.name)}</b><small>${esc(voice.tone)}</small></div></div>
   <div class="story-line" aria-live="polite"><span class="story-sr-only">${esc(text)}</span><span id="storyTyped" aria-hidden="true">${esc(text)}</span></div>
   ${choices?`<div class="story-choice"><div class="story-caption">ФИНАЛ · РЕШЕНИЕ НЕ МЕНЯЕТ ХАРАКТЕРИСТИКИ И НЕ ЗАКРЫВАЕТ ПОВТОРНЫЕ ЗАБЕГИ</div>${Object.entries(CampaignStory.endings).map(([id,e])=>`<button onclick="StoryUI.choose('${id}')"><b>${esc(e.title)}</b><small>${esc(e.summary)}</small></button>`).join("")}</div>`:""}
   ${consequence?`<div class="story-choice" style="--voice-color:${CampaignStory.voices[consequence.voice].color}"><div class="story-caption">РЕШЕНИЕ · ТВОЙ ВЫБОР СОХРАНИТСЯ</div><div class="story-speaker">${StoryPortraits.markup(consequence.voice,hero)}<b>${esc(CampaignStory.voices[consequence.voice].name)}</b></div><p>${esc(consequence.offer)}</p><button onclick="StoryUI.resolveConsequence('rescue')">${esc(consequence.rescue)}</button><button onclick="StoryUI.resolveConsequence('leave')">${esc(consequence.leave)}</button></div>`:""}
   <div class="story-controls"><button onclick="StoryUI.prev()" ${q.index===0?"disabled":""} aria-label="Предыдущая реплика">‹ НАЗАД</button><span>${q.index+1}/${scene.lines.length}</span><button class="story-next" onclick="StoryUI.next()">${choices?"РЕШИТЬ ПОЗЖЕ":last?"ЗАКРЫТЬ":"ДАЛЕЕ"} ›</button></div>
   <small class="story-pause-note">${q.prior==="play"?"В одиночной игре время и здоровье не изменяются, пока ты читаешь.":"Летопись сохраняет открытые сцены, их можно перечитать."}</small></div>
  </section>`);
  if(previousCanvas)$("storySceneCanvas")?.replaceWith?.(previousCanvas);
  GuardianCinematic.dialogue(scene,speaker,q.index,text,hero);
  GameEvents.emit("story:line",{ownerId:"solo",speaker,sceneId:q.id,index:q.index});
 }
 function present(id,reason="journal"){
  const scene=CampaignStory.scene(id);
  if(!scene||active||!["play","pause","menu","over"].includes(state))return false;
  const prior=state;
  if(reason==="journal"&&!CampaignStory.available(id))return false;
  active={id,index:0,prior,journal:reason==="journal",reason};
  state="story";release();
  if(prior==="play")soundtrack.pause();
  readLine();return true;
 }
 function close(){
  if(!active)return;
  const q=active;active=null;GuardianCinematic.skip();GuardianCinematic.endDialogue();state=q.prior;release();
  if(q.prior==="play"){resume();return;}
  if(q.journal){openJournal(q.prior);return;}
  if(q.prior==="over"){backRunSummary();return;}
  if(q.prior==="pause"){pauseTab("game");return;}
  main();
 }
 function next(){
  if(!active)return;
  const scene=CampaignStory.scene(active.id);
  if(active.index<scene.lines.length-1){active.index++;readLine();return;}
  CampaignStory.complete(active.id);close();
 }
 function prev(){if(active&&active.index>0){active.index--;readLine();}}
 function skip(){if(active){CampaignStory.complete(active.id);close();}}
 function choose(id){
  if(!active||active.id!=="m7-clear"||!CampaignStory.choose(id))return false;
  CampaignStory.complete(active.id);active.id="ending-"+id;active.index=0;readLine();return true;
 }
 function resolveConsequence(decision){
 if(!active)return false;
 const scene=CampaignStory.scene(active.id);
 if(active.index!==scene.lines.length-1||!StoryConsequences.decide(scene,decision))return false;
 CampaignStory.complete(active.id);close();return true;
 }
 function openJournal(from=state){
  if(!["menu","pause","over"].includes(from)||state!==from)return false;
  journalFrom=from;
  const cleared=CampaignStory.chapters.filter((_,i)=>CampaignStory.isCleared(i)).length;
  const decisions=CampaignStory.chapters.map((_,i)=>CampaignStory.available("m"+i+"-arrival")?StoryConsequences.journalRecord("m"+i+"-arrival"):null);
  const chosen=decisions.filter(Boolean),unresolved=chosen.some(q=>!q.resolved);
  const reflection=chosen.length?`<p>${unresolved?"Не все последствия решений завершены. К ним можно вернуться в следующих забегах.":chosen.length===2?"Оба решения получили последствия. Они останутся частью твоего пути.":"Сделанный выбор получил своё последствие. Он останется частью твоего пути."}${CampaignStory.ending()?" Выбранная судьба Печати не меняется.":""}${saveWriteFailed||saveReadState!=="ready"?" Прогресс этой сессии может быть не сохранён.":""}</p>`:"";
  panel(`<section class="story-journal"><div class="story-journal-head"><span class="story-kicker">ПАМЯТЬ ПРОКЛЯТОГО</span><h2>ЛЕТОПИСЬ</h2><p>История хранится отдельно от боевой прокачки. Повторные забеги и возвращения у костра не ограничены.</p>${reflection}<div class="story-progress"><b>${cleared} / 8 глав</b><div><i style="width:${cleared/8*100}%"></i></div></div></div>
   ${ExpeditionLedger.header()}
   ${CampaignStory.chapters.map((chapter,i)=>{
    const a=CampaignStory.available("m"+i+"-arrival"),won=CampaignStory.isCleared(i),isRead=CampaignStory.isSeen("m"+i+"-arrival");const decision=decisions[i];
    return `<article class="story-journal-card ${a?"":"story-journal-locked"}"><div class="story-journal-title"><b>${esc(chapter.name)}</b><span>${won?"✓ ПРОЙДЕНО":a?"ОТКРЫТА":"🔒 ЗАКРЫТА"}</span></div><h3>${esc(chapter.title)}</h3><p>${a?esc(chapter.goal):"Открой эту землю, чтобы прочитать её главу."}</p>${won?`<aside>${esc(chapter.clue)}</aside>`:""}${a?`<aside><b>✧ ${esc(ChapterJourney.definition(i).goal)}</b><p>${esc(ChapterJourney.definition(i).lore)}</p>${ChapterJourney.record(i)?`<small>✓ ${esc(ChapterJourney.recordedLabel(i))} · поручение записано</small>`:`<small>+${ChapterJourney.amount(i)} ◈ при первой победе после выполнения. Не требуется для открытия следующей земли.</small>`}</aside>`:""}${decision?`<aside><b>✧ ${esc(decision.name)} · РЕШЕНИЕ</b><p>${esc(decision.decision)}</p><small>${decision.resolved?"✓ ":""}${esc(decision.outcome)}</small></aside>`:""}${i===0?Object.keys(ChapterJourney.forestReplayRecords()).map(key=>`<aside><b>✧ ${esc(ChapterJourney.forestScout.outcomes[key].label)}</b><p>${esc(ChapterJourney.forestScout.outcomes[key].lore)}</p></aside>`).join(""):""}${i===1&&ChapterJourney.replayRecord()?`<aside><b>✧ ${esc(ChapterJourney.caveEcho.label)}</b><p>${esc(ChapterJourney.caveEcho.lore)}</p></aside>`:""}${i===2&&ChapterJourney.villageReplayRecord()?`<aside><b>✧ ${esc(ChapterJourney.villageDebt.label)}</b><p>${esc(ChapterJourney.villageDebt.lore)}</p></aside>`:""}${i===2&&typeof VillageWitnesses!=="undefined"&&VillageWitnesses.saved().length?`<aside>Память деревни · ${VillageWitnesses.saved().length}/2: ${esc(VillageWitnesses.label())}. Их свечи горят у мемориала.</aside>`:""}
     ${i===3?Object.keys(ChapterJourney.swampReplayRecords()).map(key=>`<aside><b>✧ ${esc(ChapterJourney.swampCrossing.outcomes[key].label)}</b><p>${esc(ChapterJourney.swampCrossing.outcomes[key].lore)}</p></aside>`).join(""):""}${i===4?Object.keys(ChapterJourney.fortressReplayRecords()).map(key=>`<aside><b>✧ ${esc(ChapterJourney.fortressCache.outcomes[key].label)}</b><p>${esc(ChapterJourney.fortressCache.outcomes[key].lore)}</p></aside>`).join(""):""}${i===6?Object.keys(ChapterJourney.necropolisReplayRecords()).map(key=>`<aside><b>✧ ${esc(ChapterJourney.necropolisRetinue.outcomes[key].label)}</b><p>${esc(ChapterJourney.necropolisRetinue.outcomes[key].lore)}</p></aside>`).join(""):""}${i===7?Object.keys(ChapterJourney.abyssReplayRecords()).map(key=>`<aside><b>✧ ${esc(ChapterJourney.abyssGates.outcomes[key].label)}</b><p>${esc(ChapterJourney.abyssGates.outcomes[key].lore)}</p></aside>`).join(""):""}${i===6&&typeof NecropolisEpitaphs!=="undefined"&&NecropolisEpitaphs.saved().length?'<aside><b>Надписи царского склепа · 3/3</b>'+NecropolisEpitaphs.saved().map(v=>'<p><b>'+esc(v.title)+'</b><br>'+esc(v.text)+'</p>').join("")+'</aside>':""}${ExpeditionLedger.entry(i)}<div class="story-journal-links"><button onclick="StoryUI.read('m${i}-arrival')" ${a?"":"disabled"}>${isRead?"ПЕРЕЧИТАТЬ":"НАЧАЛО"}</button><button onclick="StoryUI.read('m${i}-clear')" ${won?"":"disabled"}>${i===7&&!CampaignStory.ending()?"ВЫБОР ФИНАЛА":"СВИДЕТЕЛЬСТВО"}</button></div></article>`;
   }).join("")}
   ${CampaignStory.isSeen("first-death")?'<button class="full" onclick="StoryUI.read(\'first-death\')">✧ ПЕРВОЕ ВОЗВРАЩЕНИЕ У КОСТРА</button>':""}
   ${CampaignStory.ending()?'<button class="full" onclick="StoryUI.read(\'ending-'+CampaignStory.ending()+'\')">♛ ЭПИЛОГ · '+esc(CampaignStory.endings[CampaignStory.ending()].title)+'</button>':CampaignStory.isCleared(7)?'<button class="full start" onclick="StoryUI.read(\'m7-clear\')">ВЫБРАТЬ СУДЬБУ ПЕЧАТИ</button>':""}
   <button class="full start" onclick="StoryUI.backJournal()">${from==="pause"?"К ПАУЗЕ":from==="over"?"К ИТОГУ":"НАЗАД В МЕНЮ"}</button></section>`);return true;
 }
 function backJournal(){const from=journalFrom;journalFrom=null;if(from==="pause"&&state==="pause")pauseTab("game");else if(from==="over"&&state==="over")backRunSummary();else main();}
 GameEvents.on("story:present",request=>{
  if(request?.ownerId!=="solo"||request.pausePolicy!=="local-solo")return;
  present(request.sceneId,request.reason);
 });
 addEventListener("keydown",event=>{
  if(GuardianCinematic.active||!active||state!=="story")return;
  if(!["Escape","ArrowRight","ArrowLeft"].includes(event.code))return;
  event.preventDefault();event.stopImmediatePropagation?.();
  // Auto-repeat can arrive from movement or the key that just skipped the
  // introductory film. It is not a new decision to advance/finish a scene.
  if(event.repeat)return;
  if(event.code==="Escape")skip();else if(event.code==="ArrowRight")next();else prev();
 },true);
 return Object.freeze({next,prev,skip,choose,resolveConsequence,openJournal,backJournal,read:id=>present(id,"journal"),get active(){return active?.id||null;}});
})();
function openStoryJournal(){return StoryUI.openJournal();}
function startStoryRun(){
 if(state!=="menu"||!CampaignProgress.isUnlocked(map)||!readyToStartRun())return false;
 CampaignStory.requestJourney();startNormalRun();return true;
}

function retryStoryRun(){
 if(state!=="over"||!readyToStartRun())return false;
 CampaignStory.prepareRetry();start({cinematic:true});return true;
}
