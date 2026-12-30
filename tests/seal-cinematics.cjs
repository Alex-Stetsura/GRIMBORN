const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
for(const viewport of [[320,568],[390,844],[1024,768]]){
 const a=load(root,viewport),r=a.run;
 r('main();save.forest=true;save.ashlands=true;save.campaign.unlocked.fill(true);save.campaign.cleared.fill(false);');
 for(let i=0;i<8;i++){
  r('main();map='+i+';start();time=1800;nextBoss=1800;gold=100;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);');
  if(i===2){assert(!r("guardianRun.defeated"));assert.equal(r("GuardianCinematic.active"),null);r("hit(guardianRun.arm,1e9)");}
  assert(r("guardianRun.defeated"));assert(r("completeGuardianVictory()"));
  assert.equal(r("GuardianCinematic.active"),"seal");
  assert(r("save.campaign.cleared["+i+"]"));assert(r("save.story.cleared["+i+"]"));
  const durable=JSON.parse(a.storage.get("grimborn_3d_solo_save_v1"));
  assert(durable.campaign.cleared[i]);assert(durable.story.cleared[i]);assert(durable.gold>0);
  assert(!r("GuardianCinematic.play({map,hero,guardian:guardianRun.enemy})"),"a second event cannot replay the scene");
  const gs=r("JSON.stringify({gold:save.gold,kills,time,pHP:p.hp,cleared:save.campaign.cleared})");
  r("GuardianCinematic.update(1000);GuardianCinematic.update(3000);");
  assert.match(a.get("gcCaptionTitle").textContent,/Печать освобождена/);
  r("GuardianCinematic.update(4600);");assert.match(a.get("gcCaptionText").textContent,/поднимает печать/);
  r("GuardianCinematic.update(5800);");assert.match(a.get("gcCaptionText").textContent,/«.*»/);
  if(i<7){assert(a.get("gcRoute").textContent.includes(r("CampaignProgress.maps["+String(i+1)+"].name")));r("GuardianCinematic.update(7900)");assert.match(a.get("gcCaptionTitle").textContent,/Новая глава/);}
  r("update(1);GuardianCinematic.skip();");
  assert.equal(r("JSON.stringify({gold:save.gold,kills,time,pHP:p.hp,cleared:save.campaign.cleared})"),gs);
  assert(!r("GuardianCinematic.active"));
  assert.equal(r("completeGuardianVictory()"),false);
  assert.equal(r("state"),"over");
  r("main();map="+i+";start();time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);if(guardianRun.arm&&!guardianRun.arm.dead)hit(guardianRun.arm,1e9);completeGuardianVictory()");
  assert(!r("GuardianCinematic.active"),"repeat victory does not force cinematic");
 }
 // Actual first narrative scenes and first death, plus explicit ending choice.
 r("main();map=0;CampaignStory.requestJourney();start();");
 assert.equal(r("StoryUI.active"),"m0-arrival");assert.equal(r("GuardianCinematic.active"),null);assert(r("GuardianCinematic.dialogueActive"));
 assert.match(a.get("panel").innerHTML,/data-speaker-icon="keeper"/);assert.match(a.get("panel").innerHTML,/storySceneCanvas/);
 r("GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4700)");assert.equal(r("GuardianCinematic.active"),null);assert.equal(r("StoryUI.active"),"m0-arrival");
 r("StoryUI.next()");assert.match(a.get("panel").innerHTML,/data-speaker-icon="hero"/);assert.match(a.get("panel").innerHTML,/data-icon="hero-/);
 r("StoryUI.skip();p.hp=0;finish(false)");assert.equal(r("StoryUI.active"),"first-death");assert(r("GuardianCinematic.dialogueActive"));
 r("GuardianCinematic.skip();StoryUI.skip();main();");
 // Per-speaker custom icon identities are stable and available on all scenes.
 for(const id of ["keeper","hero","scribe","warden","child","echo","king","regent"])assert(r("StoryPortraits.markup('"+id+"').includes('data-speaker-icon=')"));
 for(let i=1;i<8;i++){
  r("CampaignStory.emitScene('m"+i+"-arrival','solo','arrival')");
  assert.equal(r("GuardianCinematic.active"),null);assert(r("GuardianCinematic.dialogueActive"));r("GuardianCinematic.skip();StoryUI.skip();");
 }
 r("openStoryJournal();StoryUI.read('m7-clear');StoryUI.next();StoryUI.next()");
 assert(r("StoryUI.choose('keep')"));assert(r("GuardianCinematic.dialogueActive"));assert(r("save.story.ending==='keep'"));
 r("GuardianCinematic.skip();StoryUI.skip();StoryUI.backJournal()");
 assert.equal(r("GuardianCinematic.active"),null);
}
console.log("PASS actual 8 guardians/hand, atomic saved reward, staged pickup/read/route, no replay, auto/skip, 8 chapter cutscenes, first death + ending and 8 portraits across 3 viewports");
