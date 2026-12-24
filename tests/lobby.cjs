const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
for(const viewport of [[390,844],[320,568],[1280,720]]){
 const a=load(root,viewport),r=a.run;
 assert.equal(r("state"),"lobby");assert.match(a.get("panel").innerHTML,/КОСНИСЬ, ЧТОБЫ НАЧАТЬ/);assert(a.get("panel").classList.contains("opening-mode"));
 assert.match(a.get("panel").innerHTML,/Включить музыку заставки/);r("playOpeningMusic()");assert.equal(r("state"),"lobby");assert.equal(r("gameSettings.music"),true);r("enterOpening()");assert.equal(r("state"),"menu");assert(a.get("panel").classList.contains("dashboard-mode"));assert(!a.get("panel").classList.contains("opening-mode"));
 const menu=a.get("panel").innerHTML;for(const label of ["ОБЫЧНЫЙ ЗАБЕГ","ИСПЫТАНИЯ","Прокачка","Реликвии","Магазин","Бестиарий","Настройки","Пещера","Кровавая деревня"])assert(menu.includes(label));
 r("heroSelect();main();level=2;main();startNormalRun(false)");assert.equal(r("state"),"play");r("pause();main()");assert.equal(r("state"),"menu");
 assert(!a.get("panel").classList.contains("opening-mode"));
}
assert(fs.statSync(path.join(root,"src/lobby-art.svg")).size>1000);
console.log("PASS actual lobby to compact menu, every nav label, selection, start/back, 3 viewports");
