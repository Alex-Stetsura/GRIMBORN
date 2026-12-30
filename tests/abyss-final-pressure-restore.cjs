/* Native guardian phase and legal walking probes, not a full campaign. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),app=load(path.resolve(__dirname,"..")),r=app.run;
r(`let qaG,qaAr,qaHurt=0;
GameEvents.on("player:hurt",q=>{if(q.kind==="boss-special"&&q.sourceTitle===qaG?.bossTitle)qaHurt++});
function setup(id,x,y,phase){
 main();map=7;hero=id;level=0;save.challengeHeroes[5]=true;startNormalRun(false);
 p.need=p.cool=1e9;p.hp=p.max=5000;p.crit=0;p.inv=0;
 encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;enemies=[];
 Object.assign(p,LocationGeometry.free(7,x,y,12));
 time=1800;qaG=spawnFinalGuardian();qaAr=GuardianArena.snapshot();qaG.hp=qaG.max*[.9,.55,.25][phase-1];qaG.phase=phase;
 qaG.guardianAttackSerial=0;qaG.warn=qaG.specialActive=0;qaG.attack=0;
 qaHurt=0;p.burst=0;mx=my=0;keys={};qaG.abyssRiftMotion=null;
}
function legal(x,y){return Math.hypot(x-qaAr.x,y-qaAr.y)<=qaAr.radius-13&&!LocationGeometry.blocked(7,x,y,12);}
function geo(){return JSON.stringify(qaG.specialZones.map(({fired,...q})=>q));}
function bossTick(dt){time+=dt;anim+=dt;BossTypes.update(qaG,dt,dist(p,qaG));}
function walkTo(at,dt){let dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);let norm=Math.min(1,n/Math.max(1,p.speed*dt*nightSlowFactor()));mx=n>.4?dx/n*norm:0;my=n>.4?dy/n*norm:0;keys={};updatePlayer(dt);}
function makePos(radius){
 let ok=false;
 for(let i=0;i<32&&!ok;i++){const a=i*Math.PI/16,x=qaG.x+Math.cos(a)*radius,y=qaG.y+Math.sin(a)*radius;if(legal(x,y)){Object.assign(p,{x,y});ok=true;}}
 return ok;
}
function lock(dt){while(qaG.warn>0&&qaG.abyssRift&&!qaG.abyssRift.locked)bossTick(dt);}
function orbit(dt){const a=Math.atan2(p.y-qaAr.y,p.x-qaAr.x)+Math.PI/2;mx=Math.cos(a);my=Math.sin(a);keys={};updatePlayer(dt);bossTick(dt);}
`);
let plans=0,cancels=0,hits=0,walks=0,slow=0,far=0,track=0,old=0;
for(const hz of [22,60])for(const hero of [0,2])for(const phase of [2,3])for(const origin of [[0,0],[410,420],[860,940]])for(const radius of [220,300,400])for(const web of [false,true]){
 const dt=1/hz;
 r(`setup(${hero},${origin[0]},${origin[1]},${phase});`);
 if(!r(`makePos(${radius})`))continue;
 if(web)r("p.nightSlowUntil=time+100");
 r(`bossTick(${dt});`);
 if(!r("qaG.abyssRift")){cancels++;continue;}
 plans++;if(web)slow++;if(radius===400)far++;
 A(r("qaG.specialZones.some(q=>insideBossZone(q,p.x,p.y))"));
 r(`lock(${dt});var fixed=geo();var safe={...qaG.abyssRift.safe};var base=qaHurt;`);
 A(r('legal(safe.x,safe.y)&&!LocationGeometry.firstBlock(7,p.x,p.y,safe.x-p.x,safe.y-p.y,12)'));
 r(`while(qaG.warn>0){walkTo(safe,${dt});bossTick(${dt});if(geo()!==fixed)throw Error("post-lock homing");}while(qaG.specialActive>0){walkTo(safe,${dt});bossTick(${dt});if(geo()!==fixed)throw Error("active homing");}`);
 A(r("!qaG.specialHit&&qaHurt===base"),`ordinary walk escape ${phase} ${radius} ${hero} ${hz}`);walks++;
 r(`setup(${hero},0,0,${phase});makePos(300);bossTick(${dt});lock(${dt});`);
 if(r("qaG.abyssRift")){r(`p.inv=0;while(qaG.warn>0||qaG.specialActive>0){bossTick(${dt});}`);A(r("qaG.specialHit&&qaHurt===1"));hits++;}
}
for(const hz of [22,60])for(const phase of [1,2,3]){
 const dt=1/hz;
 r(`setup(2,0,0,${phase});makePos(130);var original=JSON.stringify(GuardianRules.attack("guardianAbyss",${phase},qaG,p,0));bossTick(${dt});`);
 A(r('!qaG.abyssRift&&qaG.specialKind==="guardianAbyss"&&original===geo()'));old++;
 if(phase===1)continue;
 r(`setup(2,0,0,${phase});makePos(300);bossTick(${dt});var first=geo();for(let i=0;i<4;i++)orbit(${dt});`);
 if(r('qaG.abyssRift')){A(r('geo()!==first'));track++;r(`lock(${dt});var fixed=geo();for(let i=0;i<4;i++)orbit(${dt});`);A(r('geo()===fixed'));}
}
A(plans>=40);A(walks===plans);A(hits>=30);A(far>6);A(old===6);A(track>=2);
console.log(JSON.stringify({plans,cancels,hits,walks,slow,far,track,old,realNativeWalk:true,immutable:true},null,2));
