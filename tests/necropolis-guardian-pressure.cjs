const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),app=load(path.resolve(__dirname,"..")),r=app.run;
r(`let g,ar,hurt=0;
GameEvents.on("player:hurt",q=>{if(q.kind==="boss-special"&&q.sourceTitle===g?.bossTitle)hurt++});
function setup(x,y,crowd=false,dt=.04){
 main();map=6;hero=5;level=0;save.challengeHeroes[5]=true;save.campaign.unlocked.fill(true);startNormalRun(false);
 p.need=p.cool=1e9;p.hp=p.max=50000;p.crit=0;p.speed=70;p.inv=0;
 encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;enemies=[];
 Object.assign(p,LocationGeometry.free(6,x,y,12));
 time=1800;spawnFinalGuardian();g=guardianRun.enemy;ar=GuardianArena.snapshot();hurt=0;
 Object.assign(g,LocationGeometry.free(6,ar.x+135,ar.y,24));g.phase=2;g.hp=g.max*.55;g.attack=0;
 beginGuardianWarning(g);
 if(g.specialKind!=="guardianNecropolisRitual")return false;
 while(g.warn>0||g.specialActive>0)tick(dt,true);
 if(!g.royalRitualUsed||enemies.filter(o=>o.royalRetainer&&!o.dead).length!==2)throw Error("actual rite missing");
 if(crowd)for(let i=0;i<36;i++)spawn();
 return true;
}
function legal(x,y){return Math.hypot(x-ar.x,y-ar.y)<=ar.radius-13&&!LocationGeometry.blocked(6,x,y,12);}
function geo(){return JSON.stringify(g.specialZones.map(({fired,...q})=>q));}
function tick(dt,crowd=false){time+=dt;anim+=dt;if(crowd)updateEnemies(dt);else BossTypes.update(g,dt,dist(p,g));}
function prep(phase,serial=1){g.phase=phase;g.hp=g.max*[.9,.55,.25][phase-1];g.warn=0;g.specialActive=0;g.guardianAttackSerial=serial;g.attack=0;g.royalMarchMotion=null;beginGuardianWarning(g);}
function walkTo(at,dt){let dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*dt)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*dt)):0;keys={};updatePlayer(dt);}
function lock(dt){while(g.warn>0&&g.royalMarch&&!g.royalMarch.locked)tick(dt);}
`);
let plans=0,fallback=0,actualEscape=0,damaged=0,tracking=0,outer=0,crowds=0,rites=0;
for(const hz of [22,60]){
 const dt=1/hz;
 for(const [x,y] of [[0,0],[410,420],[860,940],[-500,-400]]){
  if(!r(`setup(${x},${y},false,${dt})`))continue;rites++;
  for(const phase of [2,3])for(const rad of [230,350,400])for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   r(`var at={x:ar.x+Math.cos(${a})*${rad},y:ar.y+Math.sin(${a})*${rad}};Object.assign(g,LocationGeometry.free(6,ar.x,ar.y,24));`);
   if(!r('legal(at.x,at.y)&&dist(g,at)>=205'))continue;
   r(`Object.assign(p,at);prep(${phase});`);
   if(!r('!!g.royalMarch')){fallback++;continue;}
   plans++;
   A(r(`g.specialZones.length===${phase===3?3:2}&&insideBossZone(g.specialZones[0],p.x,p.y)&&g.specialZones.every(q=>q.a===g.specialZones[0].a)`));
   A(r('g.specialZones.every(q=>!LocationGeometry.firstBlock(6,q.x,q.y,Math.cos(q.a)*q.len,Math.sin(q.a)*q.len,q.w))'));
   r(`lock(${dt});var fixed=geo();var safe={...g.royalMarch.safe};var base=hurt;p.inv=0;`);
   r(`while(g.warn>0){walkTo(safe,${dt});tick(${dt});if(geo()!==fixed)throw Error("post-lock homing");}while(g.specialActive>0){walkTo(safe,${dt});tick(${dt});if(geo()!==fixed)throw Error("active homing");}`);
   A(r('!g.specialHit&&hurt===base'));actualEscape++;
   A(r('dist(p,safe)<2'));
   if(i%3===0){r(`Object.assign(p,at);prep(${phase});lock(${dt});var base=hurt;p.inv=0;while(g.warn>0)tick(${dt});while(g.specialActive>0)tick(${dt});`);A(r('g.specialHit&&hurt===base+1'));damaged++;}
  }
  r(`Object.assign(g,LocationGeometry.free(6,ar.x,ar.y,24));var edge=null;for(let i=0;i<32&&!edge;i++){const a=i*Math.PI/16,x=ar.x+Math.cos(a)*400,y=ar.y+Math.sin(a)*400;if(legal(x,y)){Object.assign(p,{x,y});g.phase=2;g.hp=g.max*.55;g.royalMarchMotion=null;if(NecropolisGuardianPressure.plan(g,p,0))edge={x,y};}}if(edge){Object.assign(p,edge);g.guardianAttackSerial=0;g.warn=0;g.specialActive=0;g.attack=0;tick(${dt});}`);
  if(r('edge&&g.royalMarch')){A(r('dist(g,p)>365'));outer++;}
 }
 for(const phase of [2,3]){
  r(`setup(0,0,true,${dt});Object.assign(g,LocationGeometry.free(6,ar.x,ar.y,24));var at=null;g.phase=${phase};g.hp=g.max*(${phase}===2?.55:.25);for(let i=0;i<32&&!at;i++){let b=i*Math.PI/16,q={x:ar.x+Math.cos(b)*230,y:ar.y+Math.sin(b)*230};if(legal(q.x,q.y)){Object.assign(p,q);if(NecropolisGuardianPressure.plan(g,p,1))at=q;}}Object.assign(p,at);prep(${phase});`);
  if(!r('g.royalMarch'))continue;
  r(`var first=geo();var goal=g.royalMarch.safe;for(let i=0;i<4;i++){walkTo(goal,${dt});tick(${dt});}`);
  if(r('g.royalMarch&&geo()!==first'))tracking++;
  r(`while(g.warn>0&&g.royalMarch&&!g.royalMarch.locked)tick(${dt},true);if(g.royalMarch){var safe=g.royalMarch.safe;var base=hurt;var activeRoyals=enemies.filter(o=>o.royalRetainer&&!o.dead).length;var oldCount=enemies.filter(o=>!o.dead).length;while(g.warn>0){walkTo(safe,${dt});tick(${dt},true);}while(g.specialActive>0){walkTo(safe,${dt});tick(${dt},true);}}`);
  if(r('g.royalMarch')){A(r('!g.specialHit&&hurt===base&&activeRoyals===2&&oldCount>=39'));crowds++;}
 }
}
console.log({rites,plans,fallback,actualEscape,damaged,tracking,outer,crowds});
A(rites>=4&&plans>=30&&actualEscape===plans&&damaged>5&&outer>0&&crowds>0);
