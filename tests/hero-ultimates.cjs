const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(root),r=a.run;
r("save.morbius=false;save.gold=1000;shop()");assert(a.get("panel").innerHTML.includes("100 побеждённых врагов"));
r("start()");assert.equal(a.get("ultimate").classList.contains("hidden"),true);assert.equal(r("ultimate()"),false);
r("let kill=()=>{const e={x:p.x+8,y:p.y,type:0,hp:1,max:1,dead:false};hit(e,2);return e;};kill();");assert.equal(r("p.ultimateCharge"),0);
r("main();purchaseItem('morbius')");assert.equal(r("save.gold"),500);assert(r("save.morbius"));r("purchaseItem('morbius')");assert.equal(r("save.gold"),500);
assert(JSON.parse(a.storage.get("grimborn_test3_exp_save_v1")).morbius);
for(let id=0;id<4;id++){
 const b=load(root),r=b.run;
 r(`save.morbius=true;save.morbiusHero=true;hero=${id};start();spawnCD=999999;nextBoss=999999;p.need=1e9;p.cool=999;p.crit=0;let killsByAbility=0,stages=[],starts=0;GameEvents.on("enemy:death",e=>{if(e.killedByUltimate)killsByAbility++});GameEvents.on("player:ultimate",()=>starts++);GameEvents.on("player:ultimate-step",x=>stages.push(x.stage));`);
 assert.equal(r("p.ultimateCharge"),0);assert.equal(b.get("ultimate").classList.contains("hidden"),false);
 // No timer charge. Kill 99 enemies for real, then a boss or monster for #100.
 r("time=140;update(.03);");assert.equal(r("p.ultimateCharge"),0);
 r("let slain;for(let i=0;i<99;i++){slain={x:p.x+3,y:p.y,type:0,hp:1,max:1,dead:false};hit(slain,2);}");
 assert.equal(r("p.ultimateCharge"),99);assert.equal(r("ultimate()"),false);r("hit(slain,2)");assert.equal(r("p.ultimateCharge"),99);
 r("hit({x:0,y:0,type:0,hp:1,max:1},2,'normal',{ownerId:'another-player'})");assert.equal(r("p.ultimateCharge"),99);
 r("hit({x:0,y:0,type:0,hp:1,max:1},2)");assert.equal(r("p.ultimateCharge"),100);assert(r("p.ultimateReady"));
 r("enemies=[];for(let i=0;i<12;i++){const angle=i*Math.PI/6,rr=hero===0?65:80;enemies.push({x:p.x+Math.cos(angle)*rr,y:p.y+Math.sin(angle)*rr,type:0,hp:35,max:35,speed:0,damage:0,hit:0,bladeCD:0,dead:false,shootCD:99});}");
 assert(r("ultimate()"));assert.equal(r("ultimate()"),false);assert.equal(r("starts"),1);assert.equal(r("p.ultimateCharge"),0);
 // Pausing cannot consume ultimate time or produce effects.
 r("pause();let t0=time;update(2)");assert.equal(r("time"),r("t0"));r("resume()");
 r("for(let i=0;i<240;i++){time+=.04;anim+=.04;updateHeroUltimate(.04);if(i%25===0)render();}");
 assert(r("killsByAbility>0"),"actual kills for "+id);assert.equal(r("p.ultimateCharge"),0,"ultimate kills do not recharge");
 assert(r("stages.length>0"),"sound event and attack stages");assert.equal(r("p.ultimateState"),null);
 console.log(id,r("heroUltimateDef().name"),"kills:",r("killsByAbility"),"stages:",r("stages.join(',')"));
 r("let e={x:0,y:0,type:0,hp:1,max:1};hit(e,2);");assert.equal(r("p.ultimateCharge"),1);
 r("pause();pauseTab('build')");assert(b.get("panel").innerHTML.includes("1/100 убийств"));r("main();start()");assert.equal(r("p.ultimateCharge"),0);assert.equal(r("p.ultimateState"),null);
}
console.log("Single purchase, legacy save unlock, exact kill-based charge, four real unique attacks, player ownership, pause/reset and no self-recharge PASS");
