const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
for(const viewport of [[390,844],[1024,768]]){
 const a=load(root,viewport),r=a.run;
 r('hero=2;level=0;map=0;start();p.crit=0;p.damage=30;p.leech=0;p.cool=999;p.need=1e9;spawnCD=999;nextBoss=999;enemies=[];let ledger=[];GameEvents.on("analytics:damage-dealt",q=>ledger.push(q));function target(big=false){const pos=Array.from({length:16},(_,i)=>({x:p.x+45*Math.cos(i*Math.PI/8),y:p.y+45*Math.sin(i*Math.PI/8)})).find(q=>!LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,0));const e={...pos,hp:5000,max:5000,type:0,dead:false,big,speed:0,damage:0,inv:0,hit:0,attackAnim:0};enemies=[e];return e;}let e=target();p.ice=1;p.hammer=1;weaponDefinitions.get("ice").fire(e);for(let i=0;i<20;i++)updatePlayerShots(.025)');
 assert(r('e.frozen>0&&ElementReactions.status(e).ice'));
 r('weaponDefinitions.get("hammer").fire(e);updateWeaponZones(.43)');
 assert.equal(r('ledger.at(-1).reaction'),"shatter");assert.equal(r('e.frozen'),0);assert(r('ledger.at(-1).appliedDamage>p.damage*(1.13+.20)*1.25'));
 assert.match(a.capture(()=>r("render()")),/РАСКОЛ/);
 r('hit(e,100,"hammer");');assert.equal(r('ledger.at(-1).appliedDamage'),100);
 // Genuine poison projectile and accepted fire impact.
 r('e=target();p.poison=1;weaponDefinitions.get("poison").fire(e);for(let i=0;i<20;i++)updatePlayerShots(.025);hit(e,100,"fire",{ownerId:"ally"});');
 assert.equal(r('ledger.at(-1).reaction'),'ignite');assert.equal(r('ledger.at(-1).ownerId'),'ally');assert.equal(r('ledger.at(-1).appliedDamage'),124);
 assert.match(a.capture(()=>r("render()")),/ВСПЫШКА/);
 // New poison hit cannot immediately re-proc; after real cooldown it can.
 r('hit(e,10,"poison");hit(e,100,"fire")');assert.equal(r('ledger.at(-1).appliedDamage'),100);
 r('time+=1.51;hit(e,100,"fire")');assert.equal(r('ledger.at(-1).appliedDamage'),124);
 r('time+=1.6;hit(e,5,"poison");time+=2.81;hit(e,100,"fire")');assert.equal(r('ledger.at(-1).appliedDamage'),100);
 // Boss cap and no phantom cold tag from manually set frozen state.
 r('e=target(true);hit(e,20,"ice");e.frozen=2;hit(e,100,"hammer");');assert.equal(r('ledger.at(-1).appliedDamage'),115);
 r('e=target();e.frozen=2;hit(e,100,"hammer");');assert.equal(r('ledger.at(-1).appliedDamage'),100);
 // Immunity gates retain their previous behavior, including fully absorbed damage.
 r('e=target();e.immortalBy={dead:false};hit(e,100,"poison");e.immortalBy.dead=true;hit(e,100,"fire")');assert.equal(r('ledger.at(-1).appliedDamage'),100);
 r('e=target();e.type=1;e.ghostPhase=1;hit(e,100,"poison");e.ghostPhase=0;hit(e,100,"fire")');assert.equal(r('ledger.at(-1).appliedDamage'),100);
 r('e=target();e.nightShieldUntil=time+5;e.nightShield=500;hit(e,100,"poison");e.nightShield=0;hit(e,100,"fire")');assert.equal(r('ledger.at(-1).appliedDamage'),100);
 // Real map geometry: one valid poison mark, then physically blocked fire.
 r('e=target();hit(e,5,"poison");let wall=LocationGeometry.query(map,p.x-1200,p.y-1200,p.x+1200,p.y+1200).find(q=>q.w>8&&q.h>8);p.x=wall.x-10;p.y=wall.y+wall.h/2;e.x=wall.x+wall.w+10;e.y=p.y;');
 assert(r('LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0)!==null'));
 r('hit(e,100,"fire")');assert.equal(r('ledger.at(-1).appliedDamage'),100);
 // Reaction-caused lethal damage emits exactly one damage record and kill, capped by HP.
 r('p.x=0;p.y=0;e=target();hit(e,1,"poison");e.hp=110;let records=ledger.length,k0=kills,g0=gems.length;hit(e,100,"fire",{ownerId:"ally"});');
 assert(r('e.dead&&e.killOwnerId==="ally"&&kills===k0+1&&gems.length===g0+1&&ledger.length===records+1&&ledger.at(-1).appliedDamage===110'));
 r('pause();save.grimoireSynergy=true;openGrimoires("grimoireSynergy")');assert.match(a.get('panel').innerHTML,/СТИХИЙНЫЕ РЕАКЦИИ/);
 r('start();');assert(!r('ElementReactions.status(e)'));
 console.log("PASS actual index",viewport.join("x"),"projectile + hammer zone reactions, distinct render labels, cooldown, expiry, boss cap, ward/shield/phasing, walls, single kill and owner attribution, grimoire/reset");
}
