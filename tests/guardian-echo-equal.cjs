const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
function profile(r,rich){r(`save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);save.campaign.victories.fill(1);save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};save.challengeUnlocked=true;save.health=save.damage=save.speed=${rich?10:0};save.morbius=${rich};save.clock=${rich};save.relics.ancientHeart=true;save.equippedRelic=${rich?'"ancientHeart"':'null'};save.shopTools={fateDice:${rich},collectorBell:${rich},blackFlask:${rich}};save.ranger=Object.fromEntries(Object.keys(save.ranger).map(k=>[k,${rich?8:0}]));save.classRanks={};for(const [id,d] of Object.entries(permanentClassDefinitions)){save.classRanks[id]={};for(const b of Object.values(d.branches))for(const [k,,,m] of b.nodes)save.classRanks[id][k]=${rich?'m':'0'};}save.chapterMastery={version:1,heroes:{}};if(${rich})for(let h=0;h<10;h++){save.chapterMastery.heroes[h]={};for(let m=1;m<8;m++)save.chapterMastery.heroes[h][m]={damage:8,health:8,armor:8};}`);}
const a=load(root),b=load(root),r=a.run,s=b.run;profile(r,false);profile(s,true);
function start(z,hero,map,tier,rule="equal"){z(`main();hero=${hero};map=${map};level=${tier};openChallenges();if(!trialBegin('echo',false,'${rule}'))throw Error("actual start");`);}
function snapshot(z){return JSON.parse(z(`JSON.stringify(Object.fromEntries(Object.entries(p).filter(([k,v])=>!["challenge"].includes(k)&&(["number","boolean","string"].includes(typeof v)||["shop","relic"].includes(k)))))`));}
const startZero=r('JSON.stringify(save)'),startRich=s('JSON.stringify(save)');
let cases=0;
for(let hero=0;hero<10;hero++)for(let map=0;map<8;map++)for(let tier=1;tier<3;tier++){
 start(r,hero,map,tier);start(s,hero,map,tier);
 assert(r('GuardianEcho.equal()&&heroUltimateUnlocked()&&p.relic.id===null&&p.shop.flask===1&&p.shop.bell===1&&p.shop.dice===1'));assert(s('GuardianEcho.equal()&&heroUltimateUnlocked()&&p.relic.id===null'));
 assert.deepEqual(snapshot(r),snapshot(s),`hero ${hero}, map${map}, tier${tier}`);
 assert.equal(r('JSON.stringify(save)'),startZero);assert.equal(s('JSON.stringify(save)'),startRich);
 cases++;
}
start(r,0,3,2,'legacy');start(s,0,3,2,'legacy');assert(!r('GuardianEcho.equal()||heroUltimateUnlocked()'));assert(s('!GuardianEcho.equal()&&heroUltimateUnlocked()&&p.relic.id==="ancientHeart"'));assert.notDeepEqual(snapshot(r),snapshot(s));
// Invalid rule does not start or leak into other trials; actual standard rule resets on Main.
r('main();hero=0;map=3;level=2;openChallenges()');assert(!r("trialBegin('dash',false,'equal')||trialBegin('echo',false,'unknown')"));assert(r("trialBegin('echo',false,'equal')&&GuardianEcho.equal()"));r('finish(false);retryStoryRun()');assert(r('GuardianEcho.equal()'));r('main();startNormalRun(false)');assert(!r('GuardianEcho.active()||GuardianEcho.equal()||heroUltimateUnlocked()'));
// Loaned tools use exactly the three existing legal once-per-run paths; no account unlock.
start(r,0,3,2);r("upgrade()");assert(a.get("panel").innerHTML.includes("Кости судьбы"));assert(r("RunShop.reroll()&&!RunShop.reroll()&&p.shop.dice===0"));r("resume();pause();p.hp=p.max*.5");assert(a.get("panel").innerHTML.includes("Колокол сборщика")||r("RunShop.pauseItems().includes('Колокол сборщика')"));assert(r("RunShop.activate('blackFlask')&&!RunShop.activate('blackFlask')&&p.shop.flask===0"));r("pause();gems.push({x:p.x+120,y:p.y,value:2})");assert(r("RunShop.activate('collectorBell')&&!RunShop.activate('collectorBell')&&p.shop.bell===0"));assert(!r("save.shopTools.fateDice||save.shopTools.collectorBell||save.shopTools.blackFlask"));assert(r("!save.morbius&&heroUltimateUnlocked()"));r("p.ultimateCharge=100;p.ultimateReady=true");assert(r("ultimate()&&p.ultimateCharge===0"));r("main();startNormalRun(false)");assert(!r("p.shop.dice||p.shop.flask||p.shop.bell||heroUltimateUnlocked()"));
// All eight real native summon/victory fixtures: equal records only, no trophy or economy changes.
const c=load(root),q=c.run;profile(q,false);
for(let m=0;m<8;m++){
 start(q,0,m,2);q("p.hp=p.max=2000;p.need=p.cool=1e9;spawnCD=9999;var before=JSON.stringify(save);time=179.98;update(.04);time=359.98;update(.04);var site=p.challenge.echo.site;var probe=null;for(let i=0;i<32&&!probe;i++){const a=i*Math.PI/16,x=site.x+Math.cos(a)*76,y=site.y+Math.sin(a)*76;if(!LocationGeometry.blocked(map,x,y,12)&&!LocationGeometry.firstBlock(map,x,y,site.x-x,site.y-y,12))probe={x,y};}if(!probe)throw Error('no legal approach');Object.assign(p,probe);while(dist(p,site)>40){let dx=site.x-p.x,dy=site.y-p.y,n=Math.hypot(dx,dy);mx=dx/n;my=dy/n;update(.04);}release();sideQuestUpdate(.01)");
 assert(q('sideQuestInteraction()&&guardianRun.enemy.echoTrial&&GuardianArena.active()'));
 q(`time=${420+m};hit(guardianRun.enemy,1e9);if(guardianRun.arm)hit(guardianRun.arm,1e9);completeGuardianVictory()`);
 assert(q('p.challenge.completed&&GuardianEcho.record(map,2,"equal").ms===Math.round(time*1000)&&!GuardianEcho.record(map,2)&&!save.trialSeals.echoSeal'));
 assert(q('var nowSave=JSON.parse(JSON.stringify(save)),oldSave=JSON.parse(before);delete nowSave.guardianEchoEqual;delete oldSave.guardianEchoEqual;JSON.stringify(nowSave)===JSON.stringify(oldSave)'));
}
assert(q('GuardianEcho.nightmareCount()===0&&!GuardianEcho.sealed()&&GuardianEcho.nightmareCount(GuardianEcho.records("equal"))===8'));
// Missed/cancel/death: no equal record, old regular record not rewritten.
const prior=q('JSON.stringify(save)');start(q,0,3,2);q('time=539.99;update(.04)');assert(q('state==="over"&&p.challenge.failed'));assert.equal(q('JSON.stringify(save)'),prior);
start(q,0,3,2);q('finish(false)');assert.equal(q('JSON.stringify(save)'),prior);
start(q,0,3,2);q('p.hp=0;update(.04)');assert.equal(q('JSON.stringify(save)'),prior);
const saved=JSON.parse(c.storage.get("grimborn_3d_solo_save_v1"));assert.equal(Object.keys(saved.guardianEchoEqual.maps).length,8);assert(!saved.guardianEcho&&!saved.trialSeals.echoSeal);
console.log(JSON.stringify({profileParity:cases,allEightNativeWins:true,zeroAccountUnchanged:true,maxAccountUnchanged:true,existingModeSeparate:true,realRetry:true,actualNormalReset:true,noNewTrophy:true,failedNoRecord:true,storageNamespace:true},null,2));
