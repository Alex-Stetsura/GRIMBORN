const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
function make(save={gold:0}){
 const source=harness.replace(/ storage\.set\('grimborn_3d_solo_save_v1'[^\n]*\n storage\.set\('grimborn_3d_solo_settings_v1'[^\n]*\n/,` storage.set('grimborn_3d_solo_save_v1',${JSON.stringify(JSON.stringify(save))});\n storage.set('grimborn_3d_solo_settings_v1','{"music":false}');\n`);
 return new Function("require","__dirname",source+";return load;")(require,__dirname)(root,[390,844]);
}
const almost=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
for(let d=0;d<3;d++){
 const a=make(),r=a.run;
 r(`main();hero=0;level=${d};map=0;start();encounterPlan=null;save.morbiusHero=true;spawnCD=1e9;p.hp=p.max=1e9;p.need=1e9;p.cool=1e9`);
 // Production tick and enemy death path. No fabricated reward for an unscheduled boss.
 r('spawn(true);hit(boss,1e9)');assert.equal(r('gold'),0);assert(!r('CampaignProgress.isUnlocked(1)'));
 for(let w=1;w<=9;w++){
  r(`nextBoss=${w*180};time=${w*180}-.001;update(.001);let paidBoss${w}=boss;hit(paidBoss${w},1e9)`);
  almost(r('gold'),[12,18,25][d]*w+[210,270,330][d]*(.001*w/1800));
  r(`GameEvents.emit("enemy:death",paidBoss${w});Economy.waveReward({...paidBoss${w}})`);
  almost(r('gold'),[12,18,25][d]*w+[210,270,330][d]*(.001*w/1800));
  assert(!r('CampaignProgress.isUnlocked(1)'));
 }
 // Add exactly the remaining time entitlement; cross 1800 once, cap forever.
 r('portalMode=false;Economy.tick(0,1800-.009);time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);');
 almost(r('gold'),[378,522,695][d]);
 r('Economy.tick(1800,3600);Economy.guardianReward();GameEvents.emit("enemy:death",guardianRun.enemy);completeGuardianVictory();');
 assert.equal(r("save.gold"),[378,522,695][d]);assert(r('CampaignProgress.isUnlocked(1)&&CampaignProgress.isCleared(0)&&!CampaignProgress.isUnlocked(2)'));
 r('finish(true)');assert.equal(r("save.gold"),[378,522,695][d]);
}
console.log("PASS actual nine scheduled waves: 378/522/695 full Forest yields, non-scheduled bosses excluded, one reward per wave, final cap and one seal.");
for(let m=0;m<8;m++){
 const a=make({gold:0,midas:true,forest:true,ashlands:true,campaign:{unlocked:Array(8).fill(true)}}),r=a.run;
 r(`map=${m};level=1;start();Economy.tick(0,1800)`);almost(r('gold'),270*[1,1.15,1.3,1.45,1.6,1.75,1.9,2][m]*1.25);
 r('let before=gold;Economy.grant(35);Economy.grant(20);Economy.grant(25)');almost(r('gold-before'),r('Economy.amount(35)+Economy.amount(20)+Economy.amount(25)'));
 assert(r('Economy.fullVictory(0)===378&&Economy.fullVictory(1)===522&&Economy.fullVictory(2)===695'));
}
const portalApp=make({gold:0,midas:true}),pr=portalApp.run;
pr('map=0;level=2;start();Economy.tick(0,1500);const early=gold;');
almost(pr('early'),275*1.25);
pr('portal={x:p.x,y:p.y};enterPortal();');assert(pr('portalMode&&gold===early'));
pr('Economy.tick(1500,1800);const preBoss=gold;Economy.grant(25);const afterAltar=gold;');
almost(pr('afterAltar-preBoss'),25*1.25*2);almost(pr('preBoss-early'),55*1.25*2);
pr('time=1619;nextBoss=1620;p.hp=p.max=1e9;p.need=1e9;spawnCD=1e9;update(1);const afterTime=gold;hit(boss,1e9);');
almost(pr('gold-afterTime'),25*1.25*2);pr('time=1800;nextBoss=1800;spawnFinalGuardian();const beforeFinal=gold;fixtureFinalHit(guardianRun.enemy,1e9);');
almost(pr('gold-beforeFinal'),140*1.25*2);pr('Economy.guardianReward();');almost(pr('gold-beforeFinal'),140*1.25*2);
console.log("PASS actual portal entry, old gold unchanged, all subsequent reward types multiplied exactly once.");
const village=make({gold:0,forest:true,ashlands:true}),v=village.run;
v('map=2;start();time=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);');assert(v('guardianRun.arm&&!guardianRun.defeated'));assert.equal(v('gold'),0);
v('hit(guardianRun.arm,1e9);Economy.guardianReward();completeGuardianVictory()');assert.equal(v('save.gold'),78);assert(v('CampaignProgress.isUnlocked(3)'));
console.log("PASS map multipliers, +25% Midas on all new earnings, two-part Village guardian single payout.");
const a=make({gold:5000}),r=a.run;
r('main();shop()');assert.match(a.get("panel").innerHTML,/20% → 15% → 10% → 5%/);assert.match(a.get("panel").innerHTML,/90 золота/);
r('purchaseItem("mapChart");purchaseItem("bestiary");purchaseItem("soulStone");purchaseItem("midas");purchaseItem("clock");purchaseItem("morbius");purchaseItem("grimoireSynergy");purchaseItem("grimoireBosses");purchaseItem("fateDice");purchaseItem("collectorBell");purchaseItem("blackFlask");');
assert.equal(r('save.gold'),5000-(90+100+180+450+450+500+140+160+240+260+300));
r('let before=save.gold;purchaseItem("soulStone");purchaseItem("midas");');assert(r('save.gold===before'));
assert.deepEqual(JSON.parse(r('JSON.stringify([0,1,2,3].map(q=>Economy.payout(100,false,q).earned))')),[80,85,90,95]);
r('let beforePurse=save.gold;purchaseItem("purse");purchaseItem("purse");purchaseItem("purse");purchaseItem("purse")');assert(r('save.gold===beforePurse-620&&save.purse===3'));
const stone=make({gold:0,soulStone:true}),s=stone.run;
s('main();map=0;start();p.x=300;p.y=120;gold=100;p.hp=0;finish(false)');assert(s('save.gold===80&&save.pendingSoul.gold===20&&save.soulStone'));
s('main();map=1;start();gold=200;p.hp=0;finish(false)');assert(s('save.gold===240&&save.pendingSoul.gold===20&&save.pendingSoul.map===0'));
s('main();map=0;start();');assert(s('soulCache&&p.x!==soulCache.x'));s('p.x=soulCache.x;p.y=soulCache.y;Economy.recover();Economy.recover()');assert(s('save.gold===260&&!save.pendingSoul&&save.soulStone'));
s('gold=60;finish(false)');assert(s('save.gold===308&&!save.pendingSoul')); // intentional quit, not death
s('main();map=0;start();gold=100;p.hp=0;finish(false)');assert(s('save.pendingSoul.gold===20&&save.soulStone'));
const migrated=make({gold:17,soulStone:false,pendingSoul:{map:0,x:12,y:15,gold:23},custom:true}).run;
assert(migrated('save.soulStone&&save.gold===17&&save.custom&&save.pendingSoul.gold===23'));
console.log("PASS prices, owned item/duplicate guard, purse 20/15/10/5%, permanent soul cache migration/recovery, no replacement or quit cache.");
const ranks=make({gold:100000,speed:10,ranger:{speed:8},classRanks:Object.fromEntries(["barbarian","morbius","berserker","cursedKnight","witch","ashas","leinad","chapaevsk"].map(k=>[k,{speed:8}])),morbiusHero:true,challengeHeroes:{4:true,5:true,6:true}}),u=ranks.run;
for(let h=0;h<10;h++){
 u(`main();hero=${h};start()`);almost(u('p.speed'),u(`heroes[${h}][3]*(${h===1?1.10:1.25})`));
}
assert.deepEqual(JSON.parse(u('JSON.stringify([PermanentSpeed.globalSteps,PermanentSpeed.classSteps].map(v=>v.every((x,i)=>i===0||x<v[i-1])))')),[true,true]);
assert(u('save.speed===10&&save.ranger.speed===8&&save.classRanks.barbarian.speed===8'));
u('main();shop()');assert.match(ranks.get("panel").innerHTML,/общий предел \+25%/);
u('characterProgression();classPermanentBranch("barbarian","health")');assert.match(ranks.get("panel").innerHTML,/15% из 15%/);
console.log("PASS all 10 starting movement ceilings, no lost ranks, diminishing exact UI, untouched base hero identity.");
for(const base of [8,10,12])for(let n=0;n<=8;n++){
 const f=u(`PermanentCombat.factor(${base},${n})`),t=u(`PermanentCombat.factor(${base},${n},true)`);
 assert(f<=Math.pow(1+base/100,n)+1e-8&&t>=Math.pow(1-base/100,n)-1e-8);
 if(n<=4){almost(f,Math.pow(1+base/100,n));almost(t,Math.pow(1-base/100,n));}else assert(f<Math.pow(1+base/100,n)&&t>Math.pow(1-base/100,n));
}
u('save.damage=10;save.health=10;save.ranger.damage=8;save.ranger.rate=8;save.ranger.crit=8;save.ranger.armor=8;hero=2;start()');
assert(u('p.speed===heroes[2][3]*1.25&&p.damage<20*1.5*1.12**8&&p.rate>.31*.9**8&&p.armor<=.55&&p.crit<=.65'));
console.log("PASS rank1–4 historical damage/attack, rank5–8 diminishing, maximum Ranger stats bounded; permanent HP, armor and core stat formulas unchanged.");
