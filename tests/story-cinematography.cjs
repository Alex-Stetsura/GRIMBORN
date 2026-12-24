const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[320,568],[390,844],[1024,768]]){
 const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,viewport),r=a.run;
 r("main();save.forest=true;save.ashlands=true;save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);");
 const ids=[...Array.from({length:8},(_,i)=>["m"+i+"-arrival","m"+i+"-clear"]).flat(),"first-death","ending-release","ending-keep","ending-take"];
 for(const id of ids){
  r("main();CampaignStory.emitScene("+JSON.stringify(id)+",'solo','qa')");
  assert.equal(r("StoryUI.active"),id);
  assert(r("GuardianCinematic.dialogueActive"));
  assert.equal(r("GuardianCinematic.active"),null);
  assert(a.get("panel").classList.contains("story-film-mode"));
  const lines=JSON.parse(r("JSON.stringify(CampaignStory.scene("+JSON.stringify(id)+").lines)"));
  const durable=JSON.stringify(JSON.parse(a.storage.get("grimborn_test3_exp_save_v1")));
  for(let i=0;i<lines.length;i++){
   const [key,line]=lines[i];assert.equal(r("GuardianCinematic.dialogueDetails.speaker"),key);
   assert(a.get("panel").innerHTML.includes('data-speaker-icon="'+key+'"'));
   assert(a.get("panel").innerHTML.includes('storySceneCanvas'));if(i>0)assert(a.get("panel").innerHTML.includes("story-film continued"));
   r("GuardianCinematic.updateDialogue(2000);GuardianCinematic.updateDialogue(6000)");
   assert.equal(a.get("storyTyped").textContent,line);
   assert.equal(r("GuardianCinematic.dialogueDetails.cam"),r("GuardianCinematic.dialogueDetails.target"));
   assert.equal(r("GuardianCinematic.dialogueDetails.zoom"),1.66);
   if(i+1<lines.length)r("StoryUI.next()");
  }
  assert.equal(JSON.stringify(JSON.parse(a.storage.get("grimborn_test3_exp_save_v1"))),durable);
  r("StoryUI.skip()");assert(!r("GuardianCinematic.dialogueActive"));assert.equal(r("state"),"menu");
 }
 r("main();map=0;delete save.story.seen['m0-arrival'];startStoryRun();skipRunIntroduction()");
 const snap=r("JSON.stringify({time,hp:p.hp,gold,kills})");r("loop(4000);loop(4100);StoryUI.next();loop(4300)");assert.equal(r("JSON.stringify({time,hp:p.hp,gold,kills})"),snap);
 r("StoryUI.skip()");assert.equal(r("state"),"play");assert(!r("GuardianCinematic.dialogueActive"));
}
console.log("PASS 20 scenes × 3 viewports, every line/actor, progressive text, camera targets and safe skip, no duplicate modal or save writes, live game return");
