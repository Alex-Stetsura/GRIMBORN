const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const summary={plans:0,walk:0,hit:0,tracked:0,far:0,crowd:0,orbitHit:0,oldClose:0};
for(const hz of [22,60])for(const hero of [0,2])for(const phase of [2,3])for(const radius of [205,285,400]){
 const app=load(root,[390,844]),r=app.run,dt=1/hz;
 r("var events=0,allHits=0;GameEvents.on('player:hurt',q=>{if(q.kind==='boss-special')events++;else allHits++;});");
 function setup(crowd=false){
  r(`main();hero=${hero};map=5;level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;p.inv=0;enemies=[];time=1800;var g=spawnFinalGuardian();var ar=GuardianArena.snapshot();var a0=NaN;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=ar.x+Math.cos(a)*${radius},y=ar.y+Math.sin(a)*${radius};if(!LocationGeometry.blocked(5,ar.x,ar.y,24)&&!LocationGeometry.blocked(5,x,y,12)){a0=a;break;}}if(!Number.isFinite(a0))throw Error('fixture legal position');Object.assign(p,{x:ar.x+Math.cos(a0)*${radius},y:ar.y+Math.sin(a0)*${radius},dx:-Math.sin(a0),dy:Math.cos(a0)});Object.assign(g,{x:ar.x,y:ar.y,phase:${phase},hp:g.max*(${phase}===2?.5:.2),attack:0,guardianAttackSerial:1});var duration=Math.max(...GuardianRules.attack(g.guardianProfile.kind,g.phase,g,p,1).map(z=>z.t+z.d));events=0;allHits=0;`);
  if(crowd)r(`for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),a=a0+i*Math.PI/18;const pos=LocationGeometry.free(5,p.x+Math.cos(a)*(80+(i%3)*26),p.y+Math.sin(a)*(80+(i%3)*26),11);Object.assign(e,pos)}`);
  r('updateEnemies('+dt+');var startPlan=g.cathedralResonance;');
  if(!r('startPlan?.far'))return false;
  assert(r('startPlan.zones.length===3&&startPlan.zones.every(z=>z.w===60)&&g.specialDuration===duration&&insideBossSpecial(g,p.x,p.y)'));
  assert(r('startPlan.safe&&Math.hypot(startPlan.safe.x-ar.x,startPlan.safe.y-ar.y)<=ar.radius-13&&!LocationGeometry.blocked(5,startPlan.safe.x,startPlan.safe.y,12)'));
  return true;
 }
 function step(mode){
  r(`var steps=0,lockGeom=null,tracked=false,peak=0,cross=false;while(g.warn>0||g.specialActive>0){const q=g.cathedralResonance;if(q?.locked&&!lockGeom)lockGeom=JSON.stringify(q.zones.map(z=>({...z,fired:false})));if(lockGeom&&JSON.stringify(q.zones.map(z=>({...z,fired:false})))!==lockGeom)throw Error('geometry moved after lock');if(q?.targetX!==startPlan.targetX||q?.targetY!==startPlan.targetY)tracked=true;const moving=${JSON.stringify(mode)};if(moving==='safe'&&q?.locked){const dx=q.safe.x-p.x,dy=q.safe.y-p.y,n=Math.hypot(dx,dy);mx=n>2?dx/n:0;my=n>2?dy/n:0;}else if(moving==='orbit'){const a=Math.atan2(p.y-g.y,p.x-g.x);mx=-Math.sin(a);my=Math.cos(a);}else{mx=0;my=0;}updatePlayer(${dt});if(g.specialActive>0&&g.specialZones.some(z=>z.t<=g.specialElapsed+${dt}&&z.t+z.d>=g.specialElapsed&&insideBossZone(z,p.x,p.y)))cross=true;updateEnemies(${dt});peak=Math.max(peak,enemies.filter(e=>!e.big&&!e.dead&&dist(e,p)<180).length);if(++steps>150)throw Error('loop');}`);
  return JSON.parse(r('JSON.stringify({events,allHits,tracked,peak,cross,committed:!!lockGeom})'));
 }
 if(!setup())continue;
 summary.plans++;if(radius===400)summary.far++;
 const safe=step('safe');assert(safe.committed&&safe.events===0,JSON.stringify({hz,hero,phase,radius,safe}));summary.walk++;
 if(setup()){const standing=step('stand');assert(standing.committed&&standing.events===1,JSON.stringify({hz,hero,phase,radius,standing}));summary.hit++;}
 if(radius===285){
  if(setup(true)){const orbit=step('orbit');if(orbit.committed){summary.crowd++;assert(orbit.tracked);summary.tracked++;if(orbit.events)summary.orbitHit++;}}
  if(setup(true)){const escape=step('safe');if(escape.committed)assert(escape.events===0,JSON.stringify(escape));}
 }
}
assert(summary.plans>=16&&summary.walk===summary.plans&&summary.hit>=16&&summary.far>=4&&summary.crowd>=2,JSON.stringify(summary));
console.log(JSON.stringify(summary,null,2));
