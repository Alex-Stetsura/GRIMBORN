const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const fixture=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",fixture+"\nreturn load;")(require,__dirname);
for(const viewport of [[390,844],[844,390],[320,568]]){
 const a=load(root,viewport),r=a.run,get=a.get;
 const press=()=>get("dash").handlers.pointerdown({preventDefault(){}});
 r('main();hero=7;map=0;level=0;start({cinematic:true})');
 assert.equal(r("hero"),7);assert.equal(r("state"),"intro");assert(r('document.body.classList.contains("intro-active")'));
 press();assert.equal(r('p.dash'),0);
 r('finishRunIntroduction();spawnCD=nextBoss=9999;p.need=1e9;update(.035)');
 assert.equal(r('state'),'play');assert(!r('document.body.classList.contains("intro-active")'));assert(!get("dash").classList.contains("hidden"));assert.equal(get("dash").textContent,"РЫВОК");
 press();assert(r('p.dash>0&&Malkar.echo()'));r('update(.035)');assert.equal(get("dash").textContent,"НАЗАД");
 r('pause();resume();for(let i=0;i<8;i++)update(.035)');assert.equal(get("dash").textContent,"НАЗАД");press();assert(!r('Malkar.echo()'));
 r('update(.035)');assert(/^[0-9]+\.[0-9]$/.test(get("dash").textContent));
 r('p.dash=0;update(.035)');assert.equal(get("dash").textContent,"РЫВОК");
 // Actual menu/next hero intro/resume and back to Malkar never hide or rename ready dash.
 for(const h of [0,2,7]){r(`main();hero=${h};start({cinematic:true});skipRunIntroduction();spawnCD=nextBoss=9999;update(.035);pause();resume();update(.035)`);assert.equal(r('hero'),h);assert(!r('document.body.classList.contains("intro-active")'));assert(!get("dash").classList.contains("hidden"));assert.equal(get("dash").textContent,"РЫВОК");}
 console.log("PASS actual Malkar and two other hero intro/ready/dash/recall/cooldown/pause/resume/switch",viewport.join("x"));
}
