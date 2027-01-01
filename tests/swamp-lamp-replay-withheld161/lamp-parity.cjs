const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");const root=path.resolve(__dirname,".."),base=path.resolve(process.argv[2]),out=process.argv[3]||"/tmp/swamp-lamp-parity.json";
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const state=z=>z.run("JSON.stringify({p,sideQuest,sideSecret,route:RouteChoices.current,expedition:Expedition.snapshot(),save,time,anim,gold,state,markers:sideQuestMarkers(),chapter:ChapterJourney.target(),status:ChapterJourney.status()})");
const rows=[];
for(const view of [[390,844],[844,390]]){
 const a=load(root,view),old=load(base,view);
 function pair(code){for(const z of [a,old])z.run(code);A.equal(state(a),state(old));}
 function first(m,cleared=false){for(const z of [a,old])z.resetSeed();pair(`main();hero=0;map=${m};level=0;save.campaign.unlocked.fill(true);save.campaign.cleared.fill(${cleared});save.campaign.victories.fill(${cleared?1:0});ChapterReplayChoice.clear();startNormalRun(false)`);}
 for(let m=0;m<8;m++)for(const cleared of [false,true]){
  first(m,cleared);A(!a.run("sideQuest?.swampLamps"));A.equal(a.run("Math.random()"),old.run("Math.random()"));A.equal(a.capture(()=>a.run("render()")),old.capture(()=>old.run("render()")));rows.push({view,m,cleared,kind:"normal",exact:true});
 }
 for(const m of [0,1,2,4,5]){
  for(const z of [a,old])z.resetSeed();
  pair(`main();hero=0;map=${m};level=0;save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);save.campaign.victories.fill(1);openCampaignMaps();if(!ChapterReplayChoice.select(true))throw Error("old replay unavailable");startNormalRun(false)`);
  A.equal(a.run("Math.random()"),old.run("Math.random()"));A.equal(a.capture(()=>a.run("render()")),old.capture(()=>old.run("render()")));rows.push({view,m,kind:"old-replay",exact:true});
 }
 for(let m=0;m<8;m++){
  for(const z of [a,old])z.resetSeed();
  pair(`main();hero=0;map=${m};level=0;save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);save.campaign.victories.fill(1);start({expedition:true})`);
  A.equal(a.run("Math.random()"),old.run("Math.random()"));A.equal(a.capture(()=>a.run("render()")),old.capture(()=>old.run("render()")));rows.push({view,m,kind:"expedition",exact:true});
 }
 // Default old quest: same actual acceptance, positions, foes, native hold and reward.
 first(3,true);pair("p.x=sideQuest.x;p.y=sideQuest.y;encounterPlan=null;sideQuestUpdate(.04);if(!sideQuestInteraction()||!resolveSideQuest(sideQuest.id,true))throw Error('old quest offer');sideQuestUpdate(.04)");
 for(let i=0;i<3;i++)pair(`p.x=sideQuest.points[${i}].x;p.y=sideQuest.points[${i}].y;sideQuestUpdate(1.21)`);
 pair("for(const e of sideQuest.targets)if(!e.dead)hit(e,1e9,'normal');sideQuestUpdate(.04)");
 A(a.run("sideQuest.phase==='done'&&sideQuest.rewarded&&!ChapterJourney.swampReplayRecord()"));rows.push({view,m:3,kind:"old-quest-settlement",exact:true});
 // Selection not available before clear and only one explicit ordinary alternate.
 first(3,false);A(!a.run("ChapterReplayChoice.available(3)"));
 a.run("main();save.campaign.cleared[3]=true;save.campaign.victories[3]=1;openCampaignMaps();if(!ChapterReplayChoice.select(true))throw Error('valid select');start({expedition:true})");A(a.run("!ChapterReplayChoice.activeFor(3)&&!sideQuest?.swampLamps"));
 a.run("main();openCampaignMaps();ChapterReplayChoice.select(true);save.challengeUnlocked=true;chosenChallenge='dash';start()");A(a.run("!ChapterReplayChoice.activeFor(3)&&!sideQuest?.swampLamps&&!ChapterJourney.target()"));
 rows.push({view,m:3,kind:"selection-gates",exact:true});
}
fs.writeFileSync(out,JSON.stringify(rows,null,2));console.log("PASS",rows.length,"exact state/RNG/render commands and old native quest settlement cases");
