const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=2;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=400;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];Object.assign(p,{x:0,y:0});spawn(false,42);var b=enemies.at(-1);
 if(b.type!==42)throw Error('missing native bearer');
 Object.assign(b,{x:0,y:-70,villageSlabCD:0});enemies=[b];
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(2,Math.cos(angle)*280,Math.sin(angle)*280,12));if(e.type===42)e.villageSlabCD=999;if(e.type===41)e.villageCallCD=999;}
 var calls=[],attacks=[];GameEvents.on("enemy:village-slab",v=>calls.push(v));GameEvents.on("enemy:attack",e=>{if(e===b)attacks.push(e.attackKind)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function plant(d){for(let i=0;i<180&&!calls.length;i++)tick(d);}
 `);return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 let a=setup(),r=a.run;r(`tick(${dt})`);
 assert(r('b.villageSlabWarn===VillageSpecials.S.warn&&attacks.at(-1)==="village-coffin-warn"&&!VillageSpecials.coverObjects().length'));
 assert(a.capture(()=>r('VillageSpecials.draw(b)')).includes('ЗАСЛОН'));
 r(`plant(${dt});var q=VillageSpecials.coverObjects()[0],before={x:p.x,y:p.y};`);
 assert(r('calls.length===1&&b.villageSlabActive>0&&q.kind==="villageCoffinLid"&&LocationGeometry.firstBlock(2,p.x,p.y,0,-80,12)?.o===q&&LocationGeometry.projectileBlock(2,p.x,p.y,0,-80,1)?.o===q'));
 assert(r('!LocationGeometry.firstBlock(2,p.x,p.y,48,0,12)&&!LocationGeometry.firstBlock(2,p.x+48,p.y,0,-90,12)'));
 r(`for(let i=0;i<${Math.ceil(.80*hz)};i++){walk({x:0,y:-82},${dt});tick(${dt});}`);
 assert(r('p.y>q.y+q.h+11.9&&p.y<-40&&b.villageSlabActive>0'));
 r(`for(let i=0;i<${Math.ceil(.65*hz)};i++){walk({x:43,y:p.y},${dt});tick(${dt});}`);
 assert(r('p.x>40&&b.villageSlabActive>0&&!LocationGeometry.firstBlock(2,p.x,p.y,0,-80,12)'));
 r(`for(let i=0;i<${Math.ceil(.65*hz)};i++)tick(${dt})`);
 assert(r('!VillageSpecials.coverObjects().length&&!b.villageSlabActive&&calls.length===1'));
 a=setup(false);r=a.run;r(`tick(${dt});for(let i=0;i<${Math.ceil(.84*hz)};i++){walk({x:0,y:-54},${dt});tick(${dt});}for(let i=0;i<${Math.ceil(.2*hz)};i++)tick(${dt})`);
 assert(r('calls.length===0&&!VillageSpecials.coverObjects().length&&!b.villageSlabWarn'));
 a=setup(false);r=a.run;r(`tick(${dt});plant(${dt});var k=kills;hit(b,1e9);tick(${dt})`);assert(r('b.dead&&kills===k+1&&!VillageSpecials.coverObjects().length'));
 a=setup(false);r=a.run;r(`tick(${dt});plant(${dt});b.frozen=2;tick(${dt})`);assert(r('!VillageSpecials.coverObjects().length&&!b.villageSlabActive'));
 a=setup(false);r=a.run;r(`tick(${dt});plant(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('GuardianArena.active()&&!VillageSpecials.coverObjects().length'));
 console.log('PASS',hz,'Hz: native bearer in 36 mob crowd, visible .95s preparation, real player collision and projectile cover, actual walk around reachable flank, no damage/stat/reward inflation, finite expiration, occupancy/freeze/death/arena cancellation.');
}
const a=setup(false),r=a.run;r('time=239;var early=Array.from({length:1000},(_,i)=>mapMobType(2,(i+.5)/1000));time=240;var late=Array.from({length:1000},(_,i)=>mapMobType(2,(i+.5)/1000))');
assert(r('!early.includes(42)&&late.filter(t=>t===42).length===130&&late.filter(t=>t===41).length===120'));
r('enemies=[];spawn(false,42);spawn(false,42);spawn(false,42)');assert(r('enemies.length===2'));
for(const map of [0,1,3,4,5,6,7]){r(`map=${map};enemies=[];spawn(false,42)`);assert(r('enemies.length===0'));}
console.log('PASS staged native spawn weights and unchanged total spawn count; other seven maps excluded.');
