/* Native engine, actual recurring waves, legal control movement and wall sweeps.
   Controlled pressure windows, not a full natural playthrough. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),a=load(path.resolve(__dirname,'..')),r=a.run;
r(`var qaE,qaWarnings=[],qaHits=[],qaDir=[1,0];
GameEvents.on('boss:warn',e=>{if(recurringPressureKind(e))qaWarnings.push(e)});
GameEvents.on('player:hurt',q=>{if(q.big&&q.kind==='boss-special')qaHits.push(q)});
function qaSpawn(type){bossSpawnCount=[0,1,2,3,5,6].indexOf(type);spawn(true);if(boss.type!==type)throw Error('wrong native boss');return boss;}
function qaReset(type,dx=1,dy=0,strong=false){
 main();hero=2;level=0;map=0;save.speed=strong?10:0;save.ranger.speed=strong?8:0;start();encounterPlan=null;time=720;
 p.x=p.y=0;p.inv=0;p.cool=1e9;p.need=1e9;qaDir=[dx,dy];mx=dx;my=dy;keys={};p.dx=dx;p.dy=dy;enemies=[];enemyShots.length=0;qaWarnings=[];qaHits=[];
 qaE=qaSpawn(type);Object.assign(qaE,{x:-dx*200,y:-dy*200,attack:.8,shootCD:99});return qaE;
}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);updateEnemyShots(dt);if(LocationGeometry.blocked(map,qaE.x,qaE.y,24))throw Error('ground marshal entered solid');}
function qaBegin(dt){for(let i=0;i<200&&!qaE.warn;i++)qaTick(dt);if(!(qaE.warn>0&&recurringPressureKind(qaE)))throw Error('pressure did not start '+qaE.type+' '+qaE.specialKind);}
function qaGeom(){return JSON.stringify([qaE.specialAngle,qaE.specialTravel,qaE.specialZones.map(({fired,...q})=>q)]);}
function qaActive(dt){while(qaE.warn>0)qaTick(dt);if(!qaE.specialActive)throw Error('missing pressure release');}
function qaComplete(dt){while(qaE.specialActive>0)qaTick(dt);}
`);
let straight=0,dodge=0,tracking=0,cover=0,crowd=0,unchanged=0,far=0;const metrics=[];
for(const hz of [22,60]){
 const dt=1/hz;
 for(const type of [3,5])for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  r(`qaReset(${type},${dx},${dy});qaBegin(${dt});var startHp=p.hp;var warnAt=time;var firstGeom=qaGeom();var firstAngle=qaE.specialAngle;var firstX=qaE.x,firstY=qaE.y;qaActive(${dt});var activeStart=time;qaComplete(${dt});`);
  assert(r('qaHits.length')===1,'straight retreat hit exactly once '+[type,dx,dy,hz]);
  assert(r('qaWarnings.length')===1);assert(r('startHp>p.hp'));assert(r('Math.abs(qaE.attack-4.05)<1e-8'));
  if(type===3){assert(r('Math.abs(Math.hypot(qaE.x-firstX,qaE.y-firstY)-qaE.specialTravel)<1e-6'));assert(r('qaE.specialTravel<=440'));}
  else assert(r('qaE.specialZones.length<=39&&qaE.specialZones.every(z=>z.len<=63&&z.w<11)'));
  metrics.push({type,hz,dx,dy,damage:r('qaHits[0].appliedDamage'),warning:r('activeStart-warnAt'),range:r('Math.max(...qaE.specialZones.map(z=>Math.hypot(z.x-qaE.specialOX,z.y-qaE.specialOY)+z.len))')});straight++;
  // Side-step at an actual warning, through actual player movement; no hit.
  r(`qaReset(${type},${dx},${dy});qaBegin(${dt});mx=-(${dy});my=${dx};qaActive(${dt});qaComplete(${dt})`);
  assert(r('qaHits.length')===0,'skilled side dodge '+[type,dx,dy,hz]);dodge++;
  // Changing heading while still preparing changes geometry. The last .50s
  // is a committed mark, then release and recovery cannot retarget.
  r(`qaReset(${type},${dx},${dy});qaBegin(${dt});var before=qaGeom();mx=(${dx})*.88-(${dy})*.47;my=(${dy})*.88+(${dx})*.47;qaTick(${dt});`);
  assert.notEqual(r('qaGeom()'),r('before'),'dynamic pre-lock heading '+[type,dx,dy,hz]);
  r(`while(qaE.warn>RecurringPressure.lock)qaTick(${dt});var locked=qaGeom();mx=${dy};my=-(${dx});qaActive(${dt});`);
  assert.equal(r('qaGeom()'),r('locked'),'immutable launch geometry');r(`qaComplete(${dt})`);assert.equal(r('qaGeom()'),r('locked'),'immutable recovery geometry');tracking++;
 }
 // Genuine solid stream stops a shield charge; an actual tree blocks
 // intercepted arrows. The rendered strip may not cross those obstacles.
 r(`qaReset(3);var wall=null,plan=null;for(let cx=1;cx<=3&&!plan;cx++)for(let cy=1;cy<=3&&!plan;cy++)for(const w of LocationGeometry.cell(0,cx,cy).blocks.filter(q=>q.kind==='stream'))for(let y=w.y+28;y<w.y+w.h-28&&!plan;y+=14){Object.assign(qaE,{x:w.x-205,y});Object.assign(p,{x:w.x+w.w+80,y});mx=1;my=0;const hit=LocationGeometry.firstBlock(0,qaE.x,y,440,0,26.875);if(LocationGeometry.blocked(0,qaE.x,y,24)||LocationGeometry.blocked(0,p.x,y,12)||!hit||hit.o!==w)continue;const q=recurringPressurePlan(qaE,{x:p.speed,y:0,n:dist(qaE,p)});if(q&&q.travel>150){wall=w;plan=q;}}`);
 assert(r('plan&&plan.travel>150&&plan.travel<205'));r('var origin=qaE.x;beginRecurringPressure(qaE,{x:p.speed,y:0,n:dist(qaE,p)});');r(`qaActive(${dt});qaComplete(${dt})`);
 assert(r('qaE.x<=wall.x-24+1e-7&&qaE.x>origin&&qaHits.length===0'));cover++;
 r(`qaReset(5);var tree=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==='tree');Object.assign(qaE,{x:tree.x-150,y:tree.y+tree.h/2});Object.assign(p,{x:tree.x+tree.w+100,y:qaE.y});`);
 assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:dist(qaE,p)})'));assert(!r('qaE.warn'));cover++;
 // A mixed six-wave crowd may not start two additional pressure mechanics
 // at once, and cannot start either if both side exits already threatened.
 r(`qaReset(3);var otherTypes=[0,1,2,5,6];var all=[qaE];for(const k of otherTypes){const o=qaSpawn(k);Object.assign(o,{x:-200,y:(k-3)*20,attack:.8,shootCD:99});all.push(o);}enemies=all;var totalPressure=0,maxPressure=0;for(let i=0;i<Math.ceil(12/${dt});i++){qaTick(${dt});const count=all.filter(o=>recurringPressureKind(o)&&(o.warn>0||o.specialActive>0)).length;maxPressure=Math.max(maxPressure,count);if(count)totalPressure++;if(p.hp<=0)break;}`);
 assert(r('maxPressure===1&&totalPressure>0&&all.length===6'));crowd++;
 r(`qaReset(3);var x=qaSpawn(0);Object.assign(x,{warn:1,specialZones:[{shape:'disc',x:p.x,y:p.y+62,r:37},{shape:'disc',x:p.x,y:p.y-62,r:37}]});enemies=[qaE,x];`);
 assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:dist(qaE,p)})'));crowd++;
 // An announced Marshal far outside the viewport can slowly close the gap
 // through multiple finite charges, never deal an unseen distant hit.
 r(`qaReset(3);qaE.x=-1000;var initial=dist(qaE,p);qaBegin(${dt});var fx0=qaE.x;qaActive(${dt});qaComplete(${dt});`);
 assert(r('qaHits.length===0&&qaE.specialTravel<=440&&qaE.x>fx0&&dist(qaE,p)<initial'));far++;
 // Fully earned movement ranks may still escape with skill. No fixed enemy
 // speed, damage, HP, and ordinary archetype stat or cast changes.
 for(const type of [3,5]){r(`qaReset(${type},1,0,true);var nativeSpeed=qaE.speed;qaBegin(${dt});my=1;mx=0;qaActive(${dt});qaComplete(${dt})`);assert(r('qaHits.length===0&&qaE.speed===nativeSpeed'));dodge++;}
 for(const type of [2]){r(`qaReset(${type});mx=my=0;var keys0=[qaE.speed,qaE.damage,qaE.max];for(let i=0;i<300;i++)qaTick(${dt});`);assert(r('!recurringPressureKind(qaE)&&qaWarnings.length===0&&qaE.speed===keys0[0]&&qaE.damage===keys0[1]&&qaE.max===keys0[2]'));unchanged++;}
}
console.log('PASS '+JSON.stringify({straight,dodge,tracking,cover,crowd,unchanged,far,metrics}));
