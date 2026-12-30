const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const report={cases:0,weakSideHits:0,strongSideHits:0,dryRoutes:0,formationMoved:0,activeDeath:0,cleanup:0,crowd:0,render:0};
for(const hz of [22,60])for(const heroId of [0,2])for(const radius of [160,285])for(const region of [1,3,6]){
 const app=load(root,[390,844]),r=app.run,dt=1/hz;
 function setup(crowd){
  r(`main();hero=${heroId};map=${region};level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.inv=0;p.crit=0;enemies=[];time=1800;var g=spawnFinalGuardian();var ar=GuardianArena.snapshot();var a0=NaN;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=ar.x+Math.cos(a)*${radius},y=ar.y+Math.sin(a)*${radius};if(!LocationGeometry.blocked(map,ar.x,ar.y,24)&&!LocationGeometry.blocked(map,x,y,12)){a0=a;break;}}if(!Number.isFinite(a0))throw Error('fixture legal position');Object.assign(p,{x:ar.x+Math.cos(a0)*${radius},y:ar.y+Math.sin(a0)*${radius},dx:-Math.sin(a0),dy:Math.cos(a0)});Object.assign(g,{x:ar.x,y:ar.y,hp:g.max*.69,attack:999});var origin={x:g.x,y:g.y};var initialGold=gold;`);
  if(crowd){r(`for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),a=a0+i*Math.PI/18;const pos=LocationGeometry.free(map,g.x+Math.cos(a)*(108+(i%3)*26),g.y+Math.sin(a)*(108+(i%3)*26),11);Object.assign(e,pos)}`);assert(r('enemies.filter(e=>!e.big&&!e.dead).length===36'));report.crowd++;}
  r(`hit(g,g.max*.03,'normal',{terrainDamage:true});updateEnemies(${dt});`);
  assert.equal(r('g.phase'),2);assert(r('!!RegionalGuardianPhases.active()'));report.cases++;
 }
 const step=`time+=${dt};updatePlayer(${dt});updateEnemies(${dt});`;
 setup(true);r('RegionalGuardianPhases.draw();RegionalGuardianPhases.labels()');report.render++;
 r(`var q=g.regionalPhase,old=q.slots?.map(s=>({x:s.mob.x,y:s.mob.y}));mx=my=0;for(let i=0;i<${Math.ceil(1/dt)};i++){${step}}`);
 if(region===1){
  assert(r('RegionalGuardianPhases.factor(g)===.72||RegionalGuardianPhases.factor(g)===1.12'));
  // Walk actual path towards vulnerable side, taking no shortcuts.
  r(`var sawStrong=false,sawWeak=false;for(let i=0;i<${Math.ceil(10/dt)};i++){const a=Math.atan2(p.y-g.y,p.x-g.x),da=Math.atan2(Math.sin(q.a-a),Math.cos(q.a-a));const side=Math.sign(da)||1;mx=-Math.sin(a)*side;my=Math.cos(a)*side;const factor=RegionalGuardianPhases.factor(g);sawStrong ||= factor===.72;sawWeak ||= factor===1.12;if(sawStrong&&sawWeak)break;${step}}`);
  assert(r('sawWeak'),r('JSON.stringify({p:{x:p.x,y:p.y},g:{x:g.x,y:g.y},a:q.a,fac:RegionalGuardianPhases.factor(g),sawStrong,sawWeak})'));report.weakSideHits++;
  // Actual nonterrain damage is factored and terrain still bypasses.
  r('var oldHp=g.hp,fac=RegionalGuardianPhases.factor(g);hit(g,20,"normal");var damage=oldHp-g.hp;');assert(r('damage>0&&fac!==1'));report.strongSideHits++;
 }else if(region===3){
  assert(r('q.islands.length>=1&&RegionalGuardianPhases.movement()===.86'));
  r(`var goal=q.islands[0],walk=0;while(dist(p,goal)>28&&walk++<${Math.ceil(7/dt)}){const n=dist(p,goal);mx=(goal.x-p.x)/n;my=(goal.y-p.y)/n;${step}}`);
  assert(r('RegionalGuardianPhases.movement()===1'),r('JSON.stringify({walk,goal,p:{x:p.x,y:p.y}})'));report.dryRoutes++;
 }else{
  assert(r('q.slots.length>=2'),r('JSON.stringify(q.slots.map(s=>s.to))'));
  r(`for(let i=0;i<${Math.ceil(5/dt)};i++){mx=0;my=0;${step}}`);
  assert(r('q.slots.some((s,i)=>dist(s.mob,old[i])>30)&&q.slots.every(s=>!LocationGeometry.blocked(map,s.mob.x,s.mob.y,10))'));report.formationMoved++;
 }
 assert(r('gold===initialGold'));r('hit(g,g.max*3,"normal",{terrainDamage:true})');assert(r('guardianRun.defeated&&!GuardianArena.active()&&!RegionalGuardianPhases.status()&&Economy.guardianReward()===0'));report.activeDeath++;
 setup(false);r('p.hp=0');assert(r('!RegionalGuardianPhases.status()&&RegionalGuardianPhases.movement()===1'));report.cleanup++;
}
console.log(JSON.stringify(report,null,2));
