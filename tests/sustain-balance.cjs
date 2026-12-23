const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const a=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root),r=a.run;
r("main();hero=2;level=0;save.ranger={damage:0,rate:0,crit:0,revives:0,hp:0,regen:0,speed:0,armor:0,dodge:0,reflect:0};start()");
let normal=r("p.regen");r('buyRunRegen();p.shadowStep=4');assert(Math.abs(r("p.regen")-normal-.22)<1e-8);assert.equal(r("runDashCooldown()"),2);
for(const tier of [1,2]){
 r(`main();hero=2;level=${tier};start();let attempts${tier}=0;for(let i=0;i<20;i++)if(buyRunRegen())attempts${tier}++;`);
 assert.equal(r("attempts"+tier),tier===1?4:3);assert.equal(r("runRegenAvailable()"),false);
 assert(r("!getRunUpgradeOptions().some(o=>o[0]==='Регенерация')"));
 r("p.hp=p.max/2;p.inv=0;time=100;takeDamage(8);");
 assert(r("effectiveRegen()<p.regen&&p.woundUntil===time+sustainProfile().regenDelay"));
 r("time=p.woundUntil+.01");assert.equal(r("effectiveRegen()"),r("p.regen"));
 r("p.shadowStep=4;p.dash=0;dash()");assert(r("p.dash>2.5&&p.dash===runDashCooldown()"));
 r("for(let i=0;i<20;i++)buyRunSpeed()");assert.equal(r("p.runSpeedRank"),tier===1?5:4);
 r("p.hp=15;p.leech=.05;p.leechBudget=100;p.crit=0;var weak={x:1,y:0,hp:1,max:1,type:0,dead:false};hit(weak,100000)");
 assert(Math.abs(r("p.hp")-15.05)<1e-6,"no overkill-derived healing");
 const recovery=r("leechRecoveryRate()");assert(recovery<(tier===1?.7:.4));
}
r("main();level=2;save.ranger.regen=3;save.ranger.hp=3;save.ranger.damage=3;start();for(let i=0;i<20;i++)buyRunRegen()");
assert(r("p.regen>2&&p.runRegenRank===3&&p.max>=170&&p.damage>16"));
r("p.classLeechRecovery=.36;const beforeLeech=leechRecoveryRate();p.classLeechRecovery=0");assert(Math.abs(r("beforeLeech-leechRecoveryRate()")-.36)<1e-8);
assert(r("GuardianRules.profile(0,2).hp>GuardianRules.profile(0,1).hp&&GuardianRules.profile(0,1).hp>GuardianRules.profile(0,0).hp"));
console.log("PASS Strannik unchanged, run sustain/speed ranks, wound-time recovery, dash floor, actual HP leech, meta ranks preserve value, tier guardian scaling");
