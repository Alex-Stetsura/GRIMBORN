const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const root=path.resolve(process.argv[2]||path.join(__dirname,".."));
const a=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root),r=a.run;
const names=["Живучесть","Закалка","Регенерация","Броня","Вампиризм","Шаг тени","Страж рассвета","Лёгкая поступь"];
for(const tier of [0,1,2]){
 r(`main();hero=7;level=${tier};start();p.hp=35;p.regen=.68;p.armor=.14;p.leech=.02;p.speed=80;p.shadowStep=1;p.wardRank=1;p.classLeechRecovery=.15;p.cursedVow={id:"wisps"};time=10;p.woundUntil=11;`);
 for(const name of names){
  const before=r('JSON.stringify(p)');
  const preview=r(`runUpgradeDescription(getRunUpgradeOptions().find(o=>o[0]===${JSON.stringify(name)}))`);
  assert.equal(r("JSON.stringify(p)"),before,`preview pure ${tier}/${name}`);
  const metrics=r(`(()=>{const o=getRunUpgradeOptions().find(x=>x[0]===${JSON.stringify(name)});o[2]();return {hp:p.hp,max:p.max,regen:p.regen,armor:p.armor,leech:p.leech,rate:leechRecoveryRate(),dash:runDashCooldown(),ward:p.wardRank,speed:p.speed*CursedVows.movement()}})()`);
  const fmt=n=>Number(n.toFixed(2)).toLocaleString("ru-RU");
  const actual=name==="Живучесть"||name==="Закалка"?metrics.max:name==="Регенерация"?metrics.regen:name==="Броня"?metrics.armor*100:name==="Вампиризм"?metrics.rate:name==="Шаг тени"?metrics.dash:name==="Страж рассвета"?22-2*metrics.ward:Math.round(metrics.speed);
  assert(preview.includes(fmt(actual)),`preview ${tier}/${name} = ${preview} actual ${actual}`);
 }
}
r('main();hero=7;level=0;start();p.challenge={id:"noheal"}');assert(r('runUpgradeDescription(getRunUpgradeOptions().find(o=>o[0]==="Живучесть")).includes("без лечения")'));assert(r('!getRunUpgradeOptions().some(o=>o[0]==="Регенерация")'));
r('main();hero=7;level=0;start();p.hp=34;var prevRoll=rollRunUpgradeChoices;rollRunUpgradeChoices=()=>["Регенерация","Вампиризм","Шаг тени"].map(n=>getRunUpgradeOptions().find(x=>x[0]===n));upgrade()');
const html=a.get("panel").innerHTML;
const regenCard=html.match(/<b>Регенерация<\/b>[\s\S]*?<\/button>/)?.[0];
assert(regenCard,"actual regeneration card");
const previewRegen=r('runUpgradeDescription(getRunUpgradeOptions().find(o=>o[0]==="Регенерация"))');
assert(regenCard.includes(previewRegen),"exact current run regeneration preview");
assert(previewRegen.includes("HP/с"));
assert(html.includes("Здоровье 34 / "+r("Math.ceil(p.max)")));
assert(html.includes("Перезарядка рывка")&&html.includes("Лечение от урона"));
const regen=r("p.regen");r("selectSkill(0)");assert(Math.abs(r("p.regen")-regen-.22)<1e-8);r("selectSkill(0)");assert(Math.abs(r("p.regen")-regen-.22)<1e-8);
console.log("PASS actual preview and applied values for eight defence upgrades on three difficulties; no mutation, vow, no healing trial, real UI option, one selection");
