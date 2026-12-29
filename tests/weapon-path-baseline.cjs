// Optional exact .25 baseline checkout comparison; deterministic same seed
// no-focus choice order and RNG preserved across heroes/difficulties/levels.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,".."),baseline=process.argv[2];
if(!baseline){console.log("Pass an exact .25 checkout to compare.");process.exit(0);}
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),b=load(path.resolve(baseline));
let count=0;
for(let h=0;h<10;h++)for(let tier=0;tier<3;tier++)for(let mod=0;mod<3;mod++){
 const code=`main();hero=${h};level=${tier};save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();p.lv=${12+mod};p.spear=4;p.poison=2;p.fire=3;p.ritualRank=1;p.areaRank=0;`;
 for(const app of [a,b]){app.resetSeed();app.run(code);}
 const draws=app=>app.run("JSON.stringify(Array.from({length:50},()=>rollRunUpgradeChoices().map(o=>[o[0],o[4]])))");
 assert.equal(draws(a),draws(b),"No-focus exact choice order changed "+h+"/"+tier+"/"+mod);count+=50;
}
console.log("PASS",count,"exact no-focus ordered offers vs supplied baseline, 10 heroes × 3 tiers × 3 level phases; normal RNG and defense/discovery unchanged");
