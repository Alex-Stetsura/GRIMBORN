const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root),r=a.run;
r("heroSelect()");assert.equal(r("selectHero(4)"),false);r("hero=4;start()");assert.equal(r("hero"),0);
r("save.challengeHeroes={4:true,5:true,6:true};save.morbius=true");
for(let id=4;id<7;id++){
 assert(r("selectHero("+id+")"));r("start();p.crit=0;enemies=[];let dummy"+id+"={x:p.x+40,y:p.y,type:0,hp:100,max:100,dead:false};enemies.push(dummy"+id+");shoot(dummy"+id+")");
 assert.equal(r("hero"),id);assert.equal(r("heroUnlocked(hero)"),true);
 if(id!==6)assert(r("dummy"+id+".hp<100"));else {assert.equal(r("shots[0].kind"),"hex");r("for(let i=0;i<20;i++)updatePlayerShots(.02)");assert(r("dummy6.hp<100"))}
 r("enemies=[];for(let i=0;i<12;i++){let angle=i*Math.PI/6;enemies.push({x:p.x+Math.cos(angle)*65,y:p.y+Math.sin(angle)*65,type:0,hp:35,max:35,dead:false})};p.ultimateReady=true");
 assert(r("ultimate()"));r("for(let i=0;i<240;i++){time+=.04;updateHeroUltimate(.04)}");assert.equal(r("p.ultimateState"),null);assert(r("enemies.some(e=>e.dead)"));
 console.log(id,r("heroUltimateDef().name"),"OK");
}
console.log("New hero tests PASS");
