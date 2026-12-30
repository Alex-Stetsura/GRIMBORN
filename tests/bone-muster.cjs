const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),a=load(path.resolve(__dirname,'..')),r=a.run;
r(`var qaE,qaDeaths=0,qaBoneDeaths=0,qaAnalytics=0,qaHurt=0;
GameEvents.on("enemy:death",()=>qaDeaths++);GameEvents.on("boneGuard:death",()=>qaBoneDeaths++);GameEvents.on("analytics:damage-dealt",()=>qaAnalytics++);GameEvents.on("player:hurt",()=>qaHurt++);
function qaRESET(type=0,dx=1,dy=0,heroId=2){main();hero=heroId;level=0;map=0;start();encounterPlan=null;time=720;p.x=p.y=0;p.inv=0;p.cool=1e9;p.need=1e9;p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};enemies=[];enemyShots.length=0;qaDeaths=qaBoneDeaths=qaAnalytics=qaHurt=0;bossSpawnCount=[0,1,2,3,5,6].indexOf(type);spawn(true);qaE=boss;Object.assign(qaE,{x:-200*dx,y:-200*dy,attack:.8,shootCD:99});}
function qaSTEP(dt,move=true){time+=dt;if(move)updatePlayer(dt);updateEnemies(dt);enemies=enemies.filter(o=>!o.dead);}
function qaBEGIN(dt){for(let i=0;i<200&&!qaE.warn;i++)qaSTEP(dt);if(qaE.specialKind!=="boneMuster")throw Error("no muster: "+qaE.specialKind);}
function qaGEOM(){return JSON.stringify(qaE.specialZones.map(({fired,...q})=>q));}
function qaRELEASE(dt){while(qaE.warn>0)qaSTEP(dt);if(!qaE.specialActive)throw Error("no release");}
function qaGUARDS(){return enemies.filter(e=>e.boneGuard&&!e.dead)}
`);
let casts=0,locked=0,render=0,noFarm=0,grace=0,death=0,escape=0,ttl=0,cap=0,cover=0,arena=0,native=0;
for(const hz of [22,60]){
 const dt=1/hz;
 for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
 r(`qaRESET(0,${dx},${dy});qaBEGIN(${dt});var init=qaGEOM();`);
 assert.equal(r('boneMusterReserved()'),2);assert.equal(r('qaE.specialDamage'),0);
 assert(r('qaE.specialZones.every(z=>!LocationGeometry.blocked(map,z.x,z.y,15))'));
 const calls=JSON.parse(a.capture(()=>r('bossSpecialShape(qaE,.7)')));assert.equal(calls.filter(z=>z[0]==='ellipse').length,2);assert(calls.filter(z=>z[0]==='ellipse').every(z=>z.length===8));render++;
 r(`mx=(${dx})*.88-(${dy})*.47;my=(${dy})*.88+(${dx})*.47;qaSTEP(${dt});`);assert.notEqual(r('qaGEOM()'),r('init'));
 r(`while(qaE.warn>RecurringPressure.lock)qaSTEP(${dt});var fixed=qaGEOM();mx=${dy};my=-(${dx});qaRELEASE(${dt});`);
 assert.equal(r('qaGEOM()'),r('fixed'));assert.equal(r('qaGUARDS().length'),1);assert.equal(r('boneMusterReserved()'),1);locked++;
 r(`for(let i=0;i<Math.ceil(.24/${dt});i++)qaSTEP(${dt});`);
 assert.equal(r('qaGUARDS().length'),2);assert.equal(r('boneMusterReserved()'),0);assert(r('qaGUARDS().every(x=>x.speed===48&&x.damage>0&&x.boneUntil-x.boneRiseUntil>11.2)'));assert.equal(r('qaHurt'),0);escape++;
 r(`var q=qaGUARDS()[0];p.x=q.x;p.y=q.y;mx=my=0;p.hp=1000;p.max=1000;p.inv=0;var gx=q.x,gy=q.y;qaSTEP(${dt},false);`);assert.equal(r('qaHurt'),0);assert(r('q.x===gx&&q.y===gy'));grace++;
 const c2=JSON.parse(a.capture(()=>r('render()')));assert(c2.filter(z=>z[0]==='ellipse').every(z=>z.length===8));render++;
 r(`var old=[kills,save.kills,JSON.stringify(save.bestiaryKills),gems.length,gold,p.hp,p.leechBudget];p.leech=1;hit(q,1,"hex");hit(q,1e9,"hex");`);
 assert(r('q.dead&&qaBoneDeaths===1&&qaDeaths===0&&qaAnalytics===0&&kills===old[0]&&save.kills===old[1]&&JSON.stringify(save.bestiaryKills)===old[2]&&gems.length===old[3]&&gold===old[4]&&p.hp===old[5]&&p.leechBudget===old[6]'));noFarm++;
 r(`qaE.dead=true;qaSTEP(${dt},false)`);assert.equal(r('qaGUARDS().length'),0);assert.equal(r('qaBoneDeaths'),2);death++;casts++;
 }
 // Native close attack and other ordinary archetype don't become summons.
 r(`qaRESET();p.x=-100;mx=my=0;qaE.attack=0;qaSTEP(${dt},false)`);assert(r('qaE.specialKind==="bones"&&qaE.warn>0'));native++;
 r(`qaRESET(2);mx=my=0;qaE.attack=0;qaSTEP(${dt},false)`);assert(!r('recurringPressureKind(qaE)'));native++;
 // Expiry and regular movement (no artificial rush).
 r(`qaRESET();qaBEGIN(${dt});qaRELEASE(${dt});for(let i=0;i<Math.ceil(.25/${dt});i++)qaSTEP(${dt});var q=qaGUARDS()[0];qaE.attack=1e9;qaE.specialActive=0;p.x=q.x+80;p.y=q.y;p.hp=p.max=1e6;mx=my=0;var x0=q.x,y0=q.y;while(time<q.boneRiseUntil+.03)qaSTEP(${dt},false);qaSTEP(${dt},false);`);assert(r('Math.hypot(q.x-x0,q.y-y0)>0&&Math.hypot(q.x-x0,q.y-y0)<12'));
 r(`while(time<q.boneUntil+${dt})qaSTEP(${dt},false)`);assert(r('q.dead&&qaBoneDeaths>=1'));ttl++;
 // Reservation refuses full cap and third live guard prevents two-more cast.
 r(`qaRESET();var v={x:p.speed,y:0,n:200};var cap0=Math.min(130,Math.floor(balanceProfile().capStart+time/balanceProfile().capRamp));for(let i=1;i<cap0-1;i++)enemies.push({type:0,dead:false,x:1000+i,y:1000});`);assert(!r('beginRecurringPressure(qaE,v)'));
 r('qaRESET();spawnBoneGuard(qaE,30,30);spawnBoneGuard(qaE,70,30);');assert(!r('beginRecurringPressure(qaE,v)'));cap++;
 // Actual cover rejection.
 r(`qaRESET();var tree=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==="tree");Object.assign(qaE,{x:tree.x-150,y:tree.y+tree.h/2});Object.assign(p,{x:tree.x+tree.w+100,y:qaE.y});`);assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:dist(qaE,p)})'));cover++;
 // Campaign co-op and arena state refuse entry.
 r('qaRESET();window.CampaignCoop={active:true}');assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:200})'));r('delete window.CampaignCoop');arena++;
 r(`qaRESET();qaBEGIN(${dt});qaRELEASE(${dt});for(let i=0;i<Math.ceil(.24/${dt});i++)qaSTEP(${dt});time=1800;spawnFinalGuardian();`);assert(r('GuardianArena.active()&&qaGUARDS().length===0&&!qaE.warn&&!qaE.specialActive'));arena++;
 r(`qaRESET(0,1,0,8);spawnBoneGuard(qaE,30,30);var q=qaGUARDS()[0];var prev=JSON.stringify([p.archanit.kills,p.archanit.cocoonCharge,p.archanit.cocoons.length]);hit(q,1e9,"normal");`);assert(r('JSON.stringify([p.archanit.kills,p.archanit.cocoonCharge,p.archanit.cocoons.length])===prev'));noFarm++;

}
console.log("PASS "+JSON.stringify({casts,locked,render,noFarm,grace,death,escape,ttl,cap,cover,arena,native}));
