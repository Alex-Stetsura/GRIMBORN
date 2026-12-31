const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.join(__dirname,".."),before=process.argv[2];A(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",raw+";return load;")(require,__dirname);
const ids=[6,20,60,46,28,32,36,40],ordinary=[0,13,10,21,25,29,33,37];
let tested=0;
for(const view of [[390,844],[844,390]]){
 const now=load(root,view),old=load(before,view);
 for(const a of [now,old])a.run("var focusCasts=[];GameEvents.on('weapon:cast',ev=>{if(ev.kind==='arrow')focusCasts.push(ev.target)});");
 function setup(a,i){
  a.resetSeed();const r=a.run;
  r(`main();map=${i};hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});p.crit=0;p.range=240;p.cool=0;p.need=1e9;spawnCD=nextBoss=9999;enemies=[];clearProjectiles();time=150;focusCasts.length=0;
  function actorFor(type){let found=null;for(let i=0;i<220&&!found;i++){const n=enemies.length;if(map===0||type===10)spawn(false);else spawn(false,type);if(enemies.length>n){const e=enemies.at(-1);if(e.type===type)found=e;else enemies.pop();}}if(!found)throw Error("actual spawn failed "+map+"/"+type);return found;}
  var suitable=actorFor(${ids[i]});var front=actorFor(${ordinary[i]});enemies=[suitable,front];suitable.x=p.x+80;suitable.y=p.y;front.x=p.x+30;front.y=p.y;suitable.hp=suitable.max=2000;front.hp=front.max=2000;
  if(front.immortalBy===suitable){front.immortalBy=null;suitable.pendingShield=false;suitable.shieldTarget=null;}
  `);
  A(r("!LocationGeometry.projectileBlock(map,p.x,p.y,suitable.x-p.x,suitable.y-p.y,1)&&!LocationGeometry.projectileBlock(map,p.x,p.y,front.x-p.x,front.y-p.y,1)"));
 }
 function cast(a){const r=a.run;r("p.cool=0;clearProjectiles();focusCasts.length=0;updateWeapons(.04)");return JSON.parse(r("JSON.stringify({cast:focusCasts,shots:shots.map(b=>[b.kind,b.vx,b.vy,b.damage,b.life]),hp:[front.hp,suitable.hp],cool:p.cool})"));}
 for(let i=0;i<8;i++){
  for(const a of [old,now])setup(a,i);
  A.deepEqual(cast(now),cast(old),"default exact map "+i);A(now.run("focusCasts.length===1&&dist(focusCasts[0],front)<.01&&!ThreatPrimaryFocus.target"));
  const r=now.run;const saved=r("JSON.stringify(save)");
  A(!r("ThreatPrimaryFocus.toggle(true)"));r("pause();pauseTab('build')");A.match(now.get("panel").innerHTML,/ПРИОРИТЕТ ОБЫЧНОЙ АТАКИ/);
  A(r("ThreatPrimaryFocus.toggle(true)&&ThreatPrimaryFocus.selected()"));A.match(now.get("panel").innerHTML,/ПОМЕХИ · ПРИОРИТЕТ/);r("resume()");
  const chosen=cast(now);A(r("focusCasts.length===1&&dist(focusCasts[0],suitable)<.01&&ThreatPrimaryFocus.target===suitable"));
  A.equal(chosen.shots[0][3],cast(old).shots[0][3],"same damage");
  A.equal(r("JSON.stringify(save)"),saved,"run-local mode");
  r("front.x=p.x+12");cast(now);A(r("!ThreatPrimaryFocus.target&&dist(focusCasts[0],front)<.01"));r("front.x=p.x+30");
  // hidden, outside numeric range, immune and dead must fallback normally.
  r("var targetHome={x:suitable.x,y:suitable.y};suitable.x=p.x+W/2+45;suitable.y=p.y");cast(now);A(r("!ThreatPrimaryFocus.target&&dist(focusCasts[0],front)<.01"));
  r("Object.assign(suitable,targetHome);suitable.x=p.x+250;suitable.y=p.y");cast(now);A(r("!ThreatPrimaryFocus.target&&dist(focusCasts[0],front)<.01"));
  r("Object.assign(suitable,targetHome);suitable.immortalBy={dead:false}");cast(now);A(r("!ThreatPrimaryFocus.target&&dist(focusCasts[0],front)<.01"));r("suitable.immortalBy=null");
  r("suitable.dead=true");cast(now);A(r("!ThreatPrimaryFocus.target&&dist(focusCasts[0],front)<.01"));
  r("main();map="+i+";hero=2;start();");A(!r("ThreatPrimaryFocus.selected()"));tested++;
 }
 // The same optional change must use each real class primary path.
 for(let id=0;id<10;id++){
  const r=now.run;
  r(`main();map=1;hero=${id};level=0;save.campaign.unlocked.fill(true);save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start({cinematic:false});p.crit=0;p.cool=0;p.need=1e9;spawnCD=nextBoss=9999;enemies=[];clearProjectiles();time=150;
  var special=actorFor(20),near=actorFor(13);enemies=[special,near];special.x=p.x+65;special.y=p.y-15;near.x=p.x+32;near.y=p.y+12;special.hp=special.max=2000;near.hp=near.max=2000;
  var anyCast=[];if(!globalThis.priorityAuditHook){globalThis.priorityAuditHook=true;GameEvents.on("weapon:cast",ev=>{if(ev.target)anyCast.push(ev.target)});}
  pause();ThreatPrimaryFocus.toggle(true);resume();updateWeapons(.04);
  `);
  A(r("ThreatPrimaryFocus.target===special&&anyCast.some(t=>dist(t,special)<.01)"),"actual primary target class "+id);
 }
 // Actual XP theft beats a nearby shield-support priority.
 setup(now,3);const r=now.run;
 r("p.cool=999;p.inv=1e6;p.need=1e9;enemies=[suitable];suitable.x=70;suitable.y=0;p.x=p.y=0;suitable.lateCD=0;gems=Array.from({length:5},(_,i)=>({x:70+i,y:0,value:i%3+1}));for(let i=0;i<120&&!suitable.lateGems?.length;i++)update(1/60);var stolenCount=suitable.lateGems?.length||0;var witch=actorFor(24);witch.x=p.x+25;witch.y=p.y;suitable.x=p.x+65;suitable.y=p.y;enemies=[witch,suitable];p.cool=0;pause();ThreatPrimaryFocus.toggle(true);resume()");
 A(r("stolenCount>0&&ThreatPrimaryFocus.score(suitable)>ThreatPrimaryFocus.score(witch)"));cast(now);A(r("ThreatPrimaryFocus.target===suitable&&dist(focusCasts[0],suitable)<.01"));
 // Ordinary terrain blocks this deliberate override even for magic classes.
 r("pause();ThreatPrimaryFocus.toggle(false);resume();main();map=6;hero=1;start();p.range=360;spawnCD=9999;var wall=LocationGeometry.cell(6,0,0).blocks.find(o=>o.kind==='cryptWall');p.x=wall.x+wall.w/2;p.y=wall.y-55;enemies=[];var behind=actorFor(36);behind.x=p.x;behind.y=wall.y+wall.h+40;var close=actorFor(33);close.x=p.x+20;close.y=p.y;enemies=[behind,close];pause();ThreatPrimaryFocus.toggle(true);resume()");
 A(r("!!LocationGeometry.firstBlock(map,p.x,p.y,behind.x-p.x,behind.y-p.y,0)&&!ThreatPrimaryFocus.eligible(behind)&&ThreatPrimaryFocus.choose(close)===close"));
 // The existing boss-priority switches remain exclusive.
 r("main();map=0;hero=2;start();spawn(true);var rb=enemies.at(-1);pause();ThreatPrimaryFocus.toggle(true)");A(r("ThreatPrimaryFocus.selected()&&RecurringPrimaryFocus.toggle(true)&&!ThreatPrimaryFocus.selected()&&RecurringPrimaryFocus.selected()"));
 A(r("ThreatPrimaryFocus.toggle(true)&&ThreatPrimaryFocus.selected()&&!RecurringPrimaryFocus.selected()"));
 r("main();map=0;start({expedition:true});pause()");A(!r("ThreatPrimaryFocus.toggle(true)"));A(!now.get("panel").innerHTML.includes("ПРИОРИТЕТ ОБЫЧНОЙ АТАКИ"));
}
console.log("PASS",tested,"actual region/viewport priority configurations and 20 actual class casts with default exact parity, hidden/immune/outside/dead fallback, real XP carrier, terrain, mutual exclusion and run reset");
