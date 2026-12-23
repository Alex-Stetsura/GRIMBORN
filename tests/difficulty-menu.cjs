const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[320,568],[390,844],[1024,768]]){
 const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,viewport),r=a.run;
 r("enterOpening()");
 assert.equal(r("difficultyDebuffs(0).length"),0);
 assert(r("difficultyDebuffs(1).length===8&&difficultyDebuffs(2).length===8"));
 const html=a.get("panel").innerHTML;
 assert.match(html,/Ограничения Воин/);assert.match(html,/Ограничения Кошмар/);assert.doesNotMatch(html,/Ограничения Странник/);
 for(const label of ["Реген / ранг","После ранения","Вампиризм","Рывок","Скорость / ранг","Лечение ур./босс","Опыт","Враги"])assert(html.includes(label));
 r("level=2;main()");assert(a.get("panel").innerHTML.includes("difficulty-active"));
 r("startNormalRun(false)");assert(r("state==='play'&&level===2"));
}
console.log("PASS difficulty details under Warrior and Nightmare only, live balance-backed descriptions, normal start, mobile/desktop markup");
