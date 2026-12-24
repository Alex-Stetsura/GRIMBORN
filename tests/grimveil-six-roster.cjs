const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
for(const entry of ["index.html","play.html"]){
 const a=load(root,[390,844],{entry,actualEdition:true,storage:{grimveil_test_save_v1:{gold:1000,challengeHeroes:{4:true,5:true,6:true},classRanks:{ashas:{damage:3}},morbiusHero:false}}}),r=a.run;
 assert.equal(r("JSON.stringify(HeroRoster.liveIds())"),JSON.stringify([0,1,2,3,8,9]));
 assert.equal(r("JSON.stringify(HeroRoster.archiveIds())"),JSON.stringify([4,5,6,7]));
 assert.equal(r("heroes.length"),10);assert.equal(r("save.classRanks.ashas.damage"),3);
 r("enterOpening();heroSelect()");let html=a.get("panel").innerHTML;
 for(let name of ["Варвар","Некромант","Охотница","Морбиус","Арханит","Глашатай"])assert(html.includes(name),name);
 for(let name of ["Берсерк","Проклятый рыцарь","Ведьма","Заклинатель","Кукловод"])assert(!html.includes(name),name);
 assert(html.includes("Найдите Морбиуса"));assert.equal(r("heroUnlocked(3)"),false);
 for(let id of [4,5,6,7,10,11,12,13,14]){assert.equal(r("heroUnlocked("+id+")"),false);assert.equal(r("selectHero("+id+")"),false);}
 r("save.morbiusHero=true;heroSelect();selectHero(3)");assert.equal(r("hero"),3);
 r("main();hero=7;start()");assert.equal(r("hero"),0);assert.equal(r("save.classRanks.ashas.damage"),3);
 assert.equal(JSON.parse(r("JSON.stringify(save.challengeHeroes)"))[4],true);
 console.log("PASS",entry,"exact six live classes, old code and progress preserved, legacy/draft selection blocked, Morbius previous unlock required");
}
