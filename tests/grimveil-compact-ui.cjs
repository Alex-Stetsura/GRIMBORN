/* Actual index script entry. VM checks markup/actions/storage; actual browser
   responsive layout must also be verified by managed preview. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[320,568],[390,844],[844,390],[1024,768]]){
 const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,viewport),r=a.run;
 let html=a.get("panel").innerHTML;
 assert.match(html,/GRIMVEIL/);assert.match(html,/class="opening-screen"/);
 const initialGold=r("save.gold"),initialSave=r("JSON.stringify(save)");
 r("enterOpening()");html=a.get("panel").innerHTML;
 assert.match(html,/gv-home/);assert.equal((html.match(/<button\b/g)||[]).length,7);
 for(const action of ["heroSelect()","openCampaignMaps()","selectDifficulty(0)","selectDifficulty(1)","selectDifficulty(2)","startStoryRun()","openSettings()"])assert(html.includes('onclick="'+action+'"'),action);
 assert.doesNotMatch(html,/dashboard-gold|dashboard-map-strip|dashboard-nav|coop\.html|openHeroBuilds|openCursedVows|characterProgression|shop\(\)|openRelics|openChallenges|openGrimoires|openStoryJournal|bestiary\(\)|book\(\)|gv-run-reward/);
 r("heroSelect()");html=a.get("panel").innerHTML;assert.match(html,/gv-hero-feature/);assert.match(html,/data-icon="hero-0"/);assert.match(html,/НАЗАД В ГЛАВНОЕ МЕНЮ/);assert.doesNotMatch(html,/gv-balance|openHeroBuilds|В РАЗРАБОТКЕ|Кукловод/);assert.equal(r("HeroRoster.cards().filter(d=>d.group==='draft').length"),5);
 r("selectHero(2);main()");assert.match(a.get("panel").innerHTML,/Охотница/);
 r("openCampaignMaps()");html=a.get("panel").innerHTML;assert.equal((html.match(/class="campaign-route-card /g)||[]).length,8);assert.match(html,/gv-screen-head/);assert.doesNotMatch(html,/gv-balance|Золото ×|Восемь земель/);assert(r("selectCampaignMap(0)"));
 r("selectDifficulty(1)");assert.match(a.get("panel").innerHTML,/difficulty-debuffs/);r("selectDifficulty(0)");assert.doesNotMatch(a.get("panel").innerHTML,/difficulty-debuffs/);
 r("openSettings()");assert.match(a.get("panel").innerHTML,/НАСТРОЙКИ/);r("main()");
 assert.equal(r("save.gold"),initialGold);assert.equal(r("JSON.stringify(save)"),initialSave,"navigation changes no saved data");
 // Secondary functions remain present and unmodified even while hidden
 // from the home. Explicit direct calls exercise existing action paths.
 r("shop()");html=a.get("panel").innerHTML;assert.match(html,/gv-shop-item/);assert.match(html,/assets\/ui\/item-0.webp/);assert.match(html,/золота/);
 r("main();characterProgression()");assert.match(a.get("panel").innerHTML,/ПРОКАЧКА ПЕРСОНАЖЕЙ/);
 r("main();openRelics()");assert.match(a.get("panel").innerHTML,/РЕЛИКВИИ/);
 r("main();openStoryJournal()");assert.match(a.get("panel").innerHTML,/gv-journal-art art-0/);r("StoryUI.backJournal()");
 r("startStoryRun();skipRunIntroduction()");if(r("state")==="story")r("StoryUI.skip()");
 assert.equal(r("state"),"play");r("pause();pauseTab('build')");assert.match(a.get("panel").innerHTML,/gv-pause-screen/);assert.match(a.get("panel").innerHTML,/ТВОЙ АРСЕНАЛ/);r("pauseTab('game');resume()");assert.equal(r("state"),"play");
 console.log("PASS compact home, menus remain, safe navigation and actual story/run/pause",viewport.join("x"));
}
(async()=>{const {loadImage}=require("@napi-rs/canvas");for(let i=0;i<8;i++){const im=await loadImage(path.join(root,"assets/ui/chapter-"+i+".webp"));assert(im.width>=500&&im.height>=300);}for(let i=0;i<9;i++){const im=await loadImage(path.join(root,"assets/ui/item-"+i+".webp"));assert.equal(im.width,160);assert.equal(im.height,160);}console.log("PASS all 17 authentic WebP UI assets decode");})().catch(e=>{console.error(e);process.exit(1)});
