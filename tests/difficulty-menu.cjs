const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[320,568],[390,844],[1024,768]]){
 const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,viewport),r=a.run;
 r("enterOpening()");
 assert.equal(r("difficultyDebuffs(0).length"),0);
 assert(r("difficultyDebuffs(1).length===8&&difficultyDebuffs(2).length===8"));
 const initial=a.get("panel").innerHTML;
 assert.doesNotMatch(initial,/Ограничения Воин|Ограничения Кошмар|Ограничения Странник/);
 r("selectDifficulty(1)");let html=a.get("panel").innerHTML;
 assert.match(html,/Ограничения Воин/);assert.doesNotMatch(html,/Ограничения Кошмар|Ограничения Странник/);
 for(const label of ["Реген / ранг","После ранения","Вампиризм","Рывок","Скорость / ранг","Лечение ур./босс","Опыт","Враги"])assert(html.includes(label));
 r("selectDifficulty(2)");html=a.get("panel").innerHTML;
 assert.match(html,/Ограничения Кошмар/);assert.doesNotMatch(html,/Ограничения Воин/);
 r("selectDifficulty(0)");assert.doesNotMatch(a.get("panel").innerHTML,/Ограничения/);
 r("selectDifficulty(2);main()");assert.equal(r("level"),2);assert.doesNotMatch(a.get("panel").innerHTML,/Ограничения/);
 r("startNormalRun(false)");assert(r("state==='play'&&level===2"));
}
console.log("PASS difficulty details open only on selecting Warrior or Nightmare, live balance-backed descriptions, normal start, mobile/desktop markup");
