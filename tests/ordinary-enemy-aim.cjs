/* Controlled native engine attack fixtures in both 22/60Hz. Actual spawn,
   updateEnemies, geometry, hazard/projectile paths; not a human full run. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),a=load(path.resolve(__dirname,"..")),r=a.run;
r(`let qaE,qaMap,qaType,qaStart,qaLog=[];
GameEvents.on("enemy:attack",e=>{if(e===qaE)qaLog.push(e.attackKind)});
function qaFresh(m,id,big=false){
 main();map=m;hero=0;level=0;start();encounterPlan=null;time=400;p.hp=p.max=2000;p.need=1e9;p.cool=1e9;p.inv=0;mx=my=0;keys={};enemies=[];enemyShots.length=0;resetCaveHazards();resetNightHazards();resetMapEnemyHazards();
 qaMap=m;qaType=id;qaLog.length=0;
 // Find a genuine open corridor with room for lateral movement, not an
 // ignored solid obstacle. Keep all other native actor stats.
 let xy;
 for(let x=-1000;x<1000&&!xy;x+=70)for(let y=-1000;y<1000&&!xy;y+=70){
  if(LocationGeometry.blocked(m,x,y,11))continue;
  const radius=id===5?200:id===8?55:80;
  if([-1,0,1].every(s=>!LocationGeometry.blocked(m,x+radius,y+s*75,12)&&!LocationGeometry.firstBlock(m,x,y,radius,s*75,10)))xy={x,y,radius};
 }
 if(!xy)throw Error("no open corridor "+m);
 if(id===5||id===8){for(let i=0;i<200;i++){spawn(big);qaE=enemies.find(e=>e.type===id&&!!e.big===big);if(qaE)break;enemies=[];}}
 else {spawn(false,id);qaE=enemies[0];}
 if(!qaE)throw Error("no spawn "+id);
 enemies=[qaE];Object.assign(qaE,{x:xy.x,y:xy.y,shootCD:0,caveCD:0,nightCD:0,slamCD:0});p.x=xy.x+xy.radius;p.y=xy.y;qaStart={...xy,px:p.x,py:p.y};
}
function qaTick(dt){time+=dt;updateEnemies(dt);}
function qaWarn(){return qaType===5?qaE.shootWarn:qaType===8?qaE.slamWarn:qaMap===1?qaE.caveWarn:qaE.nightWarn;}
function qaAim(){return qaType===5?[qaE.shotTX,qaE.shotTY]:qaType===8?[qaE.slamX,qaE.slamY]:qaMap===1?[qaE.caveTX,qaE.caveTY,qaE.caveAngle,qaE.caveRays]:[qaE.nightTX,qaE.nightTY,qaE.nightAngle,qaE.nightZones];}
function qaGeometry(){return JSON.stringify(qaAim());}
function qaCast(){return qaType===5?enemyShots.length===1:qaType===8?qaE.attackKind==="troll-slam":qaMap===1?qaE.attackKind==="cave-"+CaveEnemyRules[qaType].kind:qaE.attackKind==="night-"+NightRules.defs[qaType].kind;}
function qaBegin(dt){for(let i=0;i<5&&!qaWarn();i++)qaTick(dt);if(!(qaWarn()>0))throw Error("warning not started "+qaType);}
`);
let n=0,cancels=0,archers=0;
for(const hz of [22,60]){
 const dt=1/hz;
 // Native turn in preparation, exact stationary geometry after .48,
 // original full windup, then exact cast; no repeated warning events.
 for(const id of [8,13,14,15,17,18,21,22,23,25,26,27,29,30,31,33,34,35,37,38,39,40]){
  const m=id<21?1:3+Math.floor((id-21)/4);
  r(`qaFresh(${m},${id});qaBegin(${dt});`);
  const first=r('qaGeometry()'),t0=r('time'),warn=r('qaWarn()');
  r(`p.y+=30;qaTick(${dt})`);
  assert.notEqual(r('qaGeometry()'),first,'aim follows live player '+id);
  r(`while(qaWarn()>.48)qaTick(${dt})`);
  const locked=r('qaGeometry()'),lockAt=r('time'),originalX=r('qaE.x'),originalY=r('qaE.y');
  r(`p.y-=65;while(qaWarn()>0){qaTick(${dt});if(qaWarn()>0&&qaGeometry()!==${JSON.stringify(locked)})throw Error("retarget after committed "+qaType)};`);
  assert(r('qaCast()'),'actual cast '+id);
  assert(r('qaE.x')===originalX&&r('qaE.y')===originalY,'stationary cast origin');
  assert(r('time')-lockAt>=.48-2*dt-1e-8,'fair lock window '+id);
  assert(Math.abs(r('time')-t0-warn)<=dt+1e-8,'unchanged warning duration '+id);
  if(id!==8)assert.equal(r('qaLog.length'),2,'single warning+cast '+id);
  n++;
  r(`qaFresh(${m},${id});qaBegin(${dt});p.x=qaStart.x+1000;qaTick(${dt});`);
  assert(!r('qaWarn()')&&!r('qaCast()'),'cancel out-of-range before commit '+id);
  assert(r('qaE.speed')>0&&r('qaE.attackAnim')===0);
  cancels++;
 }
 // Archer actual current trajectory and unchanged straight-flight physics.
 r(`qaFresh(0,5);qaBegin(${dt});var arrowStart=qaE.shotTY;p.y+=65;
 while(qaWarn()>0)qaTick(${dt});`);
 assert(r('qaCast()&&qaE.shotTY===p.y&&qaE.shotTY!==arrowStart'));
 assert(r('Math.abs((p.x-enemyShots[0].x)*enemyShots[0].vy-(p.y-enemyShots[0].y)*enemyShots[0].vx)<1e-7'));
 assert(Math.abs(r('Math.hypot(enemyShots[0].vx,enemyShots[0].vy)')-142)<1e-7);
 r(`var vel=[enemyShots[0].vx,enemyShots[0].vy];p.y-=90;var hp=p.hp;updateEnemyShots(${dt});`);
 assert(r('enemyShots[0].vx===vel[0]&&enemyShots[0].vy===vel[1]&&p.hp===hp'));
 archers++;
 // Prior accepted attack coordinate cannot misface the next drawn arrow.
 r(`qaFresh(0,5);qaBegin(${dt});qaE.attackTX=qaE.x-500;qaE.attackTY=qaE.y;qaE.shotTX=qaE.x+200;qaE.shotTY=qaE.y;MobArtV2.draw(qaE,100,100)`);
 assert.equal(r('MobArtV2.deathSnapshot(qaE).dir'),1);
 // Actual arrow hits a stationary player, and never hits a departure
 // merely because the old position was targeted.
 for(const leave of [false,true]){
  r(`qaFresh(0,5);qaBegin(${dt});p.y+=45;while(qaWarn()>0)qaTick(${dt});if(${leave})p.y-=90;var hp=p.hp;for(let i=0;i<Math.ceil(3.2/${dt});i++){time+=${dt};updateEnemyShots(${dt});}`);
  assert.equal(r('p.hp<hp'),!leave);
 }
 // Physical blocked current LOS during preparation prevents release.
 r(`qaFresh(0,5);qaBegin(${dt});var wallTest=null;
 for(let cx=-3;cx<=3&&!wallTest;cx++)for(let cy=-3;cy<=3&&!wallTest;cy++)for(const w of LocationGeometry.cell(0,cx,cy).blocks){const x=w.x-18,y=w.y+w.h*.5,tx=w.x+w.w+18,ty=y;if(Math.abs(tx-x)<440&&!LocationGeometry.blocked(0,x,y,11)&&!LocationGeometry.blocked(0,tx,ty,12)&&LocationGeometry.projectileBlock(0,x,y,tx-x,0,1)){wallTest={x,y,tx,ty};break;}}
 if(!wallTest)throw Error("no physical cover");
 Object.assign(qaE,{x:wallTest.x,y:wallTest.y});p.x=wallTest.tx;p.y=wallTest.ty;qaTick(${dt});`);
 assert(r('!qaWarn()&&enemyShots.length===0&&qaE.shootCD===.45'));
 r(`qaFresh(0,5);qaBegin(${dt});p.x=qaStart.x+1000;qaTick(${dt});`);
 assert(r('!qaWarn()&&enemyShots.length===0&&qaE.shootCD===.45'));cancels++;
 // Actual night field anchors the new target during preparation,
 // never the initial stale point. A late departure stays safe.
 for(const leave of [false,true]){
  r(`qaFresh(3,22);qaBegin(${dt});p.y+=60;while(qaWarn()>.48)qaTick(${dt});var finalY=qaE.nightTY;var oldY=qaStart.py;if(${leave})p.y=oldY;var hp=p.hp;while(qaWarn()>0)qaTick(${dt});`);
  assert(r('finalY===oldY+60'));
  assert.equal(r('p.hp<hp'),!leave);
 }
 // Troll: early change follows, standing in locked circle hits; late
 // escape from actual marked radius has no damage. Exact native damage.
 for(const leave of [false,true]){
  r(`qaFresh(1,8);qaBegin(${dt});p.y+=25;
  while(qaWarn()>.48)qaTick(${dt});p.x=qaE.slamX;p.y=qaE.slamY+${leave?70:0};p.inv=0;var startHp=p.hp;while(qaWarn()>0)qaTick(${dt});`);
  assert.equal(r('p.hp<startHp'),!leave);
 }
}
console.log("PASS",n,"native ordinary aim/commit/casts,",cancels,"out-of-range cancels,",archers,"actual arrow release/straight-flight and troll standing/late dodge; 22/60Hz");
