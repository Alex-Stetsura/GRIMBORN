const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
r("save.challengeHeroes={6:true}");
for(const h of [6,7,8])for(const tier of [0,1,2]){
 r(`main();hero=${h};level=${tier};start()`);
 assert.equal(r("hero"),h);
 assert(Math.abs(r("p.regen-balanceProfile().regen")-(tier===0?.18:0))<1e-8);
 assert.equal(r("p.max"),r("heroes[hero][1]"));
 assert.equal(r("p.speed"),r("heroes[hero][3]"));
}
for(const h of [0,1,2,3,4,5,9])for(const tier of [0,1,2])assert.equal(r(`heroInnateRegen(${h},${tier})`),h===1?.12:h===2?.10:0);
r("hero=6;level=0;main()");assert(a.get("panel").innerHTML.includes("+0.18 HP/с на Страннике"));
r("level=1;main()");assert(!a.get("panel").innerHTML.includes("+0.18 HP/с на Страннике"));
console.log("PASS specialist Wanderer-only sustain, unchanged HP/speed, hard tiers and all other classes");
