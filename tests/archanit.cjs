const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),code=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",code+";return load;")(require,__dirname);
for(const vp of [[390,844],[844,390]]){
 const app=load(root,vp),r=app.run;
 function fresh(id=8,tier=0){r(`hero=${id};level=${tier};map=0;save.morbiusHero=true;chosenChallenge=null;start();gameSettings.particles=false;gameSettings.lighting=false;p.crit=0;p.damage=30;p.leech=0;p.need=1e9;p.regen=0;spawnCD=99999;nextBoss=99999;enemies=[];p.x=p.y=0;time=20;`);}
 fresh();assert.equal(r("heroes[8][0]"),"Арханит");assert.equal(r("Archanit.stage(p)"),0);assert.equal(r("Archanit.allowWeb(p)"),false);
 r('var e8={type:0,x:20,y:0,hp:500,max:500};enemies=[e8];for(let i=0;i<8;i++)hit(e8,1,"leinadClaw");');
 assert.equal(r("p.archanit.poison.get(e8).stacks"),3);
 const before=r("e8.hp");r("time+=.9;Archanit.update(.03)");assert(r("e8.hp")<before);const after=r("e8.hp");r("Archanit.update(.03)");assert.equal(r("e8.hp"),after,"no repeated tick at same clock");
 r('for(let i=0;i<35;i++){const e={type:0,x:30,y:0,hp:500,max:500};enemies.push(e);hit(e,1,"leinadClaw")}');assert(r("p.archanit.poison.size<=24"));
 r('var ghost={type:0,x:25,y:0,hp:500,max:500,immortalBy:{dead:false}};enemies.push(ghost);hit(ghost,1,"leinadClaw")');assert.equal(r("p.archanit.poison.has(ghost)"),false);
 r('var peer={type:0,x:10,y:0,hp:1,max:1};hit(peer,999,"leinadClaw",{ownerId:"peer"});GameEvents.emit("enemy:death",peer)');assert.equal(r("p.archanit.kills"),0);
 r('function die(n){for(let i=0;i<n;i++){const e={type:0,x:22,y:3,hp:1,max:1};hit(e,999,"leinadClaw");hit(e,999,"leinadClaw");GameEvents.emit("enemy:death",e);}}');
 r('die(70)');assert.equal(r("p.archanit.kills"),70);assert.equal(r("Archanit.stage(p)"),0,"time gate cannot be bypassed");
 r("time=90;update(.035)");assert.equal(r("Archanit.stage(p)"),1);assert.equal(r("Archanit.rate(p)"),.87);assert.equal(r("Archanit.allowWeb(p)"),false);
 r("die(150);time=270;update(.035)");assert.equal(r("Archanit.stage(p)"),2);assert.equal(r("Archanit.allowWeb(p)"),true);
 r('enemies=[];p.x=30;p.y=0;p.archanit.trail=[];p.archanit.nextTrail=0;Archanit.update(.035);var slowTest={type:0,x:30,y:0,hp:500,max:500};enemies=[slowTest];time+=.33;Archanit.update(.035)');assert(r("slowTest.webSlowUntil>time"));
 r("die(300);time=600;update(.035)");assert.equal(r("Archanit.stage(p)"),3);assert.equal(r("p.archanit.kills"),520);
 assert(r("p.archanit.cocoons.length<=4&&p.archanit.minions.length<=2&&p.archanit.trail.length<=8"));
 r('p.archanit.cocoons=[{x:p.x,y:p.y,born:time,expires:time+14}];p.hp=p.max*.5;const hpBefore=p.hp;Archanit.update(.035);');
 assert(r("p.hp>hpBefore&&p.hp-hpBefore<=p.max*.045+.00001"));assert.equal(r("p.archanit.cocoons.length"),0);
 r('p.archanit.cocoons=[{x:p.x,y:p.y,born:time,expires:time+14}];const hpAgain=p.hp;Archanit.update(.035)');assert.equal(r("p.hp"),r("hpAgain"),"heal cooldown");
 r('p.archanit.nextHeal=0;p.challenge={id:"noheal"};p.hp=p.max*.5;const nohealHp=p.hp;Archanit.update(.035)');assert.equal(r("p.hp"),r("nohealHp"),"no healing in blood vow");
 r('p.challenge=null;time+=4;p.archanit.cocoons=Array.from({length:4},()=>({x:p.x+30,y:p.y,born:time-4,expires:time+14}));p.archanit.minions=[];p.hp=p.max;Archanit.update(.035)');
 assert.equal(r("p.archanit.minions.length"),2);assert.equal(r("p.archanit.cocoons.length"),2);
 // A real native minion lethal hit credits once but cannot advance cocoon charge.
 r('p.archanit.cocoons=[];p.archanit.cocoonCharge=6;p.archanit.minions=[{x:p.x,y:p.y,dx:1,dy:0,born:time,expires:time+10,nextAttack:0,nextSearch:0,target:null}];var prey={type:0,x:p.x+10,y:p.y,hp:1,max:1};enemies=[prey];const k0=kills;Archanit.update(.035)');
 assert(r("prey.dead&&kills===k0+1"));assert.equal(r("p.archanit.cocoonCharge"),6);assert.equal(r("p.archanit.cocoons.length"),0);
 // Poison death similarly cannot create a cocoon. Scripted and boss deaths are excluded
 // from the ordinary mutation counter even when emitted by the official pipeline.
 r('p.archanit.minions=[];p.archanit.poison.clear();var toxic={type:0,x:p.x+10,y:p.y,hp:3,max:3};enemies=[toxic];hit(toxic,1,"leinadClaw");time+=.9;Archanit.update(.035)');
 assert(r("toxic.dead"));assert.equal(r("p.archanit.cocoonCharge"),6);assert.equal(r("p.archanit.cocoons.length"),0);
 r('const beforeSpecial=p.archanit.kills;for(const e of [{big:true},{trialJudge:true},{storyConsequence:true},{miniBoss:true},{finalGuardian:true},{morbiusBoss:true}]){e.dead=true;e.killOwnerId="solo";GameEvents.emit("enemy:death",e)}');
 assert.equal(r("p.archanit.kills"),r("beforeSpecial"));assert.equal(r("p.archanit.cocoonCharge"),6);
 r('p.archanit.cocoons=[{x:p.x,y:p.y,born:time,expires:time+14}];p.archanit.trail=[{x:p.x,y:p.y,born:time,expires:time+3,next:0}];morbiusFight=true;Archanit.update(.035);');
 assert(r("p.archanit.cocoons.length===0&&p.archanit.trail.length===0&&p.archanit.minions.length===0"));r("morbiusFight=false;Archanit.update(.035)");

 r('enemies=[];p.archanit.minions=[];p.archanit.cocoons=[];p.archanit.trail=[];p.archanit.poison.clear();p.hp=p.max;p.dash=0;p.dx=1;p.dy=0;time+=15;dash();');
 assert(r("!!p.archanit.pounce"));r('p.burst=0;p.x+=25;var target8={type:0,x:p.x+5,y:p.y,hp:500,max:500};enemies=[target8];Archanit.update(.035)');
 assert(r("target8.hp<500"));const pounceHP=r("target8.hp");r("Archanit.update(.035)");assert.equal(r("target8.hp"),pounceHP,"one landing hit");
 r('const beforeFatal=p.hp;p.inv=0;p.wardRank=0;p.armor=0;takeDamage(1e6,{type:0,x:p.x+1,y:p.y});');assert(r("p.hp<=0"),"fully mutated hero is mortal");
 r('save.classRanks.leinad.damage=3;save.heroBuilds["8"]="silkweaver";store()');const persisted=JSON.stringify([...app.storage.values()]);assert(!persisted.includes('"archanit"'));assert(!persisted.includes('"cocoonCharge"'));assert(r('save.classRanks.leinad.damage===3&&save.heroBuilds["8"]==="silkweaver"'));
 fresh(8,2);assert.equal(r("Archanit.stage(p)"),0);assert.equal(r("p.archanit.kills"),0);assert.equal(r("p.archanit.poison.size"),0);assert.equal(r("p.archanit.minions.length"),0);
 r('save.challengeUnlocked=true;chosenChallenge="noheal";hero=8;level=2;start();p.archanit.stage=3;p.hp=p.max*.5;const vowHp=p.hp;p.archanit.cocoons=[{x:p.x,y:p.y,born:time,expires:time+14}];Archanit.update(.035)');assert(r('p.challenge.id==="noheal"&&p.hp===vowHp'));
 fresh(2);assert.equal(r("p.archanit"),undefined);assert.equal(r("Archanit.rate(p)"),1);assert.equal(r("Archanit.mitigate(p,100)"),100);
 console.log("PASS",vp.join("×"),"native hit progression, timed mutation, poison caps/once, peer isolation, trail, cocoon/minion caps, healing/noheal/CD, dash AOE once, mortal, save/reset, other hero");
}
