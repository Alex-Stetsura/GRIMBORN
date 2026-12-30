/* Native actual Seal Mage vs ordinary protective caster, real movement and
   ground zones. A controlled fixture, not a full natural 30 minute run. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),a=load(path.resolve(__dirname,'..')),r=a.run;
r(`var qaE,qaW=[],qaH=[];
GameEvents.on('boss:warn',e=>{if(e===qaE&&e.specialKind==='interceptSigils')qaW.push(e)});
GameEvents.on('player:hurt',q=>{if(q.big&&q.kind==='boss-special')qaH.push(q)});
function qaSpawn(){bossSpawnCount=5;spawn(true);if(boss.type!==6)throw Error('wrong native boss');return boss;}
function qaReset(dx=1,dy=0,strong=false){main();hero=2;level=0;map=0;save.speed=strong?10:0;save.ranger.speed=strong?8:0;start();encounterPlan=null;time=1080;p.x=p.y=0;p.inv=0;p.cool=p.need=1e9;mx=dx;my=dy;keys={};p.dx=dx;p.dy=dy;enemies=[];enemyShots.length=0;qaW=[];qaH=[];qaE=qaSpawn();Object.assign(qaE,{x:-dx*200,y:-dy*200,attack:.8});return qaE;}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);}
function qaBegin(dt){for(let i=0;i<200&&!qaE.warn;i++)qaTick(dt);if(!(qaE.warn>0&&qaE.specialKind==='interceptSigils'))throw Error('missing pressure');}
function qaGeom(){return JSON.stringify([qaE.specialAngle,qaE.specialZones.map(({fired,...q})=>q)]);}
function qaActive(dt){while(qaE.warn>0)qaTick(dt);if(!qaE.specialActive)throw Error('missing cast');}
function qaComplete(dt){while(qaE.specialActive>0)qaTick(dt);}
`);
let straight=0,dodge=0,tracking=0,cover=0,movement=0,unchanged=0,crowd=0;const metrics=[];
for(const hz of [22,60]){
 const dt=1/hz;
 for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  r(`qaReset(${dx},${dy});qaBegin(${dt});var first=qaGeom();var ox=qaE.x,oy=qaE.y;`);
  assert(r('qaE.specialZones.length===3&&qaE.specialZones.every(z=>z.shape==="disc"&&z.r>=29&&z.r<=33.35&&Math.hypot(z.x-ox,z.y-oy)<=650&&!LocationGeometry.blocked(map,z.x,z.y,z.r))'));
  r(`qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaH.length'),1,'straight retreat hit exactly once '+[dx,dy,hz]);assert.equal(r('qaW.length'),1);assert(r('qaE.speed===61&&Math.abs(qaE.attack-4.05)<1e-8'));
  metrics.push({hz,dx,dy,damage:r('qaH[0].appliedDamage'),range:r('Math.max(...qaE.specialZones.map(z=>Math.hypot(z.x-ox,z.y-oy)))')});straight++;
  // Dodge only at the actual last .5 lock, not the initial warning.
  r(`qaReset(${dx},${dy});qaBegin(${dt});while(qaE.warn>RecurringPressure.lock)qaTick(${dt});var locked=qaGeom();mx=-(${dy});my=${dx};qaActive(${dt});qaComplete(${dt})`);
  assert.equal(r('qaH.length'),0,'lateral escape after commit '+[dx,dy,hz]);assert.equal(r('qaGeom()'),r('locked'));dodge++;
  r(`qaReset(${dx},${dy});qaBegin(${dt});var before=qaGeom();mx=(${dx})*.88-(${dy})*.47;my=(${dy})*.88+(${dx})*.47;qaTick(${dt});`);
  assert.notEqual(r('qaGeom()'),r('before'));r(`while(qaE.warn>RecurringPressure.lock)qaTick(${dt});var locked=qaGeom();mx=${dy};my=-(${dx});qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaGeom()'),r('locked'));tracking++;
 }
 // Ordinary protective caster still gives only .38 support movement. Native
 // boss has its fixed61 when approaching; no mutable underlying stat boost.
 r(`qaReset();mx=my=0;qaE.x=-260;qaE.attack=999;var x0=qaE.x,d0=qaE.damage,max0=qaE.max;qaTick(${dt});`);
 assert(Math.abs(r('qaE.x-x0')-61*dt)<1e-8);assert(r('qaE.speed===61&&qaE.damage===d0&&qaE.max===max0'));movement++;
 r(`qaReset();mx=my=0;var o=null;for(let i=0;i<1000&&!o;i++){enemies=[];spawn();o=enemies.find(e=>e.type===6&&!e.big);}if(!o)throw Error('no real ordinary caster');enemies=[o];Object.assign(o,{x:-260,y:0});var x0=o.x;qaTick(${dt});`);
 assert(Math.abs(r('o.x-x0')-42*.38*dt)<1e-8);assert(r('o.speed===42&&!recurringPressureKind(o)'));unchanged++;
 // A real tree blocks the cast; no distant magical hit beyond finite range.
 r(`qaReset();var wall=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==='tree');Object.assign(qaE,{x:wall.x-150,y:wall.y+wall.h/2});Object.assign(p,{x:wall.x+wall.w+90,y:qaE.y});`);
 assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:dist(qaE,p)})'));assert(!r('qaE.warn'));cover++;
 r(`qaReset();qaE.x=-700;`);assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:dist(qaE,p)})'));cover++;
 // Mage cannot stack a new pressure lane onto an active Marshal pursuit.
 r(`qaReset();bossSpawnCount=3;spawn(true);var m=boss;Object.assign(m,{x:-190,y:0,specialKind:'pursuitCharge',warn:1,specialZones:[]});enemies=[qaE,m];`);
 assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:dist(qaE,p)})'));crowd++;
 r(`qaReset(1,0,true);qaBegin(${dt});while(qaE.warn>RecurringPressure.lock)qaTick(${dt});mx=0;my=1;qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaH.length'),0);dodge++;
}
console.log('PASS '+JSON.stringify({straight,dodge,tracking,cover,movement,unchanged,crowd,metrics}));
