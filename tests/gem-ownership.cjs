/* Actual encounter eater, Swamp marauder, shop bell, and player share one gem ledger.
 * A consumed crystal must not be collected again on the next engine update.
 * A carrier must never lose a gem to another thief while it owns it. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const a=new Function('require','__dirname',h+';return load;')(require,__dirname)(root,[390,844]),r=a.run;
const setup='main();hero=0;map=3;level=0;save.campaign.unlocked.fill(true);save.shopTools.collectorBell=true;start({cinematic:false});time=300;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;enemies=[];p.need=p.cool=1e9;p.hp=p.max=50000;p.inv=1e9;spawnCD=nextBoss=999999;p.xp=0;forceRandomEncounter(13);p.x=randomEncounter.x;p.y=randomEncounter.y;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,"accept");updateRandomEncounter(.01);var eater=randomEncounter.targets.find(m=>m.encounterElite&&!m.dead);if(!eater)throw Error("actual eater missing");';
for(const hz of [22,60]){
 r(setup+`var consumed={x:eater.x,y:eater.y,value:9};gems=[consumed];updateRandomEncounter(1/${hz});p.x=consumed.x;p.y=consumed.y;var prev=p.xp;`);
 A(r('consumed.used&&randomEncounter.stolen===9'));
 r(`update(1/${hz})`);A(r('p.xp===prev&&!gems.includes(consumed)'),"stolen gem cannot be collected a second time in the actual next update");
 r('var oldCount=gems.length;finishRandomEncounter(false);var recovered=gems.at(-1);');
 A(r('recovered.value===9&&gems.length===oldCount+1&&randomEncounter.stolen===0'));
 r(`p.x=recovered.x;p.y=recovered.y;var expected=CursedVows.gemXP(recovered.value*balanceProfile().xpScale*(1+p.xpBonus)*encounterModifier("xp"));update(1/${hz});var gain=p.xp-prev;update(1/${hz});`);A(r('Math.abs(gain-expected)<1e-8&&p.xp-prev===gain'));
 // Actual success grants the stolen raw value only through its normal encounter reward.
 r(setup+`consumed={x:eater.x,y:eater.y,value:7};gems=[consumed];updateRandomEncounter(1/${hz});p.x=consumed.x;p.y=consumed.y;prev=p.xp;update(1/${hz});`);
 A(r('p.xp===prev&&randomEncounter.stolen===7'));r('var awardXP=(randomEncounter.def.xp||0)+(randomEncounter.extraXP||0)+randomEncounter.stolen;finishRandomEncounter(true);var finalXP=p.xp;finishRandomEncounter(true);');A(r('finalXP-prev===awardXP&&p.xp===finalXP'));
 // A real marauder collects the five gems first; random encounter eater is moved
 // onto its carrier, and cannot steal held or newly returned objects.
 r(setup+`spawn(false,46);var marauder=enemies.at(-1);p.x=p.y=0;marauder.x=70;marauder.y=0;marauder.lateCD=0;gems=Array.from({length:5},(_,i)=>({x:70+i,y:0,value:i%3+1}));for(let i=0;i<${hz*2}&&(marauder.lateGems?.length||0)<5;i++){time+=1/${hz};updateEnemies(1/${hz});}var held=marauder.lateGems.map(q=>q.g);if(held.length!==5)throw Error("actual carry missing");`);
 r(`Object.assign(eater,{x:marauder.x,y:marauder.y});Object.assign(randomEncounter,{x:p.x,y:p.y});var free={x:eater.x,y:eater.y,value:4};gems.push(free);updateRandomEncounter(1/${hz});`);
 A(r('randomEncounter.stolen===4&&free.used&&held.every(g=>!g.used&&g.lateHolder&&gems.includes(g))'),"eater only claims unowned loose XP");
 r(`gems=held.slice();p.x=marauder.x-60;p.y=marauder.y;pause();`);A(r('p.shop.bell===1&&!RunShop.canBell()&&!RunShop.activate("collectorBell")&&p.shop.bell===1'),"bell charge is not spent on unavailable carried XP");
 r(`resume();marauder.frozen=2;time+=1/${hz};updateEnemies(1/${hz});eater.x=held[0].x;eater.y=held[0].y;Object.assign(randomEncounter,{x:p.x,y:p.y});updateRandomEncounter(1/${hz});`);
 A(r('held.every(g=>!g.used&&!g.lateHolder&&g.lateReturnUntil>time)&&randomEncounter.stolen===4'),"released crystals honor existing return protection");
 r('pause();');A(r('RunShop.canBell()&&RunShop.activate("collectorBell")&&p.shop.bell===0'),"collector bell can still attract returned crystals");
 console.log('PASS '+hz+'Hz actual eater ownership, failure/success one-time XP, held/protected loot, collector bell charge');
}
