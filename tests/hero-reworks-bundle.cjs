const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("path.join(dir,'index.html')","path.join(dir,'play.html')");
const a=new Function("require","__dirname",harness+";return load")(require,__dirname)(root,[390,844]),r=a.run;
const fixture=fs.readFileSync(path.join(__dirname,"playtest-fixture.js"),"utf8");
const html=fs.readFileSync(path.join(__dirname,"playtest.html"),"utf8");assert.match(html,/id="archanitDemo"/);assert.match(html,/id="heraldDemo"/);
r(fixture);assert.equal(r("window.GrimbornQA"),undefined);
const before=a.storage.get("cb03");r("window.__qaStore=new Map();localStorage.setItem=(k,v)=>__qaStore.set(k,v);localStorage.getItem=k=>__qaStore.get(k)??null");r(fixture);
for(let f=0;f<4;f++){
 r("GrimbornQA.archanitDemo("+f+");render()");assert.equal(r("hero"),8);assert.equal(r("Archanit.stage(p)"),f);assert.equal(r("p.archanit.kills"),[0,70,220,520][f]);assert.equal(r("Archanit.allowWeb(p)"),f>=2);
}
r("p.dash=0;dash()");assert(r("p.archanit.pounce"));
r("GrimbornQA.heraldDemo();render()");assert.equal(r("hero"),9);assert(r("p.ultimateReady&&p.ultimateCharge===100"));
assert(r('HeraldShouts.request("terror")'));r("time+=.3;HeraldShouts.tick()");assert(r("p.heraldShouts.sharedUntil>time"));
r("pause();pauseTab('build')");assert.match(a.get("panel").innerHTML,/БОЕВЫЕ КРИКИ/);r("resume()");
assert.equal(a.storage.get("cb03"),before);assert(!r("HeroRoster.promoted()"));
console.log("PASS actual standalone play.html + QA-only fixture: four forms through native kill/time gates, pounce, real Herald controls/shout/ultimate charge, arsenal, production profile untouched.");
