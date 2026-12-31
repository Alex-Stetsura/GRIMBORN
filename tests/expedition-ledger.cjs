const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
for(const view of [[390,844],[844,390]]){
 const a=load(root,view),r=a.run,html=()=>a.get("panel").innerHTML;
 r("main();save.campaign.unlocked.fill(true);save.gold=100;hero=0;");
 assertAll();
 function assertAll(){
  const initial=r("JSON.stringify(save)");
  A(r("ExpeditionLedger.progress().clears===0&&ExpeditionLedger.progress().risks===0"));
  A(r("StoryUI.openJournal()"));A.match(html(),/Записки экспедиций · 0\/8/);
  A(!html().includes("Список последнего дозора"));A(!html().includes("Сердце следа"));
  A.equal(r("JSON.stringify(save)"),initial);r("StoryUI.backJournal()");
  r("openCampaignMaps()");A.equal((html().match(/◇ Не исследовано/g)||[]).length,8);r("main()");
 }
 // All eight actual failure settlements preserve gold, no new lore and same
 // existing class/analytics/return machinery. All routes have unlocked maps.
 for(let id=0;id<8;id++){
  r(`main();map=${id};level=0;save.gold=100;hero=0;p={x:0,y:0,inv:0};Expedition.open();Expedition.begin();p.inv=0;takeDamage(1e6,{sourceTitle:'ПРОВЕРКА',kind:'contact',x:p.x,y:p.y});finish(false)`);
  A(r("state==='over'&&!!RunAnalytics.getReport()&&!!RunAnalytics.getSummary()"));
  const summary=html(),snap=r("JSON.stringify(save)");
  A.match(summary,/РАЗБОР ЗАБЕГА/);A.match(summary,/ПРОКАЧАТЬ: Варвар/);
  A(!summary.includes("ЗАПИСКИ ЭКСПЕДИЦИЙ"));A.equal(r("save.gold"),100);
  r("showRunAnalytics();backRunSummary()");A.equal(html(),summary);A(r("openRunDevelopment()&&backPostRunDevelopment()"));
  A.equal(html(),summary);A.equal(r("JSON.stringify(save)"),snap);A(!r("finish(false)"));A.equal(r("save.gold"),100);
 }
 // Complete a real focused Abyss expedition through authored interactions.
 r("main();map=7;hero=2;level=0;save.gold=100;Expedition.open();Expedition.begin();var q=Expedition.snapshot();spawnCD=9999;function at(s){p.x=s.x;p.y=s.y;time+=.04;Expedition.update(.04);if(!sideQuestInteraction())throw Error('cannot interact '+q.phase)}function relay(i){var s=q.sites[i];at(s);at(s.relay);at(s)};at(q.sites[0]);relay(1);sideQuestInteraction();");
 A(r("Expedition.choose('risk')"));r("relay(2);at(q.camp)");
 A(r("state==='over'&&save.expeditionAbyss.clears===1&&save.expeditionAbyss.risks===1"));
 const summary=html(),gold=r("save.gold"),report=r("RunAnalytics.getReport()");
 A.match(summary,/Сердце следа/);A.match(summary,/Записки: 1\/8 · риск: 1\/8/);A.match(summary,/ПРОКАЧАТЬ: Охотница/);A.match(summary,/ЗАПИСКИ ЭКСПЕДИЦИЙ/);
 A(r("StoryUI.openJournal()"));A.match(html(),/Отпечатки живых/);A.match(html(),/Сердце следа/);A.match(html(),/Записки экспедиций · 1\/8/);A(!html().includes("Прах связанных стражей"));r("StoryUI.backJournal()");A.equal(html(),summary);
 A(r("openRunDevelopment()"));A.match(html(),/ВЕРНУТЬСЯ К ИТОГУ ЗАБЕГА/);
 const price=r("classUpgradePrice(save.ranger.damage)");r("rangerPermanentBranch('damage');buyRangerUpgrade('damage',8,'damage');rangerPermanentMenu()");A(r("backPostRunDevelopment()"));A.equal(html(),summary);A.equal(r("save.gold"),gold-price);A.equal(r("RunAnalytics.getReport()"),report);A(!r("finish(true)"));A.equal(r("save.gold"),gold-price);
 // Record aggregation is read-only and does not reveal imported notes from
 // locked lands. Existing legacy Forest record has no invented masks.
 r("main();for(let i=0;i<8;i++){save[ExpeditionLedger.keys[i]]={clears:1,risks:0,best:1};}save.campaign.unlocked.fill(true)");
 const fixture=r("JSON.stringify(save)");
 A(r("ExpeditionLedger.progress().clears===8&&ExpeditionLedger.progress().risks===0&&ExpeditionLedger.progress().title==='ЛЕТОПИСЕЦ ВОСЬМИ ЗЕМЕЛЬ'&&ExpeditionLedger.record(0).clearMask===0"));
 r("StoryUI.openJournal()");A.match(html(),/ЛЕТОПИСЕЦ ВОСЬМИ ЗЕМЕЛЬ/);A.match(html(),/Список последнего дозора/);A(!html().includes("Последний знак капитана"));A.equal(r("JSON.stringify(save)"),fixture);r("StoryUI.backJournal()");
 r("for(const key of ExpeditionLedger.keys)save[key].risks=1;");A(r("ExpeditionLedger.progress().title==='ПЕРЕЖИВШИЙ ВСЕ ОБЕТЫ'"));
 r("StoryUI.openJournal()");A.match(html(),/ПЕРЕЖИВШИЙ ВСЕ ОБЕТЫ/);A.match(html(),/Последний знак капитана/);r("StoryUI.backJournal()");
 r("save.campaign.unlocked[7]=false");A(r("ExpeditionLedger.progress().clears===7&&ExpeditionLedger.progress().risks===7&&ExpeditionLedger.note(7)===''&&ExpeditionLedger.entry(7)===''"));
 r("main();characterProgression()");A(!html().includes("ВЕРНУТЬСЯ К ИТОГУ ЗАБЕГА"));
 console.log("PASS",view,"eight settlements, actual complete Abyss journal + class purchase, aggregate/locked read-only, no extra reward, exact summary");
}
