/* Native actual Abbot attacks: alternate offset pattern stays byte-exact;
   central crossing and retreat variant both have a genuine escape. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',h+';return load;')(require,__dirname),{run:r}=load(path.resolve(__dirname,'..'));
r(`var qaE,qaW=[],qaH=[];
GameEvents.on('boss:warn',e=>{if(e===qaE)qaW.push(e.specialKind)});GameEvents.on('player:hurt',q=>{if(q.big&&q.kind==='boss-special')qaH.push(q)});
function qaReset(dx=1,dy=0,phase=1,moving=false,strong=false,initial=200){main();map=0;hero=2;level=0;save.speed=strong?10:0;save.ranger.speed=strong?8:0;start();encounterPlan=null;time=360;p.x=p.y=0;p.inv=0;p.cool=p.need=1e9;mx=moving?dx:0;my=moving?dy:0;keys={};p.dx=dx;p.dy=dy;enemies=[];qaW=[];qaH=[];bossSpawnCount=1;spawn(true);qaE=boss;if(qaE.type!==1)throw Error('wrong native Abbot');Object.assign(qaE,{x:-dx*initial,y:-dy*initial,attack:.8,phase,hp:qaE.max*[1,.6,.25][phase-1]});}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);}
function qaBegin(dt){for(let i=0;i<200&&!qaE.warn;i++)qaTick(dt);if(!qaE.warn)throw Error('no real Abbot warning');}
function qaOldZones(){const e=qaE,rotation=(e.phase-1+Math.floor((e.wave-1)/6))%3,scale=1+Math.min(.15,(e.wave-1)*.025),angle=e.specialAngle,tx=e.tx,ty=e.ty,z=[];for(let k=0;k<6;k++)for(let j=0;j<2+(rotation===2?1:0);j++){const dir=angle+Math.PI/2+j*Math.PI*2/(2+(rotation===2?1:0)),a=dir+Math.PI/2,x=tx+Math.cos(dir)*((k-2.5)*34)+Math.cos(a)*(rotation===1?52:35),y=ty+Math.sin(dir)*((k-2.5)*34)+Math.sin(a)*(rotation===1?52:35);z.push({shape:'disc',x,y,r:20*scale,t:k*.10,d:.24});}return JSON.stringify(z);}
function qaGeom(){return JSON.stringify([qaE.specialAngle,qaE.specialZones.map(({fired,...q})=>q)]);}
function qaLock(dt){while(qaE.warn>RecurringPressure.lock)qaTick(dt);}
function qaActive(dt){while(qaE.warn>0)qaTick(dt);if(!qaE.specialActive)throw Error('missing procession');}
function qaComplete(dt){while(qaE.specialActive>0)qaTick(dt);}
`);
let standing=0,straight=0,escape=0,tracking=0,offset=0,cover=0,crowd=0;const metrics=[];
for(const hz of [22,60]){
 const dt=1/hz;
 for(const phase of [1,2,3])for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  r(`qaReset(${dx},${dy},${phase});qaBegin(${dt});`);
  assert.equal(r('qaE.specialKind'),'spiritCrossing');assert(r('qaE.specialZones.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<1e-8)&&qaE.specialZones.length===(qaE.phase===3?9:7)'));
  r(`qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaH.length'),1,'stationary center receives one actual hit '+[hz,phase,dx,dy]);assert.equal(r('qaW.length'),1);assert(r('Math.abs(qaE.attack-(4.05-(qaE.phase-1)*.42))<1e-8'));
  metrics.push({hz,phase,dx,dy,damage:r('qaH[0].appliedDamage')});standing++;
  // The next actual cast is the original offset procession unchanged. It has
  // no mark on its center, correct original count and native timing/damage.
  r(`Object.assign(qaE,{x:-${dx}*200,y:-${dy}*200,attack:0,warn:0,specialActive:0});p.x=p.y=0;mx=my=0;p.inv=0;qaH=[];qaBegin(${dt});`.replaceAll('--','- -'));
  assert.equal(r('qaE.specialKind'),'spirits');assert.equal(r('JSON.stringify(qaE.specialZones)'),r('qaOldZones()'));assert(r('qaE.specialZones.length===(qaE.phase===3?18:12)&&qaE.specialZones.every(z=>Math.hypot(z.x-qaE.tx,z.y-qaE.ty)>z.r)&&Math.abs(qaE.warnMax-(1.27-(qaE.phase-1)*.04))<1e-8'));offset++;
  // Straight retreat at real speed is hit by the crossing; direction may be
  // changed during the initial telling period, then never after the lock.
  r(`qaReset(${dx},${dy},${phase},true);qaBegin(${dt});`);assert.equal(r('qaE.specialKind'),'interceptSpirits');r(`qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaH.length'),1,'straight retreat hit '+[hz,phase,dx,dy]);straight++;
  r(`qaReset(${dx},${dy},${phase},true);qaBegin(${dt});var old=qaGeom();mx=(${dx})*.88-(${dy})*.47;my=(${dy})*.88+(${dx})*.47;qaTick(${dt});`);assert.notEqual(r('qaGeom()'),r('old'));r(`qaLock(${dt});var committed=qaGeom();mx=-(${dy});my=${dx};qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaGeom()'),r('committed'));tracking++;
  // Retreating player can stop or turn aside after the last .50s commit.
  r(`qaReset(${dx},${dy},${phase},true);qaBegin(${dt});qaLock(${dt});mx=-(${dy});my=${dx};qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaH.length'),0,'turn escape after commit '+[hz,phase,dx,dy]);escape++;
  r(`qaReset(${dx},${dy},${phase},true);qaBegin(${dt});qaLock(${dt});mx=my=0;qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaH.length'),0,'stop and let procession cross ahead '+[hz,phase,dx,dy]);escape++;
  // Stationary central crossing: move perpendicular to the actual visible
  // crossing row (not along the advancing ghost heads) at the final lock.
  r(`qaReset(${dx},${dy},${phase});qaBegin(${dt});qaLock(${dt});mx=${dx};my=${dy};qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaH.length'),0,'perpendicular escape from marked row '+[hz,phase,dx,dy]);escape++;
 }
 // New crossing is rejected behind actual solid cover and if another
 // additional pressure is active; old offset attack remains available.
 r(`qaReset();var wall=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==='tree');Object.assign(qaE,{x:wall.x-130,y:wall.y+wall.h/2});Object.assign(p,{x:wall.x+wall.w+80,y:qaE.y});`);assert(!r('recurringSpiritPlan(qaE,null,1.27,false)'));cover++;
 r(`qaReset(1,0,1,true);qaE.x=-630;`);assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:dist(qaE,p)})'));cover++;
 r(`qaReset();bossSpawnCount=3;spawn(true);var m=boss;Object.assign(m,{x:-190,y:0,specialKind:'pursuitCharge',warn:1,specialZones:[]});enemies=[qaE,m];`);assert(!r('recurringSpiritPlan(qaE,null,1.27,false)'));crowd++;
 r(`qaReset(1,0,1,true,true);qaBegin(${dt});qaLock(${dt});mx=0;my=1;qaActive(${dt});qaComplete(${dt})`);assert.equal(r('qaH.length'),0);escape++;
}
console.log('PASS '+JSON.stringify({standing,straight,escape,tracking,offset,cover,crowd,metrics}));
