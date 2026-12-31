const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),harness=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',harness+';return load;')(require,__dirname),a=load(root),r=a.run;
for(let m=3;m<=7;m++){
 const first=21+(m-3)*4;r(`main();map=${m};start();time=${m===7?600:300};enemies=[];for(let i=0;i<400;i++)spawn();`);
 assert.equal(r('enemies.length'),400);assert(r(`enemies.every(e=>NightRules.roster(${m}).includes(e.type))`));
 assert(r(`NightRules.roster(${m}).every(id=>enemies.some(e=>e.type===id))`));
 r('enemies=[];spawn(true);spawn(true)');assert.equal(r('enemies.map(e=>e.type).join()'),`${first},${first+1}`);
 r('enemies=[];spawn(false,45);spawn(false,46)');assert.equal(r('enemies.length'),m===3?2:0);r('enemies=[];spawn(false,47);spawn(false,48)');assert.equal(r('enemies.length'),m===4?2:0);r('enemies=[];spawn(false,49);spawn(false,50)');assert.equal(r('enemies.length'),m===5?2:0);r('enemies=[];spawn(false,51);spawn(false,52)');assert.equal(r('enemies.length'),m===6?2:0);r('enemies=[];spawn(false,53);spawn(false,54)');assert.equal(r('enemies.length'),m===7?2:0);
}
assert(r('Array.from({length:100},(_,j)=>NightRules.typeFor(3,j/100,84)).every(id=>id!==45&&id!==46)'));
assert(r('Array.from({length:100},(_,j)=>NightRules.typeFor(3,j/100,100)).includes(45)&&!Array.from({length:100},(_,j)=>NightRules.typeFor(3,j/100,100)).includes(46)'));
r(`var qaReset=()=>{main();map=3;start();time=300;p.x=0;p.y=0;p.dx=1;p.dy=0;p.hp=p.max=1000;p.inv=0;p.burst=0;enemies=[];gems=[];};var qaMob=(id,x,y)=>{spawn(false,id);let e=enemies.at(-1);Object.assign(e,{x,y,lateCD:0,frozen:0,damage:10,attackAnim:0});return e;};var qaFrame=(hz)=>{time+=1/hz;p.inv=Math.max(0,p.inv-1/hz);updateEnemies(1/hz);};`);
let results=[];
for(const hz of [22,60]){
 r(`qaReset();var e45=qaMob(45,-85,0);qaFrame(${hz});`);assert(r('e45.lateWarn>0&&e45.lateMark.x===60'));
 // A retreating player is followed during initial warning, then mark locks.
 r(`p.x=20;qaFrame(${hz});`);assert.equal(r('e45.lateMark.x'),80);
 r(`while(e45.lateWarn>.48)qaFrame(${hz});var mark={...e45.lateMark};p.x=mark.x;p.y=mark.y+75;while(e45.lateWarn>0||e45.lateTravel>0)qaFrame(${hz});`);
 assert.equal(r('p.hp'),1000);assert(r('Math.hypot(e45.x-mark.x,e45.y-mark.y)<2'));assert.equal(r('e45.lateMark.x'),80);
 r(`qaReset();e45=qaMob(45,-85,0);qaFrame(${hz});while(e45.lateWarn>.48)qaFrame(${hz});p.x=e45.lateMark.x;p.y=e45.lateMark.y;while(e45.lateWarn>0||e45.lateTravel>0)qaFrame(${hz});`);assert(r('p.hp<1000&&p.hp>975'));
 // The marauder rapidly collects five real objects, not a fictional reward.
 r(`var lootSetup=()=>{qaReset();p.need=1e9;p.cool=1e9;spawnCD=nextBoss=999999;var e=qaMob(46,70,0);var list=Array.from({length:6},(_,i)=>({x:70+Math.cos(i*1.1)*i*4,y:Math.sin(i*1.1)*i*4,value:1+i%3}));var bossGem={x:72,y:4,value:20};gems=[...list,bossGem];return {e,list,bossGem};};var loot=lootSetup();var e46=loot.e;var initial=time;while((e46.lateGems?.length||0)<5&&time-initial<2)qaFrame(${hz});var pickupSeconds=time-initial;`);
 assert(r('pickupSeconds<1.2&&e46.lateGems.length===5&&gems.length===7&&!loot.bossGem.lateHolder&&loot.list.filter(g=>g.lateHolder).length===5&&loot.list.every(g=>gems.filter(q=>q===g).length===1)'));
 assert(r('e46.lateGather===0&&e46.lateCarry===7'));const takeTime=r('pickupSeconds');
 r(`var beforeEscape=e46.x;for(let i=0;i<${Math.ceil(hz*.65)};i++)qaFrame(${hz});`);assert(r('e46.x>beforeEscape+30&&e46.lateGems.length===5'));
 // A normal actual game update must not magnet-collect a carried object or
 // trim it as the oldest entry at the ordinary 350-object cap.
 r(`p.x=e46.x-35;gems.push(...Array.from({length:351},(_,i)=>({x:500+i%5,y:200,value:1})));var held=e46.lateGems.map(q=>q.g);update(1/${hz});`);assert(r('held.every(g=>gems.includes(g)&&!g.used&&g.lateHolder)'));
 // Walking chase: a faster actual player approaches, still no duplication.
 r(`gems=gems.filter(g=>loot.list.includes(g)||g===loot.bossGem);var chaseStart=time;while(e46.lateGems.length&&time-chaseStart<3){const dx=e46.x-p.x,dy=e46.y-p.y,n=Math.hypot(dx,dy)||1;p.x+=dx/n*p.speed/${hz};p.y+=dy/n*p.speed/${hz};qaFrame(${hz});}`);assert(r('!e46.lateGems.length&&held.every(g=>!g.lateHolder&&gems.includes(g)&&g.lateReturnUntil>time)'));
 // Timeout: follow at a safe 55-unit gap for the entire seven-second escape.
 r(`loot=lootSetup();e46=loot.e;while((e46.lateGems?.length||0)<5)qaFrame(${hz});held=e46.lateGems.map(q=>q.g);var carryStart=time;while(e46.lateGems.length&&time-carryStart<8){p.x=e46.x-55;p.y=e46.y;qaFrame(${hz});}var carryElapsed=time-carryStart;`);assert(r('carryElapsed>6.9&&carryElapsed<7.15&&!e46.lateGems.length&&held.every(g=>gems.filter(q=>q===g).length===1&&!g.lateHolder)'));
 // Retirement restores exact original coordinates; freezing drops all objects;
 // accepted lethal hit adds precisely one normal kill reward as before.
 for(const mode of ['retire','freeze','kill']){
  r(`loot=lootSetup();e46=loot.e;while((e46.lateGems?.length||0)<5)qaFrame(${hz});held=e46.lateGems.map(q=>q.g);var origins=e46.lateGems.map(q=>q.origin),oldKills=kills;${mode==='retire'?'retireEnemy(e46)':mode==='freeze'?`e46.frozen=2;qaFrame(${hz})`:'hit(e46,100000)'}`);
  assert(r('!e46.lateGems.length&&held.every(g=>!g.lateHolder&&gems.filter(q=>q===g).length===1&&g.lateReturnUntil>time)'));
  if(mode==='retire')assert(r('held.every((g,i)=>g.x===origins[i].x&&g.y===origins[i].y)&&gems.length===7&&kills===oldKills'));
  if(mode==='kill'){
   assert(r('e46.dead&&gems.length===8&&kills===oldKills+1'));
   r(`enemies=[];gems=held.slice();p.xp=0;p.need=1e9;var expectedXP=held.reduce((n,g)=>n+CursedVows.gemXP(g.value*balanceProfile().xpScale*(1+p.xpBonus)*encounterModifier('xp')),0);for(const g of held){p.x=g.x;p.y=g.y;update(1/${hz});}var gained=p.xp;update(1/${hz});`);
   assert(r('Math.abs(gained-expectedXP)<1e-8&&p.xp===gained&&held.every(g=>g.used)&&gems.length===0'));
  }
 }
 console.log('Marauder '+hz+'Hz: five crystals '+takeTime.toFixed(3)+'s, 7s retreat, chase, cap-safe, freeze/kill/retire all original rewards intact.');
 // Native crowd loop: 36 live ordinary bodies, switched targets, bounded clocks.
 r(`qaReset();p.hp=p.max=1000000;e45=qaMob(45,-85,0);e46=qaMob(46,45,0);gems=[{x:45,y:0,value:2}];for(let i=0;i<34;i++){const a=i*Math.PI*2/34;const m=qaMob(21+i%4,Math.cos(a)*160,Math.sin(a)*160);m.lateCD=0;}for(let i=0;i<${hz*8};i++){p.dx=Math.cos(i/${hz});p.dy=Math.sin(i/${hz});p.x+=p.dx*70/${hz};p.y+=p.dy*70/${hz};qaFrame(${hz});}`);
 assert(r('enemies.length<=36&&enemies.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y))&&p.hp>0'));
 // Fortress physical chain lock/sidestep and single real crossing hit.
 r(`qaReset();map=4;var e47=qaMob(47,-90,0);qaFrame(${hz});while(e47.lateWarn>.48){p.x=15;qaFrame(${hz});}var chain=e47.lateChain;`);assert(r('chain&&chain.x>40&&chain.a.y<chain.b.y'));
 r(`p.x=chain.x;p.y=chain.b.y+34;while(e47.lateWarn>0)qaFrame(${hz});for(let i=0;i<${Math.ceil(hz*.3)};i++)qaFrame(${hz});`);assert.equal(r('p.hp'),1000);assert(r('e47.lateChain===chain&&chain.life>0&&!chain.hit'));
 r(`p.x=chain.x;p.y=chain.y;qaFrame(${hz});`);assert(r('p.hp<1000&&chain.hit'));r(`var hpOnce=p.hp;for(let i=0;i<${Math.ceil(hz*.5)};i++){p.inv=0;qaFrame(${hz})}`);assert.equal(r('p.hp'),r('hpOnce'));
 r(`e47.frozen=2;qaFrame(${hz})`);assert(r('!e47.lateChain'));
 // A real physical projectile hits the intercepting enemy first, not protected
 // ally; shooting past the shield from a side position reaches the ally again.
 r(`qaReset();map=4;var archer=qaMob(26,110,0),e48=qaMob(48,65,58);archer.frozen=100;e48.hp=e48.max=1000;archer.hp=archer.max=1000;for(let i=0;i<${Math.ceil(hz*1.7)};i++)qaFrame(${hz});`);assert(r('e48.lateGuardTarget===archer&&e48.lateGuardBraced&&Math.abs(e48.y)<4&&e48.x<archer.x'));
 r(`var arrowTest=(x,y,target)=>{const dx=target.x-x,dy=target.y-y;const b={x,y,vx:dx*30,vy:dy*30,life:1,damage:12,pierce:1,kind:'arrow',hitTargets:[]};advancePlayerDirectShot(b,.1,buildEnemyGrid(enemies,[]),true);return b.hitTargets[0];};var oldGuard=e48.hp,oldAlly=archer.hp;var got=arrowTest(0,0,archer);`);assert(r('got===e48&&e48.hp<oldGuard&&archer.hp===oldAlly'));
 r(`got=arrowTest(110,90,archer);`);assert(r('got===archer&&archer.hp<oldAlly'));
 r(`archer.dead=true;qaFrame(${hz});`);assert(r('!e48.lateGuardTarget&&!e48.lateGuardBraced'));
 // Walls cancel the new chain before it can threaten a hidden player.
 r(`qaReset();map=4;var wall=LocationGeometry.cell(4,1,1).blocks.find(q=>q.kind==='fortWall');e47=qaMob(47,wall.x+wall.w/2,wall.y-14);p.x=wall.x+wall.w/2;p.y=wall.y+wall.h+14;qaFrame(${hz});`);assert(r('!e47.lateWarn&&!e47.lateChain'));
 r(`qaReset();map=4;p.hp=p.max=1000000;e47=qaMob(47,-90,0);e48=qaMob(48,65,58);for(let i=0;i<34;i++){const a=i*Math.PI*2/34;qaMob(25+i%4,Math.cos(a)*150,Math.sin(a)*150);}for(let i=0;i<${hz*8};i++){p.dx=Math.cos(i/${hz});p.dy=Math.sin(i/${hz});p.x+=p.dx*70/${hz};p.y+=p.dy*70/${hz};qaFrame(${hz});}`);assert(r('enemies.length<=36&&enemies.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y))&&p.hp>0'));
 // Cathedral: actual physical projectile is reflected once from the mirror's
 // committed front; the second shot and side shot can hit the actual body.
 r(`qaReset();map=5;p.x=-90;var e49=qaMob(49,0,0);e49.hp=e49.max=1000;qaFrame(${hz});while(e49.lateWarn>0)qaFrame(${hz});var oldMirror=e49.hp;var arrowAt=(x,y,target,pierce=1)=>{const dx=target.x-x,dy=target.y-y;const b={x,y,vx:dx*30,vy:dy*30,life:1,damage:12,pierce,kind:'arrow',hitTargets:[]};advancePlayerDirectShot(b,.1,buildEnemyGrid(enemies,[]),true);return b;};var reflected=arrowAt(-90,0,e49,3);`);
 assert(r('e49.hp===oldMirror&&!e49.lateMirrorReady&&e49.lateReflect&&reflected.life===0&&enemyShots.length===0'));
 r(`arrowAt(-90,0,e49);`);assert(r('e49.hp<oldMirror'));
 r(`while(e49.lateReflect)qaFrame(${hz});var bolt=enemyShots.find(q=>q.sourceType===49);`);assert(r('bolt&&bolt.vx<0&&Math.abs(bolt.vy)<.01'));
 r(`p.hp=p.max=1000;p.inv=0;for(let i=0;i<${Math.ceil(hz*.9)};i++)updateEnemyShots(1/${hz});`);assert(r('p.hp<1000&&p.hp>975'));
 r(`qaReset();map=5;p.x=-90;e49=qaMob(49,0,0);e49.hp=e49.max=1000;qaFrame(${hz});while(e49.lateWarn>0)qaFrame(${hz});oldMirror=e49.hp;arrowAt(0,90,e49);`);assert(r('e49.hp<oldMirror&&e49.lateMirrorReady&&!e49.lateReflect'));
 r(`arrowAt(-90,0,e49);p.y=35;while(e49.lateReflect)qaFrame(${hz});for(let i=0;i<${Math.ceil(hz*.9)};i++)updateEnemyShots(1/${hz});`);assert(r('p.hp===1000'));
 // Expanding real wave: warning locks, a standing player outside the gap is
 // struck once; stepping into the visible gap avoids the entire travelling ring.
 r(`qaReset();map=5;p.x=80;var e50=qaMob(50,0,0);qaFrame(${hz});while(e50.lateWarn>.48)qaFrame(${hz});var wave=e50.lateWave;var lockedGap=wave.gap;while(e50.lateWarn>0)qaFrame(${hz});while(e50.lateWave)qaFrame(${hz});`);assert(r('wave.hit&&wave.gap===lockedGap&&p.hp<1000&&p.hp>975'));
 r(`qaReset();map=5;p.x=80;e50=qaMob(50,0,0);qaFrame(${hz});while(e50.lateWarn>.48)qaFrame(${hz});wave=e50.lateWave;lockedGap=wave.gap;p.x=Math.cos(lockedGap)*75;p.y=Math.sin(lockedGap)*75;while(e50.lateWarn>0)qaFrame(${hz});while(e50.lateWave)qaFrame(${hz});`);assert(r('!wave.hit&&p.hp===1000&&wave.gap===lockedGap'));
 r(`qaReset();map=5;p.x=80;e50=qaMob(50,0,0);qaFrame(${hz});e50.frozen=2;qaFrame(${hz});`);assert(r('!e50.lateWave&&!e50.lateWarn'));
 // Cathedral physical cover protects against a committed wave through stone.
 r(`qaReset();map=5;var cw=LocationGeometry.cell(5,1,1).blocks.find(q=>q.kind==='cathedralWall');e50=qaMob(50,cw.x+cw.w/2,cw.y-25);e50.flankLane=0;p.x=e50.x+65;p.y=e50.y;qaFrame(${hz});while(e50.lateWarn>.48)qaFrame(${hz});wave=e50.lateWave;p.x=e50.x;p.y=cw.y+cw.h+25;while(e50.lateWarn>0)qaFrame(${hz});while(e50.lateWave)qaFrame(${hz});`);assert(r('!wave.hit&&p.hp===1000'));
 r(`qaReset();map=5;cw=LocationGeometry.cell(5,1,1).blocks.find(q=>q.kind==='cathedralWall');e49=qaMob(49,cw.x+cw.w/2,cw.y-25);p.x=e49.x;p.y=cw.y+cw.h+25;qaFrame(${hz});`);assert(r('!e49.lateWarn&&!e49.lateMirror'));
 r(`qaReset();map=5;p.hp=p.max=1000000;e49=qaMob(49,-85,0);e50=qaMob(50,65,58);for(let i=0;i<34;i++){const a=i*Math.PI*2/34;qaMob(29+i%4,Math.cos(a)*150,Math.sin(a)*150);}for(let i=0;i<${hz*8};i++){p.dx=Math.cos(i/${hz});p.dy=Math.sin(i/${hz});p.x+=p.dx*70/${hz};p.y+=p.dy*70/${hz};qaFrame(${hz});}`);assert(r('enemies.length<=36&&enemies.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y))&&p.hp>0'));
 // Necropolis: a real low bone barrier catches exactly two physical shots,
 // has no artificial enemy/XP reward, and can be crossed by actual movement.
 r(`qaReset();map=6;var e51=qaMob(51,80,0);e51.hp=e51.max=1000;qaFrame(${hz});while(e51.lateWarn>0)qaFrame(${hz});var screen=e51.lateBarrier,oldBone=e51.hp,oldCount=enemies.length,oldGold=kills;`);assert(r('screen&&screen.hits===2&&screen.x>0&&screen.x<80'));
 r(`arrowAt(0,0,e51);`);assert(r('screen.hits===1&&e51.hp===oldBone'));
 r(`arrowAt(0,0,e51);`);assert(r('screen.hits===0&&!e51.lateBarrier&&e51.hp===oldBone&&enemies.length===oldCount&&kills===oldGold&&gems.length===0'));
 r(`arrowAt(0,0,e51);`);assert(r('e51.hp<oldBone'));
 r(`qaReset();map=6;e51=qaMob(51,80,0);qaFrame(${hz});while(e51.lateWarn>0)qaFrame(${hz});screen=e51.lateBarrier;var foot={x:screen.x-30,y:screen.y};LocationGeometry.move(map,foot,60,0,12);`);assert(r('Math.abs(foot.x-screen.x-30)<.01'));
 r(`var spell={x:0,y:0,vx:2600,vy:0,life:1,damage:12,pierce:1,kind:'magic',hitTargets:[]};var hpBefore=e51.hp;advancePlayerDirectShot(spell,.1,buildEnemyGrid(enemies,[]),false);`);assert(r('e51.hp<hpBefore&&screen.hits===2'));
 r(`for(let i=0;i<${Math.ceil(hz*5.2)};i++)qaFrame(${hz});`);assert(r('!e51.lateBarrier'));
 // Hourglass records actual body path and retraces it, attacking only at its
 // recorded origin. Each reverse step uses physical movement, not teleport.
 r(`qaReset();map=6;var e52=qaMob(52,-100,0);qaFrame(${hz});while(e52.lateRewind?.stage==='record')qaFrame(${hz});var rewind=e52.lateRewind;`);assert(r('rewind&&rewind.warn>0&&rewind.points.length>4&&Math.hypot(e52.x-rewind.origin.x,e52.y-rewind.origin.y)>18'));
 r(`p.x=rewind.origin.x;p.y=rewind.origin.y;p.hp=p.max=1000;p.inv=0;while(e52.lateRewind?.stage==='warn')qaFrame(${hz});var maxStep=0;while(e52.lateRewind){const x=e52.x,y=e52.y;qaFrame(${hz});maxStep=Math.max(maxStep,Math.hypot(e52.x-x,e52.y-y));}`);assert(r('Math.hypot(e52.x-rewind.origin.x,e52.y-rewind.origin.y)<2&&maxStep<=rewind.speed/'+hz+'+.01&&p.hp<1000&&p.hp>975'));
 r(`qaReset();map=6;e52=qaMob(52,-100,0);qaFrame(${hz});while(e52.lateRewind?.stage==='record')qaFrame(${hz});rewind=e52.lateRewind;p.x=rewind.origin.x;p.y=rewind.origin.y+45;p.hp=p.max=1000;p.inv=0;while(e52.lateRewind)qaFrame(${hz});`);assert(r('p.hp===1000&&Math.hypot(e52.x-rewind.origin.x,e52.y-rewind.origin.y)<2'));
 r(`qaReset();map=6;e52=qaMob(52,-100,0);qaFrame(${hz});e52.frozen=2;qaFrame(${hz});`);assert(r('!e52.lateRewind&&!e52.nightDash'));
 r(`qaReset();map=6;p.hp=p.max=1000000;e51=qaMob(51,-85,0);e52=qaMob(52,65,58);for(let i=0;i<34;i++){const a=i*Math.PI*2/34;qaMob(33+i%4,Math.cos(a)*150,Math.sin(a)*150);}for(let i=0;i<${hz*8};i++){p.dx=Math.cos(i/${hz});p.dy=Math.sin(i/${hz});p.x+=p.dx*70/${hz};p.y+=p.dy*70/${hz};qaFrame(${hz});}`);assert(r('enemies.length<=36&&enemies.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y))&&p.hp>0'));
 // Abyss: actual player movement opens a committed two-leg counterstep.
 // No move/no stale targeting; change direction after lock to avoid both legs.
 r(`qaReset();map=7;var e53=qaMob(53,-80,-30);for(let i=0;i<${Math.ceil(hz*.28)};i++)qaFrame(${hz});`);assert(r('!e53.lateCross'));
 r(`for(let i=0;i<${Math.ceil(hz*.6)}&&!(e53.lateWarn>0);i++){p.x+=65/${hz};qaFrame(${hz});}while(e53.lateWarn>.48){p.x+=65/${hz};qaFrame(${hz});}var cross=e53.lateCross;`);assert(r('cross&&cross.points.length===2&&cross.points.every(q=>q.x>p.x)&&Math.abs(cross.points[0].y-cross.points[1].y)>50'));
 r(`p.x-=70;p.y+=65;p.hp=p.max=1000;p.inv=0;while(e53.lateWarn>0)qaFrame(${hz});var crossMax=0;while(e53.lateCross){const x=e53.x,y=e53.y;qaFrame(${hz});crossMax=Math.max(crossMax,Math.hypot(e53.x-x,e53.y-y));}`);assert(r('!cross.hit&&p.hp===1000&&cross.index===1&&crossMax<=e53.speed*LateSpecies.R.crossSpeed/'+hz+'+.01'));
 r(`qaReset();map=7;e53=qaMob(53,-80,-30);for(let i=0;i<${Math.ceil(hz*.28)};i++)qaFrame(${hz});for(let i=0;i<${Math.ceil(hz*.6)}&&!(e53.lateWarn>0);i++){p.x+=65/${hz};qaFrame(${hz});}while(e53.lateWarn>.48){p.x+=65/${hz};qaFrame(${hz});}cross=e53.lateCross;p.x=(cross.points[0].x+cross.points[1].x)/2;p.y=(cross.points[0].y+cross.points[1].y)/2;p.hp=p.max=1000;p.inv=0;while(e53.lateCross)qaFrame(${hz});`);assert(r('cross.hit&&p.hp<1000&&p.hp>975'));
 // A stationary hero in the darkness charges a single visible physical orb;
 // leaving before launch cancels exposure rather than shooting stale positions.
 r(`qaReset();map=7;var e54=qaMob(54,-90,0);qaFrame(${hz});while(e54.lateWarn>0)qaFrame(${hz});var qaDarkField=e54.lateDark;while(!e54.lateSeekWarn)qaFrame(${hz});while(e54.lateSeekWarn>0)qaFrame(${hz});var seeker=enemyShots.find(q=>q.sourceType===54);`);assert(r('qaDarkField.fired&&seeker&&seeker.kind.length>0&&enemyShots.length===1'));
 r(`var angleBefore=Math.atan2(seeker.vy,seeker.vx);p.y=35;LateSpecies.steerSeeker(seeker,1/${hz});var angleAfter=Math.atan2(seeker.vy,seeker.vx);`);assert(r('Math.abs(angleAfter-angleBefore)<=LateSpecies.R.seekTurn/'+hz+'+1e-8'));
 r(`p.x=0;p.y=0;p.hp=p.max=1000;p.inv=0;for(let i=0;i<${Math.ceil(hz*2.7)};i++)updateEnemyShots(1/${hz});`);assert(r('p.hp<1000&&p.hp>975&&enemyShots.length===0'));
 r(`qaReset();map=7;e54=qaMob(54,-90,0);qaFrame(${hz});while(e54.lateWarn>0)qaFrame(${hz});qaDarkField=e54.lateDark;while(!e54.lateSeekWarn)qaFrame(${hz});p.y=qaDarkField.y+LateSpecies.R.darkRadius+25;for(let i=0;i<${Math.ceil(hz*1.1)};i++)qaFrame(${hz});`);assert(r('!qaDarkField.fired&&!e54.lateSeekWarn&&enemyShots.length===0'));
 r(`qaReset();map=7;e54=qaMob(54,-90,0);qaFrame(${hz});while(e54.lateWarn>0)qaFrame(${hz});e54.frozen=2;qaFrame(${hz});`);assert(r('!e54.lateDark&&!e54.lateSeekWarn'));
 // The seeker respects real physical stone cover and a timed actual dash.
 r(`qaReset();map=7;var abWall=LocationGeometry.cell(7,1,1).blocks.find(q=>q.kind==='abyssColumn');p.x=abWall.x+abWall.w/2;p.y=abWall.y+abWall.h+34;addEnemyShot({x:p.x,y:abWall.y-22,vx:0,vy:LateSpecies.R.seekSpeed,life:2.6,damage:12,sourceType:54,kind:'abyss-seeker'});for(let i=0;i<${Math.ceil(hz*2.7)};i++)updateEnemyShots(1/${hz});`);assert(r('p.hp===1000&&enemyShots.length===0'));
 r(`qaReset();map=7;p.x=0;p.y=0;addEnemyShot({x:-22,y:0,vx:LateSpecies.R.seekSpeed,vy:0,life:2.6,damage:12,sourceType:54,kind:'abyss-seeker'});dash();for(let i=0;i<${Math.ceil(hz*.22)};i++){p.inv=Math.max(0,p.inv-1/${hz});updateEnemyShots(1/${hz});}`);assert(r('p.hp===1000&&enemyShots.length===0'));
 r(`qaReset();map=7;p.hp=p.max=1000000;e53=qaMob(53,-85,0);e54=qaMob(54,65,58);for(let i=0;i<34;i++){const a=i*Math.PI*2/34;qaMob(37+i%4,Math.cos(a)*150,Math.sin(a)*150);}for(let i=0;i<${hz*8};i++){p.dx=Math.cos(i/${hz});p.dy=Math.sin(i/${hz});p.x+=p.dx*70/${hz};p.y+=p.dy*70/${hz};qaFrame(${hz});updateEnemyShots(1/${hz});}`);assert(r('enemies.length<=36&&enemies.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y))&&p.hp>0'));
 results.push(hz+'Hz');
}
console.log('PASS '+results.join(', ')+': staged roster; no cross-map IDs; unchanged boss pools/spawn budget; tracked warning, locked dodge/hit, real gem release/retire, actual chain crossing/expiry and projectile interposition, real reflection/frontal+flank and traveling wave/gap, bone screen projectile/expiry, physical rewind/hit/dodge, two-leg cross-step and bounded seeking mote, 36-enemy crowd native update');
