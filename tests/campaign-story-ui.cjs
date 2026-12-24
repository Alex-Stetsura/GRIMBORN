const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[320,568],[390,844],[1024,768]]){
 const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,viewport),r=a.run;
 r("enterOpening()");
 let html=a.get("panel").innerHTML;
 assert.match(html,/GRIMVEIL/);assert.match(html,/Лес проклятых/);assert.match(html,/startStoryRun/);
 assert.doesNotMatch(html,/coop\.html|dashboard-gold|dashboard-map-strip|openHeroBuilds|openCursedVows|characterProgression|shop\(\)|openRelics|openChallenges|openGrimoires|openStoryJournal|bestiary\(\)|book\(\)/);
 assert.equal((html.match(/<button\b/g)||[]).length,7,"compact home only hero, selected land, three difficulties, play, settings");
 r("openCampaignMaps()");html=a.get("panel").innerHTML;
 for(const name of ["Лес проклятых","Пещера","Кровавая деревня","Мёртвые топи","Пепельная крепость","Собор Безмолвия","Некрополь королей","Трон Бездны"])assert(html.includes(name));
 assert.equal((html.match(/class="campaign-route-card /g)||[]).length,8);
 assert.match(html,/ЛОКАЦИИ/);assert.doesNotMatch(html,/gv-balance|Золото ×/);
 const money=r("save.gold");r("buyCampaignMap(7)");assert.equal(r("save.gold"),money);assert(!r("CampaignProgress.isUnlocked(7)"));
 r("selectCampaignMap(0);startStoryRun()");assert.equal(r("state"),"intro");
 r("skipRunIntroduction()");assert.equal(r("state"),"story");assert.equal(r("StoryUI.active"),"m0-arrival");
 assert.match(a.get("panel").innerHTML,/Ивена/);
 const safe=r("JSON.stringify({time,hp:p.hp,kills,gold})");
 r("update(1);update(10)");assert.equal(r("JSON.stringify({time,hp:p.hp,kills,gold})"),safe);
 r("StoryUI.next();StoryUI.prev();StoryUI.skip()");assert.equal(r("state"),"play");assert(r("save.story.seen['m0-arrival']"));
 // A peer-scoped request must not use the global solo presentation state.
 r("CampaignStory.emitScene('m1-arrival','remote-peer')");assert.equal(r("state"),"play");assert.equal(r("StoryUI.active"),null);
 r("pause();pauseTab('story')");assert.equal(r("state"),"pause");assert.match(a.get("panel").innerHTML,/ЛЕТОПИСЬ/);
 r("StoryUI.read('m0-arrival')");assert.equal(r("state"),"story");r("StoryUI.skip()");assert.equal(r("state"),"pause");assert.match(a.get("panel").innerHTML,/ЛЕТОПИСЬ/);
 r("StoryUI.backJournal();resume()");assert.equal(r("state"),"play");
 // Actual first guardian victory produces story evidence, without replacing
 // or re-crediting the existing result. Once dismissed, the normal result is shown.
 r("time=1800;nextBoss=1800;spawnFinalGuardian();hit(boss,1e9);completeGuardianVictory()");
 assert.equal(r("state"),"story");assert.equal(r("StoryUI.active"),"m0-clear");assert(r("save.story.cleared[0]"));
 r("StoryUI.skip()");assert.equal(r("state"),"over");assert.match(a.get("panel").innerHTML,/ПОБЕДА/);assert.match(a.get("panel").innerHTML,/ЛЕТОПИСЬ/);
 const gold=r("save.gold");r("openStoryJournal();StoryUI.read('m0-clear');StoryUI.skip();StoryUI.backJournal()");assert.equal(r("save.gold"),gold);assert.equal(r("state"),"over");
 r("main();startStoryRun();skipRunIntroduction()");assert.equal(r("state"),"play","completed arrival does not trap repeated runs");
 r("p.hp=0;finish(false)");assert.equal(r("state"),"story");assert.equal(r("StoryUI.active"),"first-death");r("StoryUI.skip();main()");
 // Continue a different chapter after a real defeat; the retry still belongs
 // to the campaign and therefore presents that chapter's victory scene.
 r("selectCampaignMap(1);startStoryRun();skipRunIntroduction();StoryUI.skip()");
 r("p.hp=0;finish(false)");assert.equal(r("state"),"over");
 r("retryStoryRun();skipRunIntroduction()");assert.equal(r("state"),"play");
 r("time=1800;nextBoss=1800;spawnFinalGuardian();hit(boss,1e9);completeGuardianVictory()");
 assert.equal(r("StoryUI.active"),"m1-clear");r("StoryUI.skip();main()");

 assert(!r("CampaignStory.choose('release')"));
 // Story final-choice guard tested independently of balancing/guardian
 // encounters on the new maps, which have their own integration suite.
 r("save.campaign.unlocked[7]=true;CampaignProgress.recordClear(7);openStoryJournal();StoryUI.read('m7-clear');StoryUI.next();StoryUI.next()");
 html=a.get("panel").innerHTML;for(const choice of ["Разбить Печать","Хранить добровольный огонь","Принять власть Бездны"])assert(html.includes(choice));
 r("StoryUI.choose('keep')");assert.equal(r("CampaignStory.ending()"),"keep");assert.equal(r("StoryUI.active"),"ending-keep");assert(!r("CampaignStory.choose('take')"));
 r("StoryUI.skip();StoryUI.backJournal()");assert.equal(r("state"),"menu");
 const stored=JSON.parse(a.storage.get("cb03"));assert.equal(stored.story.ending,"keep");assert(stored.story.seen["ending-keep"]);
 assert.equal(r("CampaignStory.chapters.length"),8);assert(r("CampaignStory.chapters.every((v,i)=>CampaignStory.scene('m'+i+'-arrival').lines.length>=4&&CampaignStory.scene('m'+i+'-clear').lines.length>=3)"));
}
console.log("PASS real index dashboard 8 selectable map cards, story arrival/skip, solo pause no damage/time, peer-safe event, journal, first actual guardian/defeat, return and final choices, durable story and 3 viewports");
